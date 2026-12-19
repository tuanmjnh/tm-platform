import { getConnectorCapabilities } from './capabilities.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient, joinConnectorPath } from './http.js'
import { bytesToBase64Url, signRs256, utf8Bytes } from './crypto.js'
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
  ConnectorTokens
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
  const signature = await signRs256(input.privateKeyPem, signingInput)
  return `${signingInput}.${signature}`
}

export interface GoogleDriver extends ConnectorDriver {
  exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens>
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
        if (!result.tokens.idToken && current.idToken) result.tokens.idToken = current.idToken
        return result.tokens
      } catch (err) {
        if (err instanceof ConnectorError && err.code === 'connector.network') throw err
        throw new ConnectorError('connector.refresh_failed', 'Google token refresh failed', {
          providerId: 'google',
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
    }
  }
}
