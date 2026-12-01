import type { ProviderCategory, ProviderErrorCode } from './types.js'

export interface ProviderErrorOptions {
  providerId?: string
  category?: ProviderCategory
  retryable?: boolean
  cause?: unknown
}

export class ProviderError extends Error {
  readonly code: ProviderErrorCode
  readonly providerId?: string
  readonly category?: ProviderCategory
  readonly retryable: boolean

  constructor(code: ProviderErrorCode, message: string, options: ProviderErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined)
    this.name = 'ProviderError'
    this.code = code
    this.providerId = options.providerId
    this.category = options.category
    this.retryable = options.retryable === true
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      category: this.category,
      retryable: this.retryable
    }
  }
}

export class UnsupportedCapabilityError extends ProviderError {
  readonly capability: string

  constructor(
    capability: string,
    options: Omit<ProviderErrorOptions, 'retryable'> & { message?: string } = {}
  ) {
    super(
      'provider.unsupported_capability',
      options.message || `Capability "${capability}" is not supported by provider "${options.providerId || 'unknown'}"`,
      { ...options, retryable: false }
    )
    this.name = 'UnsupportedCapabilityError'
    this.capability = capability
  }
}
