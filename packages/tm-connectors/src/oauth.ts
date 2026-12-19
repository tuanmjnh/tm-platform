import { bytesToBase64, bytesToBase64Url, randomBase64Url, sha256, utf8Bytes } from './crypto.js'
import { ConnectorError } from './errors.js'
import {
  assertAllowedConnectorUrl,
  createConnectorHttpClient,
  httpErrorForStatus,
  type ConnectorFetch
} from './http.js'
import type { ConnectorProviderId, ConnectorQueryValue, ConnectorTokens } from './types.js'

const STATE_TTL_MS = 10 * 60 * 1000
const PKCE_VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/
const CODE_CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/
const OAUTH_AUTH_ERROR_RE = /invalid_grant|invalid_client|access_denied|unauthorized|bad_verification_code/i

export interface OAuthStateRecord {
  state: string
  expiresAt: string
  metadata?: Record<string, unknown>
}

export interface OAuthStateStore {
  issue(input?: { ttlMs?: number; metadata?: Record<string, unknown>; state?: string }): OAuthStateRecord
  consume(state: string): OAuthStateRecord | undefined
  has(state: string): boolean
  size(): number
  clear(): void
}

export interface OAuthStateStoreOptions {
  ttlMs?: number
  maxEntries?: number
  now?: () => number
}

export function createOAuthStateStore(options: OAuthStateStoreOptions = {}): OAuthStateStore {
  const ttlMs = options.ttlMs ?? STATE_TTL_MS
  const maxEntries = options.maxEntries ?? 1000
  const now = options.now ?? Date.now
  const records = new Map<string, { expiresAtMs: number; metadata?: Record<string, unknown> }>()

  const prune = (currentMs: number): void => {
    for (const [state, record] of records) {
      if (record.expiresAtMs <= currentMs) records.delete(state)
    }
  }

  return {
    issue(input = {}) {
      const currentMs = now()
      prune(currentMs)
      const state = input.state ?? randomBase64Url(32)
      if (!state) {
        throw new ConnectorError('connector.invalid_request', 'OAuth state must not be empty')
      }
      if (records.has(state)) {
        throw new ConnectorError('connector.state_invalid', 'OAuth state has already been issued')
      }
      if (records.size >= maxEntries) {
        const oldest = records.keys().next().value
        if (oldest !== undefined) records.delete(oldest)
      }
      const recordTtl = input.ttlMs ?? ttlMs
      const expiresAtMs = currentMs + Math.max(0, recordTtl)
      records.set(state, { expiresAtMs, metadata: input.metadata })
      return {
        state,
        expiresAt: new Date(expiresAtMs).toISOString(),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {})
      }
    },
    consume(state: string) {
      if (!state) return undefined
      const currentMs = now()
      const record = records.get(state)
      if (!record) return undefined
      records.delete(state)
      if (record.expiresAtMs <= currentMs) return undefined
      return {
        state,
        expiresAt: new Date(record.expiresAtMs).toISOString(),
        ...(record.metadata !== undefined ? { metadata: record.metadata } : {})
      }
    },
    has(state: string) {
      if (!state) return false
      const record = records.get(state)
      if (!record) return false
      if (record.expiresAtMs <= now()) {
        records.delete(state)
        return false
      }
      return true
    },
    size() {
      prune(now())
      return records.size
    },
    clear() {
      records.clear()
    }
  }
}

export function createCodeVerifier(byteLength = 64): string {
  return randomBase64Url(byteLength)
}

export async function createCodeChallenge(codeVerifier: string): Promise<string> {
  if (typeof codeVerifier !== 'string' || !PKCE_VERIFIER_RE.test(codeVerifier)) {
    throw new ConnectorError(
      'connector.invalid_request',
      'PKCE code_verifier must be 43-128 unreserved characters',
      { providerId: undefined }
    )
  }
  return bytesToBase64Url(await sha256(utf8Bytes(codeVerifier)))
}

export interface PkcePair {
  codeVerifier: string
  codeChallenge: string
  codeChallengeMethod: 'S256'
}

export async function createPkcePair(): Promise<PkcePair> {
  const codeVerifier = createCodeVerifier()
  const codeChallenge = await createCodeChallenge(codeVerifier)
  return { codeVerifier, codeChallenge, codeChallengeMethod: 'S256' }
}

export async function resolveOAuthCodeChallenge(
  input: { codeChallenge?: string; codeVerifier?: string },
  options: { required?: boolean; providerId?: ConnectorProviderId } = {}
): Promise<string | undefined> {
  if (input.codeChallenge) {
    if (!CODE_CHALLENGE_RE.test(input.codeChallenge)) {
      throw new ConnectorError('connector.invalid_request', 'PKCE code_challenge is malformed', {
        providerId: options.providerId
      })
    }
    return input.codeChallenge
  }
  if (input.codeVerifier) return createCodeChallenge(input.codeVerifier)
  if (options.required) {
    throw new ConnectorError('connector.invalid_request', 'PKCE code_verifier is required for this provider', {
      providerId: options.providerId
    })
  }
  return undefined
}

export interface OAuthAuthorizeUrlInput {
  providerId?: ConnectorProviderId
  authorizeUrl: string
  allowedHosts: readonly string[]
  clientId: string
  clientIdParam?: string
  includeResponseType?: boolean
  redirectUri: string
  state: string
  scopes?: readonly string[]
  scopeSeparator?: string
  scopeParam?: string
  codeChallenge?: string
  codeChallengeMethod?: 'S256'
  extraParams?: Record<string, string | undefined>
}

export function buildOAuthAuthorizeUrl(input: OAuthAuthorizeUrlInput): string {
  if (!input.clientId) {
    throw new ConnectorError('connector.invalid_request', 'OAuth client id is required', {
      providerId: input.providerId
    })
  }
  if (!input.redirectUri) {
    throw new ConnectorError('connector.invalid_request', 'OAuth redirectUri is required', {
      providerId: input.providerId
    })
  }
  if (!input.state) {
    throw new ConnectorError('connector.invalid_request', 'OAuth state is required', {
      providerId: input.providerId
    })
  }
  const url = assertAllowedConnectorUrl(input.authorizeUrl, input.allowedHosts, input.providerId)
  url.searchParams.set(input.clientIdParam ?? 'client_id', input.clientId)
  url.searchParams.set('redirect_uri', input.redirectUri)
  if (input.includeResponseType !== false) url.searchParams.set('response_type', 'code')
  url.searchParams.set('state', input.state)
  if (input.scopes && input.scopes.length > 0) {
    url.searchParams.set(input.scopeParam ?? 'scope', input.scopes.join(input.scopeSeparator ?? ' '))
  }
  if (input.codeChallenge) {
    url.searchParams.set('code_challenge', input.codeChallenge)
    url.searchParams.set('code_challenge_method', input.codeChallengeMethod ?? 'S256')
  }
  for (const [key, value] of Object.entries(input.extraParams ?? {})) {
    if (value !== undefined) url.searchParams.set(key, value)
  }
  return url.toString()
}

export function basicAuthorizationHeader(clientId: string, clientSecret: string): string {
  return `Basic ${bytesToBase64(utf8Bytes(`${clientId}:${clientSecret}`))}`
}

export interface OAuthTokenRequestInput {
  providerId?: ConnectorProviderId
  allowedHosts: readonly string[]
  url: string
  method?: 'GET' | 'POST'
  query?: Record<string, ConnectorQueryValue>
  form?: Record<string, ConnectorQueryValue>
  body?: unknown
  headers?: Record<string, string>
  clientId?: string
  clientSecret?: string
  clientAuth?: 'none' | 'body' | 'basic'
  fetch?: ConnectorFetch
  now?: () => number
}

export interface OAuthTokenResult {
  tokens: ConnectorTokens
  raw: Record<string, unknown>
}

function hasHeader(headers: Record<string, string>, name: string): boolean {
  const target = name.toLowerCase()
  return Object.keys(headers).some((key) => key.toLowerCase() === target)
}

function appendFormValue(form: Record<string, ConnectorQueryValue>, key: string, value: unknown): void {
  if (value === undefined || value === null) return
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    form[key] = value
  }
}

function parseScopes(value: unknown): string[] | undefined {
  if (Array.isArray(value)) {
    const parts = value.filter((item): item is string => typeof item === 'string')
    return parts.length > 0 ? parts : undefined
  }
  if (typeof value === 'string') {
    const parts = value.split(/[\s,]+/).filter(Boolean)
    return parts.length > 0 ? parts : undefined
  }
  return undefined
}

function parseSeconds(value: unknown): number | undefined {
  const numeric = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
  if (!Number.isFinite(numeric) || numeric <= 0) return undefined
  return numeric
}

export function normalizeOAuthTokens(raw: Record<string, unknown>, nowMs: number): ConnectorTokens {
  const accessToken = raw.access_token
  if (typeof accessToken !== 'string' || !accessToken) {
    throw new ConnectorError('connector.invalid_response', 'OAuth token response is missing access_token')
  }
  const tokens: ConnectorTokens = { accessToken }
  if (typeof raw.refresh_token === 'string' && raw.refresh_token) tokens.refreshToken = raw.refresh_token
  if (typeof raw.token_type === 'string' && raw.token_type) tokens.tokenType = raw.token_type
  const scopes = parseScopes(raw.scope)
  if (scopes) tokens.scopes = scopes
  const expiresIn = parseSeconds(raw.expires_in)
  if (expiresIn !== undefined) tokens.expiresAt = new Date(nowMs + expiresIn * 1000).toISOString()
  const refreshExpiresIn = parseSeconds(raw.refresh_expires_in) ?? parseSeconds(raw.refresh_token_expires_in)
  if (refreshExpiresIn !== undefined) {
    tokens.refreshExpiresAt = new Date(nowMs + refreshExpiresIn * 1000).toISOString()
  }
  return tokens
}

export async function requestOAuthToken(input: OAuthTokenRequestInput): Promise<OAuthTokenResult> {
  if (!Array.isArray(input.allowedHosts) || input.allowedHosts.length === 0) {
    throw new ConnectorError('connector.invalid_request', 'OAuth token requests require allowed hosts', {
      providerId: input.providerId
    })
  }
  const headers: Record<string, string> = { accept: 'application/json', ...(input.headers ?? {}) }
  const clientAuth = input.clientAuth ?? 'none'
  if (clientAuth === 'basic') {
    if (!input.clientId || !input.clientSecret) {
      throw new ConnectorError('connector.invalid_request', 'OAuth client credentials are required', {
        providerId: input.providerId
      })
    }
    if (!hasHeader(headers, 'authorization')) {
      headers.authorization = basicAuthorizationHeader(input.clientId, input.clientSecret)
    }
  }
  let form = input.form
  if (clientAuth === 'body') {
    if (!input.clientId || !input.clientSecret) {
      throw new ConnectorError('connector.invalid_request', 'OAuth client credentials are required', {
        providerId: input.providerId
      })
    }
    form = { ...(form ?? {}) }
    if (!('client_id' in form)) appendFormValue(form, 'client_id', input.clientId)
    if (!('client_secret' in form)) appendFormValue(form, 'client_secret', input.clientSecret)
  }
  const client = createConnectorHttpClient({
    allowedHosts: input.allowedHosts,
    providerId: input.providerId,
    fetch: input.fetch,
    now: input.now
  })
  const response = await client.request<unknown>({
    url: input.url,
    method: input.method ?? 'POST',
    headers,
    query: input.query,
    form,
    body: input.body,
    allowNonOkStatus: true
  })
  if (response.status < 200 || response.status >= 300) {
    const raw = response.data
    if (
      (response.status === 400 || response.status === 401) &&
      raw &&
      typeof raw === 'object' &&
      !Array.isArray(raw) &&
      isOAuthAuthErrorCode((raw as Record<string, unknown>).error)
    ) {
      throw new ConnectorError(
        'connector.auth_failed',
        oauthProviderError(raw as Record<string, unknown>, 'OAuth token request was rejected'),
        { providerId: input.providerId, status: response.status }
      )
    }
    throw httpErrorForStatus(response.status, input.providerId, response.headers, (input.now ?? Date.now)())
  }
  if (!response.data || typeof response.data !== 'object' || Array.isArray(response.data)) {
    throw new ConnectorError('connector.invalid_response', 'OAuth token endpoint returned a non-object response', {
      providerId: input.providerId,
      status: response.status
    })
  }
  const raw = response.data as Record<string, unknown>
  const nowMs = (input.now ?? Date.now)()
  if (typeof raw.access_token !== 'string' || !raw.access_token) {
    const providerError = oauthProviderError(raw, 'OAuth token endpoint did not return an access token')
    const isAuthError = isOAuthAuthErrorCode(raw.error)
    throw new ConnectorError(isAuthError ? 'connector.auth_failed' : 'connector.invalid_response', providerError, {
      providerId: input.providerId,
      status: response.status
    })
  }
  return { tokens: normalizeOAuthTokens(raw, nowMs), raw }
}

function isOAuthAuthErrorCode(value: unknown): boolean {
  return typeof value === 'string' && OAUTH_AUTH_ERROR_RE.test(value)
}

function oauthProviderError(raw: Record<string, unknown>, fallback: string): string {
  const providerError =
    typeof raw.error === 'string'
      ? raw.error
      : typeof raw.error_description === 'string'
        ? raw.error_description
        : fallback
  return sanitizeProviderMessage(providerError)
}

function sanitizeProviderMessage(message: string): string {
  return message.replace(/\s+/g, ' ').slice(0, 200)
}

export interface OAuthRevokeInput {
  providerId?: ConnectorProviderId
  allowedHosts: readonly string[]
  url: string
  method?: 'POST' | 'DELETE'
  query?: Record<string, ConnectorQueryValue>
  form?: Record<string, ConnectorQueryValue>
  body?: unknown
  headers?: Record<string, string>
  clientId?: string
  clientSecret?: string
  clientAuth?: 'none' | 'basic'
  fetch?: ConnectorFetch
}

export async function revokeOAuthToken(input: OAuthRevokeInput): Promise<void> {
  const headers: Record<string, string> = { accept: 'application/json', ...(input.headers ?? {}) }
  if ((input.clientAuth ?? 'none') === 'basic') {
    if (!input.clientId || !input.clientSecret) {
      throw new ConnectorError('connector.invalid_request', 'OAuth client credentials are required', {
        providerId: input.providerId
      })
    }
    if (!hasHeader(headers, 'authorization')) {
      headers.authorization = basicAuthorizationHeader(input.clientId, input.clientSecret)
    }
  }
  const client = createConnectorHttpClient({
    allowedHosts: input.allowedHosts,
    providerId: input.providerId,
    fetch: input.fetch
  })
  await client.request({
    url: input.url,
    method: input.method ?? 'POST',
    headers,
    query: input.query,
    form: input.form,
    body: input.body,
    expect: 'empty'
  })
}
