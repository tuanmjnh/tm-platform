import { CONNECTOR_CAPABILITIES } from './capabilities.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient, joinConnectorPath } from './http.js'
import { buildOAuthAuthorizeUrl, requestOAuthToken, resolveOAuthCodeChallenge, revokeOAuthToken } from './oauth.js'
import type {
  ConnectorAuthorizeInput,
  ConnectorCapabilities,
  ConnectorConnection,
  ConnectorDriver,
  ConnectorDriverOptions,
  ConnectorExchangeCodeInput,
  ConnectorProfile,
  ConnectorRequestInput,
  ConnectorTokens
} from './types.js'

const TIKTOK_ALLOWED_HOSTS = ['www.tiktok.com', 'open.tiktokapis.com'] as const
const TIKTOK_AUTHORIZE_URL = 'https://www.tiktok.com/v2/auth/authorize/'
const TIKTOK_TOKEN_URL = 'https://open.tiktokapis.com/v2/oauth/token/'
const TIKTOK_REVOKE_URL = 'https://open.tiktokapis.com/v2/oauth/revoke/'
const TIKTOK_API_BASE = 'https://open.tiktokapis.com/v2'
const TIKTOK_AUTH_KINDS = ['oauth2_pkce'] as const
const TIKTOK_DEFAULT_SCOPES = ['user.info.basic'] as const

export interface TikTokDriverOptions extends ConnectorDriverOptions {
  clientKey: string
  clientSecret: string
  enableContentPosting?: boolean
  now?: () => number
}

function assertTikTokEnvelope(data: unknown, status: number): void {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return
  const error = (data as Record<string, unknown>).error
  if (!error || typeof error !== 'object' || Array.isArray(error)) return
  const record = error as Record<string, unknown>
  const code = record.code
  if (typeof code !== 'string' || !code || code.toLowerCase() === 'ok') return
  const message = typeof record.message === 'string' && record.message ? record.message.slice(0, 200) : `TikTok API error ${code}`
  throw new ConnectorError('connector.provider_error', message, { providerId: 'tiktok', status })
}

function getTikTokCapabilities(enableContentPosting: boolean): ConnectorCapabilities {
  return {
    ...CONNECTOR_CAPABILITIES.tiktok,
    publishPost: enableContentPosting,
    publishMedia: enableContentPosting
  }
}

export function createTikTokDriver(options: TikTokDriverOptions): ConnectorDriver {
  if (!options || !options.clientKey || !options.clientSecret) {
    throw new ConnectorError('connector.invalid_request', 'TikTok clientKey and clientSecret are required', {
      providerId: 'tiktok'
    })
  }
  const clientKey = options.clientKey
  const clientSecret = options.clientSecret
  const enableContentPosting = options.enableContentPosting === true
  const capabilities = getTikTokCapabilities(enableContentPosting)
  const client = createConnectorHttpClient({
    allowedHosts: TIKTOK_ALLOWED_HOSTS,
    providerId: 'tiktok',
    fetch: options.fetch,
    now: options.now
  })
  const headersFor = (accessToken: string): Record<string, string> => ({
    authorization: `Bearer ${accessToken}`
  })

  return {
    id: 'tiktok',
    authKinds: TIKTOK_AUTH_KINDS,
    allowedHosts: TIKTOK_ALLOWED_HOSTS,
    getCapabilities: () => ({ ...capabilities }),
    async buildAuthorizeUrl(input: ConnectorAuthorizeInput): Promise<string> {
      const codeChallenge = await resolveOAuthCodeChallenge(input, { required: true, providerId: 'tiktok' })
      return buildOAuthAuthorizeUrl({
        providerId: 'tiktok',
        authorizeUrl: TIKTOK_AUTHORIZE_URL,
        allowedHosts: TIKTOK_ALLOWED_HOSTS,
        clientId: clientKey,
        clientIdParam: 'client_key',
        redirectUri: input.redirectUri,
        state: input.state,
        scopes: input.scopes && input.scopes.length > 0 ? input.scopes : TIKTOK_DEFAULT_SCOPES,
        scopeSeparator: ',',
        codeChallenge
      })
    },
    async exchangeCode(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens> {
      if (!input.codeVerifier) {
        throw new ConnectorError('connector.invalid_request', 'TikTok token exchange requires the PKCE code_verifier', {
          providerId: 'tiktok'
        })
      }
      const result = await requestOAuthToken({
        providerId: 'tiktok',
        allowedHosts: TIKTOK_ALLOWED_HOSTS,
        url: TIKTOK_TOKEN_URL,
        method: 'POST',
        form: {
          client_key: clientKey,
          client_secret: clientSecret,
          code: input.code,
          grant_type: 'authorization_code',
          redirect_uri: input.redirectUri,
          code_verifier: input.codeVerifier
        },
        fetch: options.fetch,
        now: options.now
      })
      return result.tokens
    },
    async refreshTokens(current: ConnectorTokens): Promise<ConnectorTokens> {
      if (!current.refreshToken) {
        throw new ConnectorError('connector.refresh_failed', 'TikTok refresh token is missing', {
          providerId: 'tiktok'
        })
      }
      try {
        const result = await requestOAuthToken({
          providerId: 'tiktok',
          allowedHosts: TIKTOK_ALLOWED_HOSTS,
          url: TIKTOK_TOKEN_URL,
          method: 'POST',
          form: {
            client_key: clientKey,
            client_secret: clientSecret,
            grant_type: 'refresh_token',
            refresh_token: current.refreshToken
          },
          fetch: options.fetch,
          now: options.now
        })
        if (!result.tokens.refreshToken) result.tokens.refreshToken = current.refreshToken
        return result.tokens
      } catch (err) {
        if (err instanceof ConnectorError && err.code === 'connector.network') throw err
        throw new ConnectorError('connector.refresh_failed', 'TikTok token refresh failed', {
          providerId: 'tiktok',
          cause: err
        })
      }
    },
    async revoke(connection: ConnectorConnection): Promise<void> {
      await revokeOAuthToken({
        providerId: 'tiktok',
        allowedHosts: TIKTOK_ALLOWED_HOSTS,
        url: TIKTOK_REVOKE_URL,
        method: 'POST',
        form: {
          client_key: clientKey,
          client_secret: clientSecret,
          token: connection.tokens.accessToken
        },
        fetch: options.fetch
      })
    },
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const response = await client.request<unknown>({
        url: joinConnectorPath(TIKTOK_API_BASE, '/user/info/', 'tiktok'),
        query: { fields: 'open_id,union_id,avatar_url,display_name,username' },
        headers: headersFor(accessToken)
      })
      assertTikTokEnvelope(response.data, response.status)
      const record = response.data && typeof response.data === 'object' ? (response.data as Record<string, unknown>) : undefined
      const data = record?.data && typeof record.data === 'object' ? (record.data as Record<string, unknown>) : undefined
      const user = data?.user && typeof data.user === 'object' && !Array.isArray(data.user)
        ? (data.user as Record<string, unknown>)
        : undefined
      const openId = user?.open_id
      if (typeof openId !== 'string' || !openId) {
        throw new ConnectorError('connector.invalid_response', 'TikTok user info response is missing open_id', {
          providerId: 'tiktok'
        })
      }
      const displayName = typeof user?.display_name === 'string' && user.display_name ? user.display_name : undefined
      const username = typeof user?.username === 'string' && user.username ? user.username : undefined
      return {
        id: openId,
        ...(displayName ? { name: displayName } : {}),
        ...(username ? { username } : {})
      }
    },
    async request<T = unknown>(input: ConnectorRequestInput): Promise<T> {
      if (/^\/post\/publish(?:\/|$)/.test(input.path) && !enableContentPosting) {
        throw new ConnectorError(
          'connector.unsupported',
          'TikTok Content Posting requires an app-audited client with enableContentPosting enabled',
          { providerId: 'tiktok' }
        )
      }
      const response = await client.request<unknown>({
        url: joinConnectorPath(TIKTOK_API_BASE, input.path, 'tiktok'),
        method: input.method ?? 'GET',
        headers: headersFor(input.connection.tokens.accessToken),
        query: input.query,
        body: input.body
      })
      assertTikTokEnvelope(response.data, response.status)
      return response.data as T
    }
  }
}

