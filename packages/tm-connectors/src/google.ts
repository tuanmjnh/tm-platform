import { getConnectorCapabilities } from './capabilities.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient, joinConnectorPath, type ConnectorFetch } from './http.js'
import {
  base64UrlToBytes,
  bytesToBase64Url,
  constantTimeEqualText,
  signRs256,
  utf8Bytes,
  verifyRs256Jwk
} from './crypto.js'
import { getHeader } from './webhooks.js'
import {
  buildOAuthAuthorizeUrl,
  requestOAuthToken,
  resolveOAuthCodeChallenge,
  revokeOAuthToken
} from './oauth.js'
import type {
  ConnectorAuthKind,
  ConnectorAuthorizeInput,
  ConnectorConnection,
  ConnectorDriver,
  ConnectorDriverOptions,
  ConnectorExchangeCodeInput,
  ConnectorProfile,
  ConnectorRequestInput,
  ConnectorTokens,
  ConnectorWebhookInput
} from './types.js'

export const GOOGLE_ALLOWED_HOSTS = [
  'accounts.google.com',
  'oauth2.googleapis.com',
  'www.googleapis.com',
  'gmail.googleapis.com',
  'people.googleapis.com',
  'youtube.googleapis.com',
  'openidconnect.googleapis.com'
] as const

export const GOOGLE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const GOOGLE_REVOKE_URL = 'https://oauth2.googleapis.com/revoke'

export const GOOGLE_AUTH_KINDS: readonly ConnectorAuthKind[] = [
  'oauth2',
  'oauth2_pkce',
  'service_account',
  'oidc'
]

const GOOGLE_AUTHORIZE_AUTH_KINDS: readonly ConnectorAuthKind[] = ['oauth2', 'oauth2_pkce', 'oidc']

export const GOOGLE_SCOPES = {
  openid: 'openid',
  email: 'email',
  profile: 'profile',
  userinfoProfile: 'https://www.googleapis.com/auth/userinfo.profile',
  userinfoEmail: 'https://www.googleapis.com/auth/userinfo.email',
  gmailReadonly: 'https://www.googleapis.com/auth/gmail.readonly',
  gmailModify: 'https://www.googleapis.com/auth/gmail.modify',
  gmailSend: 'https://www.googleapis.com/auth/gmail.send',
  gmailMetadata: 'https://www.googleapis.com/auth/gmail.metadata',
  driveFile: 'https://www.googleapis.com/auth/drive.file',
  driveMetadataReadonly: 'https://www.googleapis.com/auth/drive.metadata.readonly',
  driveReadonly: 'https://www.googleapis.com/auth/drive.readonly',
  drive: 'https://www.googleapis.com/auth/drive',
  calendarReadonly: 'https://www.googleapis.com/auth/calendar.readonly',
  calendarEventsReadonly: 'https://www.googleapis.com/auth/calendar.events.readonly',
  calendarEvents: 'https://www.googleapis.com/auth/calendar.events',
  calendar: 'https://www.googleapis.com/auth/calendar',
  contactsReadonly: 'https://www.googleapis.com/auth/contacts.readonly',
  contactsOtherReadonly: 'https://www.googleapis.com/auth/contacts.other.readonly',
  directoryReadonly: 'https://www.googleapis.com/auth/directory.readonly',
  youtubeReadonly: 'https://www.googleapis.com/auth/youtube.readonly',
  youtube: 'https://www.googleapis.com/auth/youtube',
  youtubeUpload: 'https://www.googleapis.com/auth/youtube.upload',
  youtubeForceSsl: 'https://www.googleapis.com/auth/youtube.force-ssl'
} as const

export type GoogleApiBase = 'gmail' | 'drive' | 'calendar' | 'people' | 'youtube' | 'userinfo'

export const GOOGLE_API_BASES: Readonly<Record<GoogleApiBase, string>> = {
  gmail: 'https://gmail.googleapis.com/gmail/v1',
  drive: 'https://www.googleapis.com/drive/v3',
  calendar: 'https://www.googleapis.com/calendar/v3',
  people: 'https://people.googleapis.com/v1',
  youtube: 'https://youtube.googleapis.com/youtube/v3',
  userinfo: 'https://openidconnect.googleapis.com/v1'
}

const GOOGLE_USERINFO_URL = `${GOOGLE_API_BASES.userinfo}/userinfo`
export const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'

export interface GoogleIdTokenClaims {
  sub: string
  iss: string
  aud: string | string[]
  exp: number
  iat: number
  email?: string
  emailVerified?: boolean
  name?: string
  picture?: string
  hd?: string
  nonce?: string
}

export interface GoogleIdTokenVerifyInput {
  idToken: string
  audience: string
  nonce?: string
  hd?: string
  fetch?: ConnectorFetch
  now?: () => number
}

export interface GoogleIdTokenDriverInput {
  idToken: string
  audience?: string
  nonce?: string
  hd?: string
}

export interface GooglePubSubPushInput {
  authorization?: string
  audience?: string
  serviceAccountEmail?: string
}

interface GoogleJwks {
  keys: JsonWebKey[]
  maxAgeSeconds?: number
}

type GoogleJwksSource = (refresh: boolean) => Promise<GoogleJwks>

export interface GoogleDriverOptions extends ConnectorDriverOptions {
  clientId?: string
  clientSecret?: string
  serviceAccountEmail?: string
  privateKeyPem?: string
  privateKeyId?: string
  now?: () => number
  webhookAudience?: string
  pushServiceAccountEmail?: string
  jwksCacheTtlMs?: number
}

export type GoogleAuthorizeInput = ConnectorAuthorizeInput

export interface GoogleServiceAccountJwtInput {
  serviceAccountEmail: string
  privateKeyPem: string
  privateKeyId?: string
  scopes: string[]
  subject?: string
  nowSeconds?: number
}

export async function createGoogleServiceAccountJwt(input: GoogleServiceAccountJwtInput): Promise<string> {
  if (!input || typeof input.serviceAccountEmail !== 'string' || !input.serviceAccountEmail) {
    throw new ConnectorError('connector.invalid_request', 'Google service account email is required', {
      providerId: 'google'
    })
  }
  if (typeof input.privateKeyPem !== 'string' || !input.privateKeyPem) {
    throw new ConnectorError('connector.invalid_request', 'Google service account private key is required', {
      providerId: 'google'
    })
  }
  if (!Array.isArray(input.scopes) || input.scopes.length === 0) {
    throw new ConnectorError('connector.invalid_request', 'Google service account scopes are required', {
      providerId: 'google'
    })
  }
  const iat = input.nowSeconds ?? Math.floor(Date.now() / 1000)
  const header = {
    alg: 'RS256',
    typ: 'JWT',
    ...(input.privateKeyId ? { kid: input.privateKeyId } : {})
  }
  const claims = {
    iss: input.serviceAccountEmail,
    scope: input.scopes.join(' '),
    aud: GOOGLE_TOKEN_URL,
    iat,
    exp: iat + 3600,
    ...(input.subject ? { sub: input.subject } : {})
  }
  const signingInput = `${bytesToBase64Url(utf8Bytes(JSON.stringify(header)))}.${bytesToBase64Url(
    utf8Bytes(JSON.stringify(claims))
  )}`
  let signature: string
  try {
    signature = await signRs256(input.privateKeyPem, signingInput)
  } catch (err) {
    throw new ConnectorError('connector.invalid_request', 'Google service account private key is invalid', {
      providerId: 'google',
      cause: err
    })
  }
  return `${signingInput}.${signature}`
}

function parseCacheMaxAgeSeconds(header: string | null): number | undefined {
  if (!header) return undefined
  const match = /(?:^|,)\s*max-age=(\d+)/i.exec(header)
  if (!match) return undefined
  const seconds = Number(match[1])
  return Number.isFinite(seconds) ? seconds : undefined
}

async function fetchGoogleJwks(
  fetchImpl: ConnectorFetch | undefined,
  now: (() => number) | undefined
): Promise<GoogleJwks> {
  const client = createConnectorHttpClient({
    allowedHosts: GOOGLE_ALLOWED_HOSTS,
    providerId: 'google',
    fetch: fetchImpl,
    now
  })
  const response = await client.request<unknown>({ url: GOOGLE_JWKS_URL })
  const data = response.data
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Array.isArray((data as { keys?: unknown }).keys)) {
    throw new ConnectorError('connector.invalid_response', 'Google JWKS response is missing keys', {
      providerId: 'google'
    })
  }
  const keys: JsonWebKey[] = []
  for (const key of (data as { keys: unknown[] }).keys) {
    if (!key || typeof key !== 'object' || Array.isArray(key)) {
      throw new ConnectorError('connector.invalid_response', 'Google JWKS contains a malformed key', {
        providerId: 'google'
      })
    }
    keys.push(key as JsonWebKey)
  }
  const maxAgeSeconds = parseCacheMaxAgeSeconds(response.headers.get('cache-control'))
  return { keys, ...(maxAgeSeconds !== undefined ? { maxAgeSeconds } : {}) }
}

function decodeGoogleJwtPart(part: string): Record<string, unknown> {
  try {
    const decoded: unknown = JSON.parse(new TextDecoder().decode(base64UrlToBytes(part)))
    if (!decoded || typeof decoded !== 'object' || Array.isArray(decoded)) throw new Error('JWT part is not an object')
    return decoded as Record<string, unknown>
  } catch (err) {
    throw new ConnectorError('connector.invalid_response', 'Google ID token is malformed', {
      providerId: 'google',
      cause: err
    })
  }
}

function googleAuthFailed(message: string): ConnectorError {
  return new ConnectorError('connector.auth_failed', message, { providerId: 'google' })
}

function findGoogleJwk(keys: readonly JsonWebKey[], kid: string): JsonWebKey | undefined {
  return keys.find((key) => (key as { kid?: unknown }).kid === kid)
}

async function verifyGoogleIdTokenCore(
  input: { idToken: string; audience?: string; nonce?: string; hd?: string },
  getJwks: GoogleJwksSource,
  nowMs: number
): Promise<GoogleIdTokenClaims> {
  if (typeof input.audience !== 'string' || !input.audience) {
    throw new ConnectorError('connector.invalid_request', 'Google ID token audience is required', {
      providerId: 'google'
    })
  }
  if (typeof input.idToken !== 'string' || !input.idToken) {
    throw new ConnectorError('connector.invalid_response', 'Google ID token is missing', { providerId: 'google' })
  }
  const parts = input.idToken.split('.')
  if (parts.length !== 3 || parts.some((part) => !part)) {
    throw new ConnectorError('connector.invalid_response', 'Google ID token is malformed', { providerId: 'google' })
  }
  const header = decodeGoogleJwtPart(parts[0]!)
  const payload = decodeGoogleJwtPart(parts[1]!)
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw googleAuthFailed('Google ID token header is invalid')
  }
  let jwk = findGoogleJwk((await getJwks(false)).keys, header.kid)
  if (!jwk) {
    jwk = findGoogleJwk((await getJwks(true)).keys, header.kid)
    if (!jwk) throw googleAuthFailed('Google ID token signing key is unknown')
  }
  let signatureValid: boolean
  try {
    signatureValid = await verifyRs256Jwk(jwk, `${parts[0]}.${parts[1]}`, base64UrlToBytes(parts[2]!))
  } catch (err) {
    throw new ConnectorError('connector.invalid_response', 'Google ID token signature could not be verified', {
      providerId: 'google',
      cause: err
    })
  }
  if (!signatureValid) throw googleAuthFailed('Google ID token signature is invalid')

  const nowSeconds = Math.floor(nowMs / 1000)
  const iss = payload.iss
  if (iss !== 'https://accounts.google.com' && iss !== 'accounts.google.com') {
    throw googleAuthFailed('Google ID token issuer is invalid')
  }
  const audValue = payload.aud
  const audList =
    typeof audValue === 'string'
      ? [audValue]
      : Array.isArray(audValue) && audValue.every((entry) => typeof entry === 'string')
        ? (audValue as string[])
        : undefined
  if (!audList || !audList.includes(input.audience)) {
    throw googleAuthFailed('Google ID token audience is invalid')
  }
  if (payload.azp !== undefined && payload.azp !== input.audience) {
    throw googleAuthFailed('Google ID token authorized party is invalid')
  }
  const exp = payload.exp
  if (typeof exp !== 'number' || !Number.isFinite(exp) || exp <= nowSeconds - 60) {
    throw googleAuthFailed('Google ID token is expired')
  }
  const iat = payload.iat
  if (typeof iat !== 'number' || !Number.isFinite(iat) || iat > nowSeconds + 60) {
    throw googleAuthFailed('Google ID token issued-at time is invalid')
  }
  if (payload.nbf !== undefined) {
    const nbf = payload.nbf
    if (typeof nbf !== 'number' || !Number.isFinite(nbf) || nbf > nowSeconds + 60) {
      throw googleAuthFailed('Google ID token is not yet valid')
    }
  }
  const sub = payload.sub
  if (typeof sub !== 'string' || !sub) throw googleAuthFailed('Google ID token subject is missing')
  if (input.nonce) {
    if (typeof payload.nonce !== 'string' || !constantTimeEqualText(payload.nonce, input.nonce)) {
      throw googleAuthFailed('Google ID token nonce is invalid')
    }
  }
  if (input.hd) {
    if (typeof payload.hd !== 'string' || payload.hd !== input.hd) {
      throw googleAuthFailed('Google ID token hosted domain is invalid')
    }
  }

  const email = typeof payload.email === 'string' && payload.email ? payload.email : undefined
  const emailVerified = typeof payload.email_verified === 'boolean' ? payload.email_verified : undefined
  const name = typeof payload.name === 'string' && payload.name ? payload.name : undefined
  const picture = typeof payload.picture === 'string' && payload.picture ? payload.picture : undefined
  const hd = typeof payload.hd === 'string' && payload.hd ? payload.hd : undefined
  const nonce = typeof payload.nonce === 'string' && payload.nonce ? payload.nonce : undefined
  return {
    sub,
    iss,
    aud: typeof audValue === 'string' ? audValue : [...audList],
    exp,
    iat,
    ...(email !== undefined ? { email } : {}),
    ...(emailVerified !== undefined ? { emailVerified } : {}),
    ...(name !== undefined ? { name } : {}),
    ...(picture !== undefined ? { picture } : {}),
    ...(hd !== undefined ? { hd } : {}),
    ...(nonce !== undefined ? { nonce } : {})
  }
}

export async function verifyGoogleIdToken(input: GoogleIdTokenVerifyInput): Promise<GoogleIdTokenClaims> {
  const now = input.now ?? Date.now
  return verifyGoogleIdTokenCore(
    { idToken: input.idToken, audience: input.audience, nonce: input.nonce, hd: input.hd },
    () => fetchGoogleJwks(input.fetch, input.now),
    now()
  )
}

export interface GoogleDriver extends ConnectorDriver {
  exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens>
  verifyIdToken(input: GoogleIdTokenDriverInput): Promise<GoogleIdTokenClaims>
  verifyWebhook(input: ConnectorWebhookInput): Promise<boolean>
  verifyPubSubPush(input: GooglePubSubPushInput): Promise<boolean>
}

function requireGoogleOAuthClient(options: GoogleDriverOptions): { clientId: string; clientSecret: string } {
  if (!options.clientId || !options.clientSecret) {
    throw new ConnectorError('connector.invalid_request', 'Google OAuth clientId and clientSecret are required', {
      providerId: 'google'
    })
  }
  return { clientId: options.clientId, clientSecret: options.clientSecret }
}

function requireAccessToken(accessToken: string | undefined): string {
  if (typeof accessToken !== 'string' || !accessToken) {
    throw new ConnectorError('connector.token_missing', 'Google access token is missing', {
      providerId: 'google'
    })
  }
  return accessToken
}

export function createGoogleDriver(options: GoogleDriverOptions = {}): GoogleDriver {
  const client = createConnectorHttpClient({
    allowedHosts: GOOGLE_ALLOWED_HOSTS,
    providerId: 'google',
    fetch: options.fetch,
    now: options.now
  })
  const nowFn = options.now ?? Date.now
  let cachedJwks: { keys: JsonWebKey[]; expiresAtMs: number } | undefined

  async function getDriverJwks(refresh: boolean): Promise<GoogleJwks> {
    const currentMs = nowFn()
    if (!refresh && cachedJwks && cachedJwks.expiresAtMs > currentMs) {
      return { keys: cachedJwks.keys }
    }
    const fetched = await fetchGoogleJwks(options.fetch, options.now)
    const baseTtlMs = (fetched.maxAgeSeconds ?? 3600) * 1000
    const ttlMs = options.jwksCacheTtlMs !== undefined ? Math.min(baseTtlMs, options.jwksCacheTtlMs) : baseTtlMs
    cachedJwks = { keys: fetched.keys, expiresAtMs: currentMs + Math.max(0, ttlMs) }
    return fetched
  }

  return {
    id: 'google',
    authKinds: GOOGLE_AUTH_KINDS,
    allowedHosts: GOOGLE_ALLOWED_HOSTS,
    getCapabilities: () => getConnectorCapabilities('google'),
    async buildAuthorizeUrl(input: ConnectorAuthorizeInput): Promise<string> {
      if (!options.clientId) {
        throw new ConnectorError('connector.invalid_request', 'Google OAuth clientId is required', {
          providerId: 'google'
        })
      }
      const authKind = input.authKind ?? 'oauth2'
      if (!GOOGLE_AUTHORIZE_AUTH_KINDS.includes(authKind)) {
        throw new ConnectorError('connector.unsupported', `Google auth kind "${authKind}" does not use an authorize URL`, {
          providerId: 'google'
        })
      }
      const scopes = authKind === 'oidc' ? (input.scopes ?? ['openid', 'email', 'profile']) : input.scopes
      if (!scopes || scopes.length === 0) {
        throw new ConnectorError('connector.invalid_request', 'Google OAuth scopes are required', {
          providerId: 'google'
        })
      }
      const codeChallenge = await resolveOAuthCodeChallenge(input, {
        required: authKind === 'oauth2_pkce',
        providerId: 'google'
      })
      return buildOAuthAuthorizeUrl({
        providerId: 'google',
        authorizeUrl: GOOGLE_AUTHORIZE_URL,
        allowedHosts: GOOGLE_ALLOWED_HOSTS,
        clientId: options.clientId,
        redirectUri: input.redirectUri,
        state: input.state,
        scopes,
        codeChallenge,
        extraParams: {
          access_type: input.accessType ?? 'offline',
          include_granted_scopes: String(input.includeGrantedScopes ?? true),
          prompt: input.prompt,
          login_hint: input.loginHint,
          hd: input.hd,
          nonce: input.nonce,
          ...(input.extraParams ?? {})
        }
      })
    },
    async exchangeCode(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens> {
      const { clientId, clientSecret } = requireGoogleOAuthClient(options)
      const result = await requestOAuthToken({
        providerId: 'google',
        allowedHosts: GOOGLE_ALLOWED_HOSTS,
        url: GOOGLE_TOKEN_URL,
        method: 'POST',
        clientId,
        clientSecret,
        clientAuth: 'body',
        form: {
          grant_type: 'authorization_code',
          code: input.code,
          redirect_uri: input.redirectUri,
          ...(input.codeVerifier ? { code_verifier: input.codeVerifier } : {})
        },
        fetch: options.fetch,
        now: options.now
      })
      if (typeof result.raw.id_token === 'string' && result.raw.id_token) result.tokens.idToken = result.raw.id_token
      return result.tokens
    },
    async refreshTokens(current: ConnectorTokens): Promise<ConnectorTokens> {
      if (!current.refreshToken) {
        throw new ConnectorError(
          'connector.refresh_failed',
          'Google refresh token is missing; re-run exchangeServiceAccount for service-account tokens',
          { providerId: 'google' }
        )
      }
      const { clientId, clientSecret } = requireGoogleOAuthClient(options)
      try {
        const result = await requestOAuthToken({
          providerId: 'google',
          allowedHosts: GOOGLE_ALLOWED_HOSTS,
          url: GOOGLE_TOKEN_URL,
          method: 'POST',
          clientId,
          clientSecret,
          clientAuth: 'body',
          form: {
            grant_type: 'refresh_token',
            refresh_token: current.refreshToken
          },
          fetch: options.fetch,
          now: options.now
        })
        if (!result.tokens.refreshToken) result.tokens.refreshToken = current.refreshToken
        const idToken = result.raw.id_token
        if (typeof idToken === 'string' && idToken) result.tokens.idToken = idToken
        else if (current.idToken) result.tokens.idToken = current.idToken
        return result.tokens
      } catch (err) {
        if (
          err instanceof ConnectorError &&
          (err.code === 'connector.network' ||
            err.code === 'connector.rate_limited' ||
            err.code === 'connector.provider_unavailable')
        ) {
          throw err
        }
        throw new ConnectorError('connector.refresh_failed', 'Google token refresh failed', {
          providerId: 'google',
          ...(err instanceof ConnectorError && err.status !== undefined ? { status: err.status } : {}),
          ...(err instanceof ConnectorError && err.retryable ? { retryable: true } : {}),
          ...(err instanceof ConnectorError && err.retryAfterMs !== undefined
            ? { retryAfterMs: err.retryAfterMs }
            : {}),
          cause: err
        })
      }
    },
    async revoke(connection: ConnectorConnection): Promise<void> {
      await revokeOAuthToken({
        providerId: 'google',
        allowedHosts: GOOGLE_ALLOWED_HOSTS,
        url: GOOGLE_REVOKE_URL,
        method: 'POST',
        form: { token: connection.tokens.refreshToken ?? connection.tokens.accessToken },
        fetch: options.fetch
      })
    },
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const token = requireAccessToken(accessToken)
      const response = await client.request<Record<string, unknown>>({
        url: GOOGLE_USERINFO_URL,
        headers: { authorization: `Bearer ${token}` }
      })
      const data = response.data
      if (!data || typeof data !== 'object' || typeof data.sub !== 'string' || !data.sub) {
        throw new ConnectorError('connector.invalid_response', 'Google profile response is missing sub', {
          providerId: 'google'
        })
      }
      const email = typeof data.email === 'string' && data.email ? data.email : undefined
      const name = typeof data.name === 'string' && data.name ? data.name : email
      return {
        id: data.sub,
        ...(name ? { name } : {}),
        ...(email ? { username: email } : {})
      }
    },
    async request<T = unknown>(input: ConnectorRequestInput): Promise<T> {
      const baseUrl = input.baseUrl
      if (typeof baseUrl !== 'string' || !Object.prototype.hasOwnProperty.call(GOOGLE_API_BASES, baseUrl)) {
        throw new ConnectorError('connector.invalid_request', 'Google request requires a supported baseUrl', {
          providerId: 'google'
        })
      }
      const token = requireAccessToken(input.connection.tokens.accessToken)
      const response = await client.request<T>({
        url: joinConnectorPath(GOOGLE_API_BASES[baseUrl as GoogleApiBase], input.path, 'google'),
        method: input.method ?? 'GET',
        headers: { authorization: `Bearer ${token}` },
        query: input.query,
        body: input.body
      })
      return response.data
    },
    async exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens> {
      if (!Array.isArray(input?.scopes) || input.scopes.length === 0) {
        throw new ConnectorError('connector.invalid_request', 'Google service account scopes are required', {
          providerId: 'google'
        })
      }
      if (!options.serviceAccountEmail || !options.privateKeyPem) {
        throw new ConnectorError('connector.invalid_request', 'Google service account credentials are required', {
          providerId: 'google'
        })
      }
      const assertion = await createGoogleServiceAccountJwt({
        serviceAccountEmail: options.serviceAccountEmail,
        privateKeyPem: options.privateKeyPem,
        privateKeyId: options.privateKeyId,
        scopes: input.scopes,
        subject: input.subject,
        nowSeconds: Math.floor((options.now ?? Date.now)() / 1000)
      })
      const result = await requestOAuthToken({
        providerId: 'google',
        allowedHosts: GOOGLE_ALLOWED_HOSTS,
        url: GOOGLE_TOKEN_URL,
        method: 'POST',
        clientAuth: 'none',
        form: {
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion
        },
        fetch: options.fetch,
        now: options.now
      })
      if (!result.tokens.scopes) result.tokens.scopes = [...input.scopes]
      return result.tokens
    },
    async verifyIdToken(input: GoogleIdTokenDriverInput): Promise<GoogleIdTokenClaims> {
      return verifyGoogleIdTokenCore(
        {
          idToken: input.idToken,
          audience: input.audience ?? options.clientId,
          nonce: input.nonce,
          hd: input.hd
        },
        getDriverJwks,
        nowFn()
      )
    },
    async verifyWebhook(input: ConnectorWebhookInput): Promise<boolean> {
      const provided = getHeader(input?.headers ?? {}, 'x-goog-channel-token')
      if (typeof provided !== 'string' || !provided || typeof input?.secret !== 'string' || !input.secret) {
        return false
      }
      return constantTimeEqualText(provided, input.secret)
    },
    async verifyPubSubPush(input: GooglePubSubPushInput): Promise<boolean> {
      const audience = input?.audience ?? options.webhookAudience
      if (typeof audience !== 'string' || !audience) {
        throw new ConnectorError('connector.invalid_request', 'Google Pub/Sub push audience is required', {
          providerId: 'google'
        })
      }
      const authorization = input?.authorization
      if (typeof authorization !== 'string') return false
      const match = /^Bearer[ \t]+(.+)$/i.exec(authorization)
      if (!match) return false
      const token = match[1]!.trim()
      if (!token || token.split('.').length !== 3) return false
      let claims: GoogleIdTokenClaims
      try {
        claims = await verifyGoogleIdTokenCore({ idToken: token, audience }, getDriverJwks, nowFn())
      } catch (err) {
        if (err instanceof ConnectorError && err.code === 'connector.auth_failed') return false
        throw err
      }
      if (claims.emailVerified !== true) return false
      const expectedEmail = input.serviceAccountEmail ?? options.pushServiceAccountEmail
      if (expectedEmail && claims.email !== expectedEmail) return false
      return true
    }
  }
}
