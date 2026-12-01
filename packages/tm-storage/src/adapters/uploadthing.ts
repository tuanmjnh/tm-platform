import { StorageError, UnsupportedStorageCapabilityError } from '../errors.js'
import { assertSafeObjectKey, toUint8Array } from '../security.js'
import type {
  StorageAdapter,
  StorageCapabilities,
  StorageDiagnostics,
  StorageDownloadResult,
  StorageListInput,
  StorageListResult,
  StorageObjectMetadata,
  StorageUploadInput
} from '../types.js'

export interface UploadThingTokenInfo {
  appId?: string
  regions?: string[]
  publicBaseUrl: string
}

export interface UploadThingApiLike {
  uploadFiles(file: File): Promise<{
    data: { key: string; url?: string; ufsUrl?: string; size?: number } | null
    error: { message: string } | null
  }>
  deleteFiles(keys: string | string[]): Promise<{ success?: boolean }>
  getUsageInfo?(): Promise<unknown>
  listFiles?(options?: { limit?: number; offset?: number }): Promise<{
    files: Array<{ key: string; name?: string; size?: number; status?: string }>
    hasMore?: boolean
  }>
}

export interface UploadThingStorageOptions {
  id?: string
  token: string
  /** Injected `new UTApi({ token })` from `uploadthing/server`. */
  utapi: UploadThingApiLike
  prefix?: string
  fetchImpl?: typeof fetch
}

/**
 * Parses an `UPLOADTHING_TOKEN` (v7 base64 JSON `{ apiKey, appId, regions }` or
 * legacy JWT payload) without exposing secret keys.
 */
export function parseUploadThingToken(token: string): UploadThingTokenInfo {
  const raw = String(token || '').trim()
  if (!raw) {
    throw new StorageError('storage.invalid_config', 'UPLOADTHING_TOKEN is required')
  }

  let appId: string | undefined
  let regions: string[] | undefined

  const tryDecode = (b64: string): boolean => {
    try {
      const normalized = b64.replace(/-/g, '+').replace(/_/g, '/')
      const pad = (4 - (normalized.length % 4)) % 4
      const json = JSON.parse(atob(normalized + '='.repeat(pad))) as {
        appId?: string
        app?: string
        regions?: string[]
      }
      if (json && typeof json === 'object') {
        appId = json.appId ?? json.app
        if (Array.isArray(json.regions)) regions = json.regions
        return Boolean(appId)
      }
    } catch {
      // fall through
    }
    return false
  }

  if (!tryDecode(raw) && raw.includes('.')) {
    tryDecode(raw.split('.')[1] ?? '')
  }

  return {
    appId,
    regions,
    publicBaseUrl: appId ? `https://${appId}.ufs.sh` : 'https://ufs.sh'
  }
}

/**
 * Adapts an injected UploadThing `UTApi` client (`uploadthing/server`) into `StorageAdapter`.
 * Keeps `uploadthing` as an optional consumer dependency.
 */
export function createUploadThingStorageAdapter(options: UploadThingStorageOptions): StorageAdapter {
  const id = options.id ?? 'uploadthing'
  const tokenInfo = parseUploadThingToken(options.token)
  const fetchImpl = options.fetchImpl ?? globalThis.fetch

  const capabilities: StorageCapabilities = {
    upload: true,
    download: true,
    delete: true,
    list: typeof options.utapi.listFiles === 'function',
    stat: false,
    signedUrl: false,
    directUpload: false,
    multipartUpload: false,
    streaming: false,
    copy: false,
    move: false,
    metadata: false,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: 'adapter-known'
  }

  function normalizeFileKey(key: string): string {
    return key.startsWith('uploadthing:') ? key.slice('uploadthing:'.length) : key
  }

  return {
    id,
    protocol: 'uploadthing',
    getCapabilities: () => capabilities,
    async upload(input: StorageUploadInput): Promise<StorageObjectMetadata> {
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const bytes = toUint8Array(input.body)
      const fileName = safeKey.split('/').pop() || 'upload'
      const file = new File([bytes as BlobPart], fileName, {
        type: input.contentType ?? 'application/octet-stream'
      })
      const res = await options.utapi.uploadFiles(file)
      if (res.error || !res.data) {
        throw new StorageError('storage.unknown', res.error?.message || 'UploadThing upload failed', {
          providerId: id
        })
      }
      const fileKey = res.data.key
      return {
        key: fileKey,
        size: res.data.size ?? bytes.byteLength,
        contentType: input.contentType,
        metadata: {
          publicUrl: res.data.ufsUrl || res.data.url || `${tokenInfo.publicBaseUrl}/f/${fileKey}`
        }
      }
    },
    async download(key: string, opts?: { signal?: AbortSignal }): Promise<StorageDownloadResult> {
      const fileKey = normalizeFileKey(key)
      const url = `${tokenInfo.publicBaseUrl}/f/${encodeURIComponent(fileKey)}`
      const res = await fetchImpl(url, { signal: opts?.signal })
      if (res.status === 404) {
        throw new StorageError('storage.not_found', `UploadThing file "${fileKey}" not found`, { providerId: id, status: 404 })
      }
      if (!res.ok) {
        throw new StorageError('storage.unknown', `UploadThing download failed (${res.status})`, { providerId: id, status: res.status })
      }
      const body = new Uint8Array(await res.arrayBuffer())
      return {
        key: fileKey,
        body,
        size: body.byteLength,
        contentType: res.headers.get('content-type') ?? undefined
      }
    },
    async delete(key: string): Promise<void> {
      const fileKey = normalizeFileKey(key)
      await options.utapi.deleteFiles([fileKey])
    },
    async list(input: StorageListInput = {}): Promise<StorageListResult> {
      if (!options.utapi.listFiles) {
        throw new UnsupportedStorageCapabilityError('list', id)
      }
      const offset = input.cursor ? Number(input.cursor) : 0
      const limit = input.limit ?? 100
      const res = await options.utapi.listFiles({ limit, offset })
      const items: StorageObjectMetadata[] = (res.files ?? []).map(f => ({
        key: f.key,
        size: f.size ?? 0
      }))
      const hasMore = Boolean(res.hasMore)
      return {
        items,
        prefixes: [],
        nextCursor: hasMore ? String(offset + limit) : undefined,
        hasMore
      }
    },
    async stat(): Promise<StorageObjectMetadata | null> {
      throw new UnsupportedStorageCapabilityError('stat', id)
    },
    async exists(key: string): Promise<boolean> {
      if (!options.utapi.listFiles) return false
      const res = await this.list({ limit: 100 })
      const target = normalizeFileKey(key)
      return res.items.some(i => i.key === target)
    },
    async testConnection(): Promise<StorageDiagnostics> {
      const started = Date.now()
      try {
        if (options.utapi.getUsageInfo) {
          await options.utapi.getUsageInfo()
        } else if (options.utapi.listFiles) {
          await options.utapi.listFiles({ limit: 1 })
        }
        return {
          status: 'healthy',
          ok: true,
          checkedAt: new Date().toISOString(),
          latencyMs: Date.now() - started
        }
      } catch (err) {
        return {
          status: 'auth_failed',
          ok: false,
          checkedAt: new Date().toISOString(),
          latencyMs: Date.now() - started,
          errorCode: 'storage.auth_failed',
          message: String((err as Error)?.message || 'UploadThing check failed')
        }
      }
    },
    async healthCheck(): Promise<StorageDiagnostics> {
      return this.testConnection!()
    }
  }
}
