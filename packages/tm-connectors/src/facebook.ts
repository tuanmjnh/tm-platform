import { CONNECTOR_CAPABILITIES } from './capabilities.js'
import { bytesToHex, hmacSha256, utf8Bytes } from './crypto.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient, joinConnectorPath } from './http.js'
import { buildOAuthAuthorizeUrl, requestOAuthToken, resolveOAuthCodeChallenge } from './oauth.js'
import type {
  ConnectorAuthorizeInput,
  ConnectorCapabilities,
  ConnectorConnection,
  ConnectorDriver,
  ConnectorDriverOptions,
  ConnectorExchangeCodeInput,
  ConnectorProfile,
  ConnectorRequestInput,
  ConnectorTokens,
  ConnectorWebhookInput
} from './types.js'
import { getHeader, verifyHmacSha256Signature } from './webhooks.js'

const FACEBOOK_ALLOWED_HOSTS = ['www.facebook.com', 'graph.facebook.com'] as const
const FACEBOOK_DIALOG_HOST = 'https://www.facebook.com'
const FACEBOOK_GRAPH_HOST = 'https://graph.facebook.com'
const FACEBOOK_DEFAULT_VERSION = 'v27.0'
const FACEBOOK_AUTH_KINDS = ['oauth2', 'oauth2_pkce'] as const

export interface FacebookDriverOptions extends ConnectorDriverOptions {
  appId: string
  appSecret: string
  graphVersion?: string
  now?: () => number
}

function getFacebookCapabilities(): ConnectorCapabilities {
  return { ...CONNECTOR_CAPABILITIES.facebook }
}

function requireFacebookCredentials(options: FacebookDriverOptions): { appId: string; appSecret: string } {
  if (!options || !options.appId || !options.appSecret) {
    throw new ConnectorError('connector.invalid_request', 'Facebook appId and appSecret are required', {
      providerId: 'facebook'
    })
  }
  return { appId: options.appId, appSecret: options.appSecret }
}

function assertFacebookError(data: unknown, status: number): void {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return
  const error = (data as Record<string, unknown>).error
  if (error && typeof error === 'object') {
    const message = (error as Record<string, unknown>).message
    throw new ConnectorError(
      'connector.provider_error',
      typeof message === 'string' && message ? message.slice(0, 200) : 'Facebook Graph API returned an error',
      { providerId: 'facebook', status }
    )
  }
}

export function createFacebookDriver(options: FacebookDriverOptions): ConnectorDriver {
  const { appId, appSecret } = requireFacebookCredentials(options)
  const graphVersion = options.graphVersion ?? FACEBOOK_DEFAULT_VERSION
  if (!/^v\d+\.\d+$/.test(graphVersion)) {
    throw new ConnectorError('connector.invalid_request', 'Facebook Graph API version must look like v27.0', {
      providerId: 'facebook'
    })
  }
  const graphBase = `${FACEBOOK_GRAPH_HOST}/${graphVersion}`
  const tokenUrl = `${graphBase}/oauth/access_token`
  const client = createConnectorHttpClient({
    allowedHosts: FACEBOOK_ALLOWED_HOSTS,
    providerId: 'facebook',
    fetch: options.fetch,
    now: options.now
  })

  const appsecretProof = async (accessToken: string): Promise<string> =>
    bytesToHex(await hmacSha256(utf8Bytes(appSecret), utf8Bytes(accessToken)))

  async function graphRequest<T>(
    accessToken: string,
    method: ConnectorRequestInput['method'],
    path: string,
    query?: ConnectorRequestInput['query'],
    body?: unknown
  ): Promise<T> {
    const proof = await appsecretProof(accessToken)
    const response = await client.request<unknown>({
      url: joinConnectorPath(graphBase, path, 'facebook'),
      method: method ?? 'GET',
      query: { ...(query ?? {}), access_token: accessToken, appsecret_proof: proof },
      body
    })
    assertFacebookError(response.data, response.status)
    return response.data as T
  }

  async function exchangeForLongLived(shortLivedToken: string): Promise<ConnectorTokens> {
    const result = await requestOAuthToken({
      providerId: 'facebook',
      allowedHosts: FACEBOOK_ALLOWED_HOSTS,
      url: tokenUrl,
      method: 'GET',
      query: {
        grant_type: 'fb_exchange_token',
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: shortLivedToken
      },
      fetch: options.fetch,
      now: options.now
    })
    return result.tokens
  }

  return {
    id: 'facebook',
    authKinds: FACEBOOK_AUTH_KINDS,
    allowedHosts: FACEBOOK_ALLOWED_HOSTS,
    getCapabilities: getFacebookCapabilities,
    async buildAuthorizeUrl(input: ConnectorAuthorizeInput): Promise<string> {
      const codeChallenge = await resolveOAuthCodeChallenge(input, { providerId: 'facebook' })
      return buildOAuthAuthorizeUrl({
        providerId: 'facebook',
        authorizeUrl: `${FACEBOOK_DIALOG_HOST}/${graphVersion}/dialog/oauth`,
        allowedHosts: FACEBOOK_ALLOWED_HOSTS,
        clientId: appId,
        redirectUri: input.redirectUri,
        state: input.state,
        scopes: input.scopes ?? ['public_profile'],
        scopeSeparator: ',',
        codeChallenge
      })
    },
    async exchangeCode(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens> {
      const shortLived = await requestOAuthToken({
        providerId: 'facebook',
        allowedHosts: FACEBOOK_ALLOWED_HOSTS,
        url: tokenUrl,
        method: 'GET',
        query: {
          client_id: appId,
          client_secret: appSecret,
          redirect_uri: input.redirectUri,
          code: input.code,
          ...(input.codeVerifier ? { code_verifier: input.codeVerifier } : {})
        },
        fetch: options.fetch,
        now: options.now
      })
      return exchangeForLongLived(shortLived.tokens.accessToken)
    },
    async refreshTokens(current: ConnectorTokens): Promise<ConnectorTokens> {
      if (!current.accessToken) {
        throw new ConnectorError('connector.refresh_failed', 'Facebook access token is missing', {
          providerId: 'facebook'
        })
      }
      try {
        return await exchangeForLongLived(current.accessToken)
      } catch (err) {
        if (err instanceof ConnectorError && err.code === 'connector.network') throw err
        throw new ConnectorError('connector.refresh_failed', 'Facebook token refresh failed', {
          providerId: 'facebook',
          cause: err
        })
      }
    },
    async revoke(connection: ConnectorConnection): Promise<void> {
      await graphRequest(connection.tokens.accessToken, 'DELETE', '/me/permissions')
    },
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const data = await graphRequest<Record<string, unknown>>(accessToken, 'GET', '/me', { fields: 'id,name' })
      if (typeof data.id !== 'string' || !data.id) {
        throw new ConnectorError('connector.invalid_response', 'Facebook profile response is missing id', {
          providerId: 'facebook'
        })
      }
      return {
        id: data.id,
        ...(typeof data.name === 'string' && data.name ? { name: data.name } : {})
      }
    },
    async verifyWebhook(input: ConnectorWebhookInput): Promise<boolean> {
      return verifyHmacSha256Signature({
        rawBody: input.rawBody,
        secret: input.secret,
        signature: getHeader(input.headers ?? {}, 'X-Hub-Signature-256'),
        prefix: 'sha256=',
        encoding: 'hex'
      })
    },
    async request<T = unknown>(input: ConnectorRequestInput): Promise<T> {
      return graphRequest<T>(
        input.connection.tokens.accessToken,
        input.method ?? 'GET',
        input.path,
        input.query,
        input.body
      )
    }
  }
}

