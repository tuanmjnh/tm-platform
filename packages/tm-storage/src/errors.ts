export type StorageErrorCode =
  | 'storage.not_found'
  | 'storage.invalid_key'
  | 'storage.invalid_config'
  | 'storage.auth_failed'
  | 'storage.forbidden'
  | 'storage.unsupported_capability'
  | 'storage.timeout'
  | 'storage.network'
  | 'storage.ssrf_blocked'
  | 'storage.conflict'
  | 'storage.unknown'

export interface StorageErrorOptions {
  providerId?: string
  status?: number
  retryable?: boolean
  cause?: unknown
}

export class StorageError extends Error {
  readonly code: StorageErrorCode
  readonly providerId?: string
  readonly status?: number
  readonly retryable: boolean

  constructor(code: StorageErrorCode, message: string, options: StorageErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined)
    this.name = 'StorageError'
    this.code = code
    this.providerId = options.providerId
    this.status = options.status
    this.retryable = options.retryable === true
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      status: this.status,
      retryable: this.retryable
    }
  }
}

export class UnsupportedStorageCapabilityError extends StorageError {
  readonly capability: string

  constructor(capability: string, providerId?: string) {
    super(
      'storage.unsupported_capability',
      `Storage capability "${capability}" is not supported by "${providerId || 'unknown'}"`,
      { providerId, retryable: false }
    )
    this.name = 'UnsupportedStorageCapabilityError'
    this.capability = capability
  }
}
