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
  | 'auth.mfa_required'
  | 'auth.mfa_invalid'
  | 'auth.account_locked'
  | 'auth.passkey_failed'

export interface AuthErrorOptions {
  providerId?: string
  retryable?: boolean
  cause?: unknown
}

// Global brand so `instanceof AuthError` holds across separately bundled subpaths (./hub, ./totp).
const AUTH_ERROR_BRAND = Symbol.for('@tuanmjnh/tm-auth/AuthError')

export class AuthError extends Error {
  readonly code: AuthErrorCode
  readonly providerId?: string
  readonly retryable: boolean
  readonly [AUTH_ERROR_BRAND] = true

  static [Symbol.hasInstance](value: unknown): boolean {
    return (
      typeof value === 'object' &&
      value !== null &&
      (value as Record<symbol, unknown>)[AUTH_ERROR_BRAND] === true
    )
  }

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
