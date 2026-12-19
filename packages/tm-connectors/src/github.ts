import { CONNECTOR_CAPABILITIES } from './capabilities.js'
import { bytesToBase64Url, signRs256, utf8Bytes } from './crypto.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient, joinConnectorPath, type ConnectorFetch } from './http.js'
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
  ConnectorTokens,
  ConnectorWebhookInput
} from './types.js'
import { getHeader, verifyHmacSha256Signature } from './webhooks.js'

const GITHUB_ALLOWED_HOSTS = ['github.com', 'api.github.com'] as const
const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize'
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token'
const GITHUB_API_BASE = 'https://api.github.com'
const GITHUB_API_VERSION = '2022-11-28'
const GITHUB_ACCEPT = 'application/vnd.github+json'
const GITHUB_AUTH_KINDS = ['oauth2', 'oauth2_pkce', 'app_installation'] as const

export interface GitHubDriverOptions extends ConnectorDriverOptions {
  clientId?: string
  clientSecret?: string
  appId?: string | number
  privateKeyPem?: string
  now?: () => number
}

export interface GitHubDriver extends ConnectorDriver {
  createAppJwt(input?: { nowSeconds?: number }): Promise<string>
  createInstallationToken(installationId: string): Promise<ConnectorTokens>
}

function getGitHubCapabilities(): ConnectorCapabilities {
  return { ...CONNECTOR_CAPABILITIES.github }
}

function requireGitHubOAuthClient(options: GitHubDriverOptions): { clientId: string; clientSecret: string } {
  if (!options.clientId || !options.clientSecret) {
    throw new ConnectorError('connector.invalid_request', 'GitHub OAuth clientId and clientSecret are required', {
      providerId: 'github'
    })
  }
  return { clientId: options.clientId, clientSecret: options.clientSecret }
}

function encodeJwtPart(value: unknown): string {
  return bytesToBase64Url(utf8Bytes(JSON.stringify(value)))
}

export async function createGitHubAppJwt(input: {
  appId: string | number
  privateKeyPem: string
  nowSeconds?: number
}): Promise<string> {
  const appId = input?.appId === undefined || input?.appId === null ? '' : String(input.appId).trim()
  if (!appId || !input.privateKeyPem) {
    throw new ConnectorError('connector.invalid_request', 'GitHub App id and private key are required', {
      providerId: 'github'
    })
  }
  const nowSeconds = input.nowSeconds ?? Math.floor(Date.now() / 1000)
  const header = encodeJwtPart({ alg: 'RS256', typ: 'JWT' })
  const payload = encodeJwtPart({ iat: nowSeconds - 60, exp: nowSeconds + 540, iss: appId })
  const signingInput = `${header}.${payload}`
  let signature: string
  try {
    signature = await signRs256(input.privateKeyPem, signingInput)
  } catch (err) {
    throw new ConnectorError('connector.invalid_request', 'GitHub App private key is invalid', {
      providerId: 'github',
      cause: err
    })
  }
  return `${signingInput}.${signature}`
}

export function createGitHubDriver(options: GitHubDriverOptions = {}): GitHubDriver {
  const client = createConnectorHttpClient({
    allowedHosts: GITHUB_ALLOWED_HOSTS,
    providerId: 'github',
    fetch: options.fetch,
    now: options.now
  })

  const apiHeaders = (accessToken: string): Record<string, string> => ({
    authorization: `Bearer ${accessToken}`,
    accept: GITHUB_ACCEPT,
    'x-github-api-version': GITHUB_API_VERSION
  })

  async function createAppJwt(input: { nowSeconds?: number } = {}): Promise<string> {
    return createGitHubAppJwt({
      appId: options.appId ?? '',
      privateKeyPem: options.privateKeyPem ?? '',
      nowSeconds: input.nowSeconds
    })
  }

  return {
    id: 'github',
    authKinds: GITHUB_AUTH_KINDS,
    allowedHosts: GITHUB_ALLOWED_HOSTS,
    getCapabilities: getGitHubCapabilities,
    async buildAuthorizeUrl(input: ConnectorAuthorizeInput): Promise<string> {
      const { clientId } = requireGitHubOAuthClient(options)
      const codeChallenge = await resolveOAuthCodeChallenge(input, { providerId: 'github' })
      return buildOAuthAuthorizeUrl({
        providerId: 'github',
        authorizeUrl: GITHUB_AUTHORIZE_URL,
        allowedHosts: GITHUB_ALLOWED_HOSTS,
        clientId,
        redirectUri: input.redirectUri,
        state: input.state,
        scopes: input.scopes,
        codeChallenge
      })
    },
    async exchangeCode(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens> {
      const { clientId, clientSecret } = requireGitHubOAuthClient(options)
      const result = await requestOAuthToken({
        providerId: 'github',
        allowedHosts: GITHUB_ALLOWED_HOSTS,
        url: GITHUB_TOKEN_URL,
        method: 'POST',
        form: {
          client_id: clientId,
          client_secret: clientSecret,
          code: input.code,
          redirect_uri: input.redirectUri,
          ...(input.codeVerifier ? { code_verifier: input.codeVerifier } : {})
        },
        headers: { accept: 'application/json' },
        fetch: options.fetch,
        now: options.now
      })
      return result.tokens
    },
    async refreshTokens(current: ConnectorTokens): Promise<ConnectorTokens> {
      const { clientId, clientSecret } = requireGitHubOAuthClient(options)
      if (!current.refreshToken) {
        throw new ConnectorError('connector.refresh_failed', 'GitHub refresh token is missing', {
          providerId: 'github'
        })
      }
      try {
        const result = await requestOAuthToken({
          providerId: 'github',
          allowedHosts: GITHUB_ALLOWED_HOSTS,
          url: GITHUB_TOKEN_URL,
          method: 'POST',
          form: {
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'refresh_token',
            refresh_token: current.refreshToken
          },
          headers: { accept: 'application/json' },
          fetch: options.fetch,
          now: options.now
        })
        if (!result.tokens.refreshToken) result.tokens.refreshToken = current.refreshToken
        return result.tokens
      } catch (err) {
        if (err instanceof ConnectorError && err.code === 'connector.network') throw err
        throw new ConnectorError('connector.refresh_failed', 'GitHub token refresh failed', {
          providerId: 'github',
          cause: err
        })
      }
    },
    async revoke(connection: ConnectorConnection): Promise<void> {
      const { clientId, clientSecret } = requireGitHubOAuthClient(options)
      await revokeOAuthToken({
        providerId: 'github',
        allowedHosts: GITHUB_ALLOWED_HOSTS,
        url: `${GITHUB_API_BASE}/applications/${encodeURIComponent(clientId)}/token`,
        method: 'DELETE',
        clientAuth: 'basic',
        clientId,
        clientSecret,
        headers: { accept: GITHUB_ACCEPT, 'x-github-api-version': GITHUB_API_VERSION },
        body: { access_token: connection.tokens.accessToken },
        fetch: options.fetch
      })
    },
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const response = await client.request<Record<string, unknown>>({
        url: joinConnectorPath(GITHUB_API_BASE, '/user', 'github'),
        headers: apiHeaders(accessToken)
      })
      const data = response.data
      if (!data || (typeof data.id !== 'number' && typeof data.id !== 'string')) {
        throw new ConnectorError('connector.invalid_response', 'GitHub profile response is missing id', {
          providerId: 'github'
        })
      }
      const login = typeof data.login === 'string' ? data.login : undefined
      const name = typeof data.name === 'string' && data.name ? data.name : login
      return {
        id: String(data.id),
        ...(name ? { name } : {}),
        ...(login ? { username: login } : {})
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
      const response = await client.request<T>({
        url: joinConnectorPath(GITHUB_API_BASE, input.path, 'github'),
        method: input.method ?? 'GET',
        headers: apiHeaders(input.connection.tokens.accessToken),
        query: input.query,
        body: input.body
      })
      return response.data
    },
    createAppJwt,
    async createInstallationToken(installationId: string): Promise<ConnectorTokens> {
      if (typeof installationId !== 'string' || !/^\d+$/.test(installationId)) {
        throw new ConnectorError('connector.invalid_request', 'GitHub installation id must be numeric', {
          providerId: 'github'
        })
      }
      const jwt = await createAppJwt()
      const response = await client.request<Record<string, unknown>>({
        url: joinConnectorPath(GITHUB_API_BASE, `/app/installations/${installationId}/access_tokens`, 'github'),
        method: 'POST',
        headers: {
          authorization: `Bearer ${jwt}`,
          accept: GITHUB_ACCEPT,
          'x-github-api-version': GITHUB_API_VERSION
        }
      })
      const data = response.data
      if (!data || typeof data.token !== 'string' || !data.token) {
        throw new ConnectorError('connector.invalid_response', 'GitHub installation token response is missing token', {
          providerId: 'github'
        })
      }
      return {
        accessToken: data.token,
        tokenType: 'bearer',
        ...(typeof data.expires_at === 'string' ? { expiresAt: data.expires_at } : {})
      }
    }
  }
}
