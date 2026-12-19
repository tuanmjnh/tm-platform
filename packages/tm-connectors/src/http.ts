import { ConnectorError } from './errors.js'
import type { ConnectorProviderId, ConnectorQueryValue } from './types.js'

export type ConnectorFetch = (url: string, init: RequestInit) => Promise<Response>

export type ConnectorHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ConnectorHttpRequest {
  url: string
  method?: ConnectorHttpMethod
  headers?: Record<string, string>
  query?: Record<string, ConnectorQueryValue>
  form?: Record<string, ConnectorQueryValue>
  body?: unknown
  expect?: 'json' | 'text' | 'empty'
  allowNonOkStatus?: boolean
}

export interface ConnectorHttpResponse<T = unknown> {
  status: number
  headers: Headers
  data: T
}

export interface ConnectorHttpClient {
  readonly allowedHosts: readonly string[]
  request<T = unknown>(input: ConnectorHttpRequest): Promise<ConnectorHttpResponse<T>>
}

export interface ConnectorHttpClientOptions {
  allowedHosts: readonly string[]
  fetch?: ConnectorFetch
  providerId?: ConnectorProviderId
  now?: () => number
}

export function isPrivateIpOrLoopback(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '')
  if (!h) return false
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local')) return true
  if (h.includes(':')) {
    if (h === '::' || h === '::1') return true
    if (/^fe[89ab]/.test(h) || /^f[cd]/.test(h) || /^ff/.test(h)) return true
    if (h.startsWith('::ffff:')) {
      const mapped = h.slice('::ffff:'.length)
      if (mapped.includes('.')) return isPrivateIpOrLoopback(mapped)
      const hex = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped)
      if (hex) {
        const high = Number.parseInt(hex[1]!, 16)
        const low = Number.parseInt(hex[2]!, 16)
        return isPrivateIpOrLoopback(`${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`)
      }
    }
    return false
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h)
  if (!ipv4) return false
  const [a, b, c] = ipv4.slice(1).map(Number) as [number, number, number]
  if (ipv4.slice(1).some((part) => Number(part) > 255)) return false
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true
  if (a === 198 && (b === 18 || b === 19)) return true
  if (a === 198 && b === 51 && c === 100) return true
  if (a === 203 && b === 0 && c === 113) return true
  if (a >= 224) return true
  return false
}

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '')
}

export function normalizeConnectorBaseUrl(input: string, providerId?: ConnectorProviderId): string {
  let parsed: URL
  try {
    parsed = new URL(input)
  } catch {
    throw new ConnectorError('connector.invalid_request', 'Invalid connector base URL', { providerId })
  }
  if (parsed.protocol !== 'https:') {
    throw new ConnectorError('connector.host_blocked', 'Connector base URL must use HTTPS', { providerId })
  }
  if (parsed.username || parsed.password) {
    throw new ConnectorError('connector.host_blocked', 'Connector base URL must not include credentials', { providerId })
  }
  if (parsed.search || parsed.hash) {
    throw new ConnectorError('connector.invalid_request', 'Connector base URL must not include query or hash', { providerId })
  }
  if (isPrivateIpOrLoopback(parsed.hostname)) {
    throw new ConnectorError('connector.host_blocked', 'Connector base URL must not target a private or loopback host', { providerId })
  }
  if (parsed.port && parsed.port !== '443') {
    throw new ConnectorError('connector.host_blocked', 'Connector base URL must use the default HTTPS port', { providerId })
  }
  return parsed.toString().replace(/\/+$/, '')
}

export function connectorHostFromUrl(url: string, providerId?: ConnectorProviderId): string {
  const normalized = normalizeConnectorBaseUrl(url, providerId)
  return normalizeHost(new URL(normalized).hostname)
}

export function assertAllowedConnectorUrl(
  input: string | URL,
  allowedHosts: readonly string[],
  providerId?: ConnectorProviderId
): URL {
  let parsed: URL
  try {
    parsed = input instanceof URL ? new URL(input.toString()) : new URL(input)
  } catch {
    throw new ConnectorError('connector.invalid_request', 'Invalid connector request URL', { providerId })
  }
  if (parsed.protocol !== 'https:') {
    throw new ConnectorError('connector.host_blocked', 'Connector requests must use HTTPS', { providerId })
  }
  if (parsed.username || parsed.password) {
    throw new ConnectorError('connector.host_blocked', 'Connector request URL must not include credentials', { providerId })
  }
  if (parsed.port && parsed.port !== '443') {
    throw new ConnectorError('connector.host_blocked', 'Connector request URL must use the default HTTPS port', { providerId })
  }
  const host = normalizeHost(parsed.hostname)
  if (isPrivateIpOrLoopback(host)) {
    throw new ConnectorError('connector.host_blocked', 'Connector requests must not target private or loopback hosts', { providerId })
  }
  const allowed = new Set(allowedHosts.map(normalizeHost))
  if (!allowed.has(host)) {
    throw new ConnectorError('connector.host_blocked', `Host "${host}" is not allowed for this connector`, { providerId })
  }
  return parsed
}

export function parseRetryAfterMs(value: string | null | undefined, nowMs = Date.now()): number | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed)
    return Number.isFinite(seconds) ? Math.max(0, Math.round(seconds * 1000)) : undefined
  }
  const dateMs = Date.parse(trimmed)
  if (!Number.isFinite(dateMs)) return undefined
  return Math.max(0, dateMs - nowMs)
}

function appendQuery(url: URL, query?: Record<string, ConnectorQueryValue>): void {
  if (!query) return
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, String(item))
    } else {
      url.searchParams.append(key, String(value))
    }
  }
}

function isFormDataBody(value: unknown): boolean {
  return typeof FormData !== 'undefined' && value instanceof FormData
}

export function httpErrorForStatus(
  status: number,
  providerId: ConnectorProviderId | undefined,
  headers: Headers,
  nowMs: number
): ConnectorError {
  const opts = { providerId, status, retryable: false as boolean }
  if (status === 401) {
    return new ConnectorError('connector.auth_failed', 'Provider rejected the connector credentials (HTTP 401)', opts)
  }
  if (status === 403) {
    return new ConnectorError(
      'connector.scope_missing',
      'Provider denied the request (HTTP 403); check scopes or account permissions',
      opts
    )
  }
  if (status === 404) {
    return new ConnectorError('connector.not_found', 'Provider resource was not found (HTTP 404)', opts)
  }
  if (status === 429) {
    return new ConnectorError('connector.rate_limited', 'Provider rate limit hit (HTTP 429)', {
      ...opts,
      retryable: true,
      retryAfterMs: parseRetryAfterMs(headers.get('retry-after'), nowMs)
    })
  }
  if (status >= 500) {
    return new ConnectorError('connector.provider_unavailable', `Provider is unavailable (HTTP ${status})`, {
      ...opts,
      retryable: true,
      retryAfterMs: parseRetryAfterMs(headers.get('retry-after'), nowMs)
    })
  }
  if (status === 400 || status === 409 || status === 422) {
    return new ConnectorError('connector.invalid_request', `Provider rejected the request (HTTP ${status})`, opts)
  }
  return new ConnectorError('connector.provider_error', `Provider request failed (HTTP ${status})`, opts)
}

export function joinConnectorPath(
  baseUrl: string,
  path: string,
  providerId?: ConnectorProviderId
): string {
  if (
    typeof path !== 'string' ||
    !path.startsWith('/') ||
    path.startsWith('//') ||
    path.includes('\\') ||
    path.includes('?') ||
    path.includes('#') ||
    path.split('/').some((segment) => segment === '.' || segment === '..')
  ) {
    throw new ConnectorError('connector.invalid_request', 'Connector request path is invalid', { providerId })
  }
  return baseUrl.replace(/\/+$/, '') + path
}

export function createConnectorHttpClient(options: ConnectorHttpClientOptions): ConnectorHttpClient {
  if (!options || !Array.isArray(options.allowedHosts) || options.allowedHosts.length === 0) {
    throw new ConnectorError('connector.invalid_request', 'Connector HTTP client requires an allowed host list', {
      providerId: options?.providerId
    })
  }
  const allowedHosts = options.allowedHosts.map(normalizeHost)
  const fetchImpl = options.fetch ?? (globalThis.fetch as ConnectorFetch | undefined)
  if (typeof fetchImpl !== 'function') {
    throw new ConnectorError('connector.unsupported', 'No fetch implementation is available for connector requests', {
      providerId: options.providerId
    })
  }
  const now = options.now ?? Date.now

  return {
    allowedHosts,
    async request<T = unknown>(input: ConnectorHttpRequest): Promise<ConnectorHttpResponse<T>> {
      let url: URL
      try {
        url = new URL(input.url)
      } catch {
        throw new ConnectorError('connector.invalid_request', 'Invalid connector request URL', {
          providerId: options.providerId
        })
      }
      appendQuery(url, input.query)
      assertAllowedConnectorUrl(url, allowedHosts, options.providerId)

      const headers: Record<string, string> = {}
      for (const [key, value] of Object.entries(input.headers ?? {})) {
        headers[key.toLowerCase()] = value
      }
      if (!('accept' in headers)) headers.accept = 'application/json'

      let body: BodyInit | undefined
      if (input.form !== undefined) {
        const params = new URLSearchParams()
        for (const [key, value] of Object.entries(input.form)) {
          if (value === undefined || value === null) continue
          if (Array.isArray(value)) {
            for (const item of value) params.append(key, String(item))
          } else {
            params.append(key, String(value))
          }
        }
        body = params.toString()
        if (!('content-type' in headers)) headers['content-type'] = 'application/x-www-form-urlencoded'
      } else if (input.body !== undefined) {
        if (isFormDataBody(input.body) || input.body instanceof URLSearchParams) {
          body = input.body as BodyInit
        } else if (typeof input.body === 'string' || input.body instanceof Uint8Array || input.body instanceof ArrayBuffer) {
          body = input.body as BodyInit
        } else {
          body = JSON.stringify(input.body)
          if (!('content-type' in headers)) headers['content-type'] = 'application/json'
        }
      }

      let response: Response
      try {
        response = await fetchImpl(url.toString(), {
          method: input.method ?? 'GET',
          headers,
          body,
          redirect: 'manual',
          credentials: 'omit'
        })
      } catch (err) {
        if (err instanceof ConnectorError) throw err
        throw new ConnectorError('connector.network', 'Provider request failed before receiving a response', {
          providerId: options.providerId,
          retryable: true,
          cause: err
        })
      }

      const status = response.status
      const isNonOk = status < 200 || status >= 300
      if (status === 0 || (status >= 300 && status < 400)) {
        throw new ConnectorError('connector.host_blocked', 'Provider redirects are refused by the connector client', {
          providerId: options.providerId,
          status
        })
      }
      if (isNonOk && !input.allowNonOkStatus) {
        throw httpErrorForStatus(status, options.providerId, response.headers, now())
      }

      let text = ''
      if (status !== 204) {
        try {
          text = await response.text()
        } catch (err) {
          throw new ConnectorError('connector.network', 'Failed to read the provider response body', {
            providerId: options.providerId,
            retryable: true,
            cause: err
          })
        }
      }

      const expect = input.expect ?? 'json'
      let data: unknown
      if (expect === 'empty' || text.length === 0) {
        data = undefined
      } else if (expect === 'text') {
        data = text
      } else {
        try {
          data = JSON.parse(text)
        } catch (err) {
          if (!isNonOk) {
            throw new ConnectorError('connector.invalid_response', 'Provider returned a non-JSON response', {
              providerId: options.providerId,
              status,
              cause: err
            })
          }
          data = undefined
        }
      }

      return { status, headers: response.headers, data: data as T }
    }
  }
}
