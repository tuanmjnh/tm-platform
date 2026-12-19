export type ConnectorErrorCode =
  | 'connector.unsupported'
  | 'connector.scope_missing'
  | 'connector.host_blocked'
  | 'connector.state_invalid'
  | 'connector.webhook_invalid'
  | 'connector.rate_limited'
  | 'connector.token_missing'
  | 'connector.provider_unavailable'
  | 'connector.provider_error'
  | 'connector.auth_failed'
  | 'connector.refresh_failed'
  | 'connector.invalid_request'
  | 'connector.invalid_response'
  | 'connector.not_found'
  | 'connector.network'

export interface ConnectorErrorOptions {
  providerId?: string
  status?: number
  retryable?: boolean
  retryAfterMs?: number
  cause?: unknown
}

// Global brand so `instanceof ConnectorError` holds across separately bundled subpaths.
const CONNECTOR_ERROR_BRAND = Symbol.for('@tuanmjnh/tm-connectors/ConnectorError')

export class ConnectorError extends Error {
  readonly code: ConnectorErrorCode
  readonly providerId?: string
  readonly status?: number
  readonly retryable: boolean
  readonly retryAfterMs?: number
  readonly [CONNECTOR_ERROR_BRAND] = true

  static [Symbol.hasInstance](value: unknown): boolean {
    return (
      typeof value === 'object' &&
      value !== null &&
      (value as Record<symbol, unknown>)[CONNECTOR_ERROR_BRAND] === true
    )
  }

  constructor(code: ConnectorErrorCode, message: string, options: ConnectorErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined)
    this.name = 'ConnectorError'
    this.code = code
    this.providerId = options.providerId
    this.status = options.status
    this.retryable = options.retryable === true
    this.retryAfterMs = options.retryAfterMs
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      status: this.status,
      retryable: this.retryable,
      retryAfterMs: this.retryAfterMs
    }
  }
}
