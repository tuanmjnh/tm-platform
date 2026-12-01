export type StorageCapabilityProvenance =
  | 'adapter-known'
  | 'provider-reported'
  | 'verified-by-probe'
  | 'operator-configured'

export interface StorageCapabilities {
  upload: boolean
  download: boolean
  delete: boolean
  list: boolean
  stat: boolean
  signedUrl: boolean
  directUpload: boolean
  multipartUpload: boolean
  streaming: boolean
  copy: boolean
  move: boolean
  metadata: boolean
  versioning: boolean
  resumableUpload: boolean
  checksums: boolean
  multipartConstraints?: {
    minPartSizeBytes: number
    maxPartSizeBytes: number
    maxParts: number
  }
  provenance?: StorageCapabilityProvenance
}

export interface StorageObjectMetadata {
  key: string
  size: number
  contentType?: string
  etag?: string
  lastModified?: string
  metadata?: Record<string, string>
}

export interface StorageUploadInput {
  key: string
  body: Uint8Array | ArrayBuffer | string
  contentType?: string
  cacheControl?: string
  metadata?: Record<string, string>
  signal?: AbortSignal
}

export interface StorageDownloadResult {
  key: string
  body: Uint8Array
  contentType?: string
  size: number
  etag?: string
  metadata?: Record<string, string>
}

export interface StorageListInput {
  prefix?: string
  cursor?: string
  limit?: number
  signal?: AbortSignal
}

export interface StorageListResult {
  items: StorageObjectMetadata[]
  prefixes: string[]
  nextCursor?: string
  hasMore: boolean
}

export interface StorageSignedUrlInput {
  key: string
  expiresInSeconds?: number
  contentType?: string
}

export interface StorageSignedUrlResult {
  url: string
  method: 'GET' | 'PUT'
  expiresAt: string
  headers?: Record<string, string>
}

export interface StorageMultipartInitResult {
  uploadId: string
  key: string
}

export interface StorageMultipartPart {
  partNumber: number
  etag: string
}

export interface StorageDiagnostics {
  status: 'healthy' | 'reachable' | 'auth_failed' | 'offline' | 'degraded'
  ok: boolean
  checkedAt: string
  latencyMs?: number
  errorCode?: string
  message?: string
}

export interface StorageAdapter {
  readonly id: string
  readonly protocol: string
  getCapabilities(): StorageCapabilities
  upload(input: StorageUploadInput): Promise<StorageObjectMetadata>
  download(key: string, options?: { signal?: AbortSignal }): Promise<StorageDownloadResult>
  delete(key: string, options?: { signal?: AbortSignal }): Promise<void>
  list(input?: StorageListInput): Promise<StorageListResult>
  stat(key: string, options?: { signal?: AbortSignal }): Promise<StorageObjectMetadata | null>
  exists(key: string, options?: { signal?: AbortSignal }): Promise<boolean>
  getSignedUrl?(input: StorageSignedUrlInput): Promise<StorageSignedUrlResult>
  getUploadUrl?(input: StorageSignedUrlInput): Promise<StorageSignedUrlResult>
  copy?(sourceKey: string, destinationKey: string, options?: { signal?: AbortSignal }): Promise<StorageObjectMetadata>
  move?(sourceKey: string, destinationKey: string, options?: { signal?: AbortSignal }): Promise<StorageObjectMetadata>
  createFolder?(prefix: string, options?: { signal?: AbortSignal }): Promise<void>
  createMultipartUpload?(key: string, options?: { contentType?: string; signal?: AbortSignal }): Promise<StorageMultipartInitResult>
  uploadPart?(input: { key: string; uploadId: string; partNumber: number; body: Uint8Array; signal?: AbortSignal }): Promise<StorageMultipartPart>
  completeMultipartUpload?(input: { key: string; uploadId: string; parts: StorageMultipartPart[]; signal?: AbortSignal }): Promise<StorageObjectMetadata>
  abortMultipartUpload?(input: { key: string; uploadId: string; signal?: AbortSignal }): Promise<void>
  testConnection?(options?: { signal?: AbortSignal }): Promise<StorageDiagnostics>
  healthCheck?(options?: { signal?: AbortSignal }): Promise<StorageDiagnostics>
  dispose?(): Promise<void> | void
}
