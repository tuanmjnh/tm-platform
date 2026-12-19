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
  ConnectorTokens,
  ConnectorWebhookInput
} from './types.js'
import { getHeader, rawBodyText, verifyHmacSha256Signature } from './webhooks.js'

const NOTION_ALLOWED_HOSTS = ['api.notion.com'] as const
const NOTION_API_BASE = 'https://api.notion.com'
const NOTION_AUTHORIZE_URL = 'https://api.notion.com/v1/oauth/authorize'
const NOTION_TOKEN_URL = 'https://api.notion.com/v1/oauth/token'
const NOTION_REVOKE_URL = 'https://api.notion.com/v1/oauth/revoke'
const NOTION_DEFAULT_VERSION = '2026-12-01'
const NOTION_AUTH_KINDS = ['oauth2'] as const

export interface NotionDriverOptions extends ConnectorDriverOptions {
  clientId: string
  clientSecret: string
  notionVersion?: string
  now?: () => number
}

function getNotionCapabilities(): ConnectorCapabilities {
  return { ...CONNECTOR_CAPABILITIES.notion }
}

function requireNotionCredentials(options: NotionDriverOptions): { clientId: string; clientSecret: string } {
  if (!options || !options.clientId || !options.clientSecret) {
    throw new ConnectorError('connector.invalid_request', 'Notion clientId and clientSecret are required', {
      providerId: 'notion'
    })
  }
  return { clientId: options.clientId, clientSecret: options.clientSecret }
}

export function createNotionDriver(options: NotionDriverOptions): ConnectorDriver {
  const { clientId, clientSecret } = requireNotionCredentials(options)
  const notionVersion = options.notionVersion ?? NOTION_DEFAULT_VERSION
  if (!/^\d{4}-\d{2}-\d{2}$/.test(notionVersion)) {
    throw new ConnectorError('connector.invalid_request', 'Notion-Version must use YYYY-MM-DD format', {
      providerId: 'notion'
    })
  }
  const client = createConnectorHttpClient({
    allowedHosts: NOTION_ALLOWED_HOSTS,
    providerId: 'notion',
    fetch: options.fetch,
    now: options.now
  })
  const headersFor = (accessToken: string): Record<string, string> => ({
    authorization: `Bearer ${accessToken}`,
    'notion-version': notionVersion
  })

  return {
    id: 'notion',
    authKinds: NOTION_AUTH_KINDS,
    allowedHosts: NOTION_ALLOWED_HOSTS,
    getCapabilities: getNotionCapabilities,
    async buildAuthorizeUrl(input: ConnectorAuthorizeInput): Promise<string> {
      const codeChallenge = await resolveOAuthCodeChallenge(input, { providerId: 'notion' })
      return buildOAuthAuthorizeUrl({
        providerId: 'notion',
        authorizeUrl: NOTION_AUTHORIZE_URL,
        allowedHosts: NOTION_ALLOWED_HOSTS,
        clientId,
        redirectUri: input.redirectUri,
        state: input.state,
        codeChallenge,
        extraParams: { owner: 'user' }
      })
    },
    async exchangeCode(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens> {
      const result = await requestOAuthToken({
        providerId: 'notion',
        allowedHosts: NOTION_ALLOWED_HOSTS,
        url: NOTION_TOKEN_URL,
        method: 'POST',
        clientAuth: 'basic',
        clientId,
        clientSecret,
        body: {
          grant_type: 'authorization_code',
          code: input.code,
          redirect_uri: input.redirectUri
        },
        headers: { 'notion-version': notionVersion },
        fetch: options.fetch,
        now: options.now
      })
      return result.tokens
    },
    async refreshTokens(): Promise<ConnectorTokens> {
      throw new ConnectorError('connector.unsupported', 'Notion OAuth tokens do not support refresh', {
        providerId: 'notion'
      })
    },
    async revoke(connection: ConnectorConnection): Promise<void> {
      await revokeOAuthToken({
        providerId: 'notion',
        allowedHosts: NOTION_ALLOWED_HOSTS,
        url: NOTION_REVOKE_URL,
        method: 'POST',
        clientAuth: 'basic',
        clientId,
        clientSecret,
        headers: { 'notion-version': notionVersion },
        body: { token: connection.tokens.accessToken },
        fetch: options.fetch
      })
    },
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const response = await client.request<Record<string, unknown>>({
        url: joinConnectorPath(NOTION_API_BASE, '/v1/users/me', 'notion'),
        headers: headersFor(accessToken)
      })
      const data = response.data
      if (!data || (typeof data.id !== 'string' && typeof data.id !== 'number')) {
        throw new ConnectorError('connector.invalid_response', 'Notion profile response is missing id', {
          providerId: 'notion'
        })
      }
      const bot = data.bot && typeof data.bot === 'object' ? (data.bot as Record<string, unknown>) : undefined
      return {
        id: String(data.id),
        ...(typeof data.name === 'string' && data.name ? { name: data.name } : {}),
        ...(bot && typeof bot.workspace_name === 'string' ? { username: bot.workspace_name } : {})
      }
    },
    async verifyWebhook(input: ConnectorWebhookInput): Promise<boolean> {
      return verifyHmacSha256Signature({
        rawBody: input.rawBody,
        secret: input.secret,
        signature: getHeader(input.headers ?? {}, 'X-Notion-Signature'),
        prefix: 'sha256=',
        encoding: 'hex'
      })
    },
    async request<T = unknown>(input: ConnectorRequestInput): Promise<T> {
      const response = await client.request<T>({
        url: joinConnectorPath(NOTION_API_BASE, input.path, 'notion'),
        method: input.method ?? 'GET',
        headers: headersFor(input.connection.tokens.accessToken),
        query: input.query,
        body: input.body
      })
      return response.data
    }
  }
}

export function parseNotionVerificationHandshake(rawBody: string | Uint8Array): string | undefined {
  try {
    const parsed = JSON.parse(rawBodyText(rawBody)) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined
    const token = (parsed as Record<string, unknown>).verification_token
    return typeof token === 'string' && token ? token : undefined
  } catch {
    return undefined
  }
}

