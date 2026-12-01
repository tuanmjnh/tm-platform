import { StorageError, UnsupportedStorageCapabilityError } from '../errors.js'
import { assertSafeObjectKey, toUint8Array } from '../security.js'
import type {
  StorageAdapter,
  StorageCapabilities,
  StorageDownloadResult,
  StorageListInput,
  StorageListResult,
  StorageObjectMetadata,
  StorageSignedUrlInput,
  StorageSignedUrlResult,
  StorageUploadInput
} from '../types.js'

export interface SupabaseStorageBucketLike {
  upload(path: string, fileBody: Uint8Array, options?: { contentType?: string; cacheControl?: string; upsert?: boolean }): Promise<{
    data: { path: string } | null
    error: { message: string; statusCode?: string } | null
  }>
  download(path: string): Promise<{
    data: Blob | Uint8Array | null
    error: { message: string; statusCode?: string } | null
  }>
  remove(paths: string[]): Promise<{
    data: unknown[] | null
    error: { message: string } | null
  }>
  list(path?: string, options?: { limit?: number; offset?: number }): Promise<{
    data: Array<{ name: string; metadata?: { size?: number; mimetype?: string }; updated_at?: string }> | null
    error: { message: string } | null
  }>
  createSignedUrl?(path: string, expiresIn: number): Promise<{
    data: { signedUrl: string } | null
    error: { message: string } | null
  }>
  createSignedUploadUrl?(path: string): Promise<{
    data: { signedUrl: string } | null
    error: { message: string } | null
  }>
  copy?(fromPath: string, toPath: string): Promise<{ error: { message: string } | null }>
  move?(fromPath: string, toPath: string): Promise<{ error: { message: string } | null }>
}

export interface SupabaseStorageClientLike {
  storage: {
    from(bucket: string): SupabaseStorageBucketLike
  }
}

export interface SupabaseStorageOptions {
  id?: string
  bucket: string
  prefix?: string
}

/**
 * Adapts an injected Supabase Storage client into `StorageAdapter`.
 * Explicitly declares `multipartUpload: false` until a resumable TUS driver is verified.
 */
export function createSupabaseStorageAdapter(
  client: SupabaseStorageClientLike,
  options: SupabaseStorageOptions
): StorageAdapter {
  const id = options.id ?? 'supabase-storage'
  const bucket = client.storage.from(options.bucket)

  const capabilities: StorageCapabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: false,
    signedUrl: typeof bucket.createSignedUrl === 'function',
    directUpload: typeof bucket.createSignedUploadUrl === 'function',
    multipartUpload: false,
    streaming: false,
    copy: typeof bucket.copy === 'function',
    move: typeof bucket.move === 'function',
    metadata: false,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: 'adapter-known'
  }

  return {
    id,
    protocol: 'supabase',
    getCapabilities: () => capabilities,
    async upload(input: StorageUploadInput): Promise<StorageObjectMetadata> {
      const key = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const bytes = toUint8Array(input.body)
      const { error } = await bucket.upload(key, bytes, {
        contentType: input.contentType,
        cacheControl: input.cacheControl,
        upsert: true
      })
      if (error) {
        throw new StorageError('storage.unknown', error.message, { providerId: id })
      }
      return { key, size: bytes.byteLength, contentType: input.contentType }
    },
    async download(key: string): Promise<StorageDownloadResult> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const { data, error } = await bucket.download(safeKey)
      if (error || !data) {
        throw new StorageError('storage.not_found', error?.message || `Object "${safeKey}" not found`, { providerId: id })
      }
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer())
      return { key: safeKey, body: bytes, size: bytes.byteLength }
    },
    async delete(key: string): Promise<void> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const { error } = await bucket.remove([safeKey])
      if (error) throw new StorageError('storage.unknown', error.message, { providerId: id })
    },
    async list(input: StorageListInput = {}): Promise<StorageListResult> {
      const offset = input.cursor ? Number(input.cursor) : 0
      const limit = input.limit ?? 100
      const { data, error } = await bucket.list(input.prefix ?? '', { limit, offset })
      if (error) throw new StorageError('storage.unknown', error.message, { providerId: id })
      const items: StorageObjectMetadata[] = (data ?? []).map(item => ({
        key: input.prefix ? `${input.prefix.replace(/\/+$/, '')}/${item.name}` : item.name,
        size: item.metadata?.size ?? 0,
        contentType: item.metadata?.mimetype,
        lastModified: item.updated_at
      }))
      const hasMore = items.length === limit
      return { items, prefixes: [], nextCursor: hasMore ? String(offset + limit) : undefined, hasMore }
    },
    async stat(): Promise<StorageObjectMetadata | null> {
      throw new UnsupportedStorageCapabilityError('stat', id)
    },
    async exists(key: string): Promise<boolean> {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix })
      const parts = safeKey.split('/')
      const fileName = parts.pop()!
      const folder = parts.join('/')
      const res = await this.list({ prefix: folder, limit: 1000 })
      return res.items.some(i => i.key === safeKey || i.key.endsWith(`/${fileName}`))
    },
    async getSignedUrl(input: StorageSignedUrlInput): Promise<StorageSignedUrlResult> {
      if (!bucket.createSignedUrl) throw new UnsupportedStorageCapabilityError('signedUrl', id)
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const expiresIn = input.expiresInSeconds ?? 300
      const { data, error } = await bucket.createSignedUrl(safeKey, expiresIn)
      if (error || !data?.signedUrl) {
        throw new StorageError('storage.unknown', error?.message || 'Failed to create signed URL', { providerId: id })
      }
      return {
        url: data.signedUrl,
        method: 'GET',
        expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString()
      }
    },
    async getUploadUrl(input: StorageSignedUrlInput): Promise<StorageSignedUrlResult> {
      if (!bucket.createSignedUploadUrl) throw new UnsupportedStorageCapabilityError('directUpload', id)
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix })
      const { data, error } = await bucket.createSignedUploadUrl(safeKey)
      if (error || !data?.signedUrl) {
        throw new StorageError('storage.unknown', error?.message || 'Failed to create signed upload URL', { providerId: id })
      }
      return {
        url: data.signedUrl,
        method: 'PUT',
        expiresAt: new Date(Date.now() + (input.expiresInSeconds ?? 300) * 1000).toISOString()
      }
    },
    async copy(sourceKey: string, destinationKey: string): Promise<StorageObjectMetadata> {
      if (!bucket.copy) throw new UnsupportedStorageCapabilityError('copy', id)
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix })
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix })
      const { error } = await bucket.copy(src, dst)
      if (error) throw new StorageError('storage.unknown', error.message, { providerId: id })
      return { key: dst, size: 0 }
    },
    async move(sourceKey: string, destinationKey: string): Promise<StorageObjectMetadata> {
      if (!bucket.move) throw new UnsupportedStorageCapabilityError('move', id)
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix })
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix })
      const { error } = await bucket.move(src, dst)
      if (error) throw new StorageError('storage.unknown', error.message, { providerId: id })
      return { key: dst, size: 0 }
    }
  }
}
