export type AuthErrorCode =
  | 'auth.invalid_credentials'
  | 'auth.expired'
  | 'auth.refresh_failed'
  | 'auth.network'
  | 'auth.provider_unavailable'
  | 'auth.unauthenticated'
  | 'auth.forbidden'
  | 'auth.invalid_token'
  | 'auth.unsupported'

export interface AuthErrorOptions {
  providerId?: string
  retryable?: boolean
  cause?: unknown
}

export class AuthError extends Error {
  readonly code: AuthErrorCode
  readonly providerId?: string
  readonly retryable: boolean

  constructor(code: AuthErrorCode, message: string, options: AuthErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined)
    this.name = 'AuthError'
    this.code = code
    this.providerId = options.providerId
    this.retryable = options.retryable === true
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      retryable: this.retryable
    }
  }
}
