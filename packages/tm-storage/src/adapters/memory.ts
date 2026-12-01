import { StorageError } from '../errors.js'
import { assertSafeObjectKey, toUint8Array } from '../security.js'
import type {
  StorageAdapter,
  StorageCapabilities,
  StorageDiagnostics,
  StorageDownloadResult,
  StorageListInput,
  StorageListResult,
  StorageMultipartInitResult,
  StorageMultipartPart,
  StorageObjectMetadata,
  StorageUploadInput
} from '../types.js'

interface MemoryEntry {
  body: Uint8Array
  metadata: StorageObjectMetadata
}

/** In-memory storage adapter for unit tests and conformance suites. */
export function createMemoryStorageAdapter(
  options: { id?: string; prefix?: string } = {}
): StorageAdapter {
  const id = options.id ?? 'memory'
  const objects = new Map<string, MemoryEntry>()
  const uploads = new Map<string, { key: string; contentType?: string; parts: Map<number, Uint8Array> }>()
  let uploadSeq = 0

  const capabilities: StorageCapabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: true,
    signedUrl: false,
    directUpload: false,
    multipartUpload: true,
    streaming: false,
    copy: true,
    move: true,
    metadata: true,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: 'adapter-known'
  }

  return {
    id,
    protocol: 'memory',
    getCapabilities: () => capabilities,
    async upload(input: StorageUploadInput): Promise<StorageObjectMetadata> {
      const key = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const bytes = toUint8Array(input.body)
      const meta: StorageObjectMetadata = {
        key,
        size: bytes.byteLength,
        contentType: input.contentType ?? 'application/octet-stream',
        etag: `"mem-${bytes.byteLength}"`,
        lastModified: new Date().toISOString(),
        metadata: input.metadata
      }
      objects.set(key, { body: bytes, metadata: meta })
      return meta
    },
    async download(key: string): Promise<StorageDownloadResult> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const entry = objects.get(safeKey)
      if (!entry) throw new StorageError('storage.not_found', `Object "${safeKey}" not found`, { providerId: id })
      return {
        key: safeKey,
        body: new Uint8Array(entry.body),
        contentType: entry.metadata.contentType,
        size: entry.body.byteLength,
        etag: entry.metadata.etag,
        metadata: entry.metadata.metadata
      }
    },
    async delete(key: string): Promise<void> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      objects.delete(safeKey)
    },
    async list(input: StorageListInput = {}): Promise<StorageListResult> {
      const prefix = input.prefix ? input.prefix.replace(/^\/+/, '') : ''
      const all = Array.from(objects.values())
        .map(e => e.metadata)
        .filter(m => !prefix || m.key.startsWith(prefix))
        .sort((a, b) => a.key.localeCompare(b.key))
      const start = input.cursor ? Number(input.cursor) : 0
      const limit = input.limit ?? 100
      const slice = all.slice(start, start + limit)
      const hasMore = start + limit < all.length
      return {
        items: slice,
        prefixes: [],
        nextCursor: hasMore ? String(start + limit) : undefined,
        hasMore
      }
    },
    async stat(key: string): Promise<StorageObjectMetadata | null> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      return objects.get(safeKey)?.metadata ?? null
    },
    async exists(key: string): Promise<boolean> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      return objects.has(safeKey)
    },
    async copy(sourceKey: string, destinationKey: string): Promise<StorageObjectMetadata> {
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix })
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix })
      const entry = objects.get(src)
      if (!entry) throw new StorageError('storage.not_found', `Object "${src}" not found`, { providerId: id })
      const meta: StorageObjectMetadata = { ...entry.metadata, key: dst, lastModified: new Date().toISOString() }
      objects.set(dst, { body: new Uint8Array(entry.body), metadata: meta })
      return meta
    },
    async move(sourceKey: string, destinationKey: string): Promise<StorageObjectMetadata> {
      const meta = await this.copy!(sourceKey, destinationKey)
      await this.delete(sourceKey)
      return meta
    },
    async createMultipartUpload(key: string, opts?: { contentType?: string }): Promise<StorageMultipartInitResult> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const uploadId = `mem-up-${++uploadSeq}`
      uploads.set(uploadId, { key: safeKey, contentType: opts?.contentType, parts: new Map() })
      return { uploadId, key: safeKey }
    },
    async uploadPart(input): Promise<StorageMultipartPart> {
      const state = uploads.get(input.uploadId)
      if (!state) throw new StorageError('storage.not_found', `Upload "${input.uploadId}" not found`, { providerId: id })
      state.parts.set(input.partNumber, new Uint8Array(input.body))
      return { partNumber: input.partNumber, etag: `"part-${input.partNumber}"` }
    },
    async completeMultipartUpload(input): Promise<StorageObjectMetadata> {
      const state = uploads.get(input.uploadId)
      if (!state) throw new StorageError('storage.not_found', `Upload "${input.uploadId}" not found`, { providerId: id })
      const ordered = [...input.parts].sort((a, b) => a.partNumber - b.partNumber)
      const chunks = ordered.map(p => state.parts.get(p.partNumber) ?? new Uint8Array(0))
      const total = chunks.reduce((acc, c) => acc + c.byteLength, 0)
      const merged = new Uint8Array(total)
      let offset = 0
      for (const chunk of chunks) {
        merged.set(chunk, offset)
        offset += chunk.byteLength
      }
      uploads.delete(input.uploadId)
      return this.upload({ key: state.key, body: merged, contentType: state.contentType })
    },
    async abortMultipartUpload(input): Promise<void> {
      uploads.delete(input.uploadId)
    },
    async testConnection(): Promise<StorageDiagnostics> {
      return { status: 'healthy', ok: true, checkedAt: new Date().toISOString(), latencyMs: 0 }
    },
    async healthCheck(): Promise<StorageDiagnostics> {
      return { status: 'healthy', ok: true, checkedAt: new Date().toISOString(), latencyMs: 0 }
    }
  }
}
