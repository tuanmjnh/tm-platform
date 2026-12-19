import { getConnectorCapabilities } from './capabilities.js'
import { ConnectorError } from './errors.js'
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

export interface GoogleDriver extends ConnectorDriver {}

function requireGoogleOAuthClient(options: GoogleDriverOptions): { clientId: string; clientSecret: string } {
  if (!options.clientId || !options.clientSecret) {
    throw new ConnectorError('connector.invalid_request', 'Google OAuth clientId and clientSecret are required', {
      providerId: 'google'
    })
  }
  return { clientId: options.clientId, clientSecret: options.clientSecret }
}

export function createGoogleDriver(options: GoogleDriverOptions = {}): GoogleDriver {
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
    }
  }
}
