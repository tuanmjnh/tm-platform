import { CONNECTOR_CAPABILITIES } from './capabilities.js'
import { bytesToHex, constantTimeEqualText, sha256, utf8Bytes } from './crypto.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient, joinConnectorPath, type ConnectorFetch } from './http.js'
import { buildOAuthAuthorizeUrl, requestOAuthToken, resolveOAuthCodeChallenge } from './oauth.js'
import type {
  ConnectorAuthorizeInput,
  ConnectorCapabilities,
  ConnectorDriver,
  ConnectorDriverOptions,
  ConnectorExchangeCodeInput,
  ConnectorProfile,
  ConnectorRequestInput,
  ConnectorTokens,
  ConnectorWebhookInput
} from './types.js'
import { getHeader, isTimestampWithinWindow, rawBodyText } from './webhooks.js'

const ZALO_ALLOWED_HOSTS = ['oauth.zaloapp.com', 'openapi.zalo.me'] as const
const ZALO_AUTHORIZE_URL = 'https://oauth.zaloapp.com/v4/permission'
const ZALO_TOKEN_URL = 'https://oauth.zaloapp.com/v4/access_token'
const ZALO_API_BASE = 'https://openapi.zalo.me'
const ZALO_AUTH_KINDS = ['oauth2_pkce'] as const
const ZALO_WEBHOOK_TOLERANCE_MS = 5 * 60 * 1000

export interface ZaloDriverOptions extends ConnectorDriverOptions {
  appId: string
  appSecret: string
  now?: () => number
  webhookToleranceMs?: number
}

function getZaloCapabilities(): ConnectorCapabilities {
  return { ...CONNECTOR_CAPABILITIES.zalo }
}

function assertZaloEnvelope(data: unknown, status: number): void {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return
  const record = data as Record<string, unknown>
  const error = record.error
  const hasError =
    (typeof error === 'number' && error !== 0) ||
    (typeof error === 'string' && error !== '' && error !== '0')
  if (!hasError) return
  const message = typeof record.message === 'string' && record.message ? record.message.slice(0, 200) : `Zalo API error ${String(error)}`
  throw new ConnectorError('connector.provider_error', message, { providerId: 'zalo', status })
}

export function createZaloDriver(options: ZaloDriverOptions): ConnectorDriver {
  if (!options || !options.appId || !options.appSecret) {
    throw new ConnectorError('connector.invalid_request', 'Zalo appId and appSecret are required', {
      providerId: 'zalo'
    })
  }
  const appId = options.appId
  const appSecret = options.appSecret
  const now = options.now ?? Date.now
  const webhookToleranceMs = options.webhookToleranceMs ?? ZALO_WEBHOOK_TOLERANCE_MS
  const client = createConnectorHttpClient({
    allowedHosts: ZALO_ALLOWED_HOSTS,
    providerId: 'zalo',
    fetch: options.fetch,
    now: options.now
  })

  return {
    id: 'zalo',
    authKinds: ZALO_AUTH_KINDS,
    allowedHosts: ZALO_ALLOWED_HOSTS,
    getCapabilities: getZaloCapabilities,
    async buildAuthorizeUrl(input: ConnectorAuthorizeInput): Promise<string> {
      const codeChallenge = await resolveOAuthCodeChallenge(input, { required: true, providerId: 'zalo' })
      return buildOAuthAuthorizeUrl({
        providerId: 'zalo',
        authorizeUrl: ZALO_AUTHORIZE_URL,
        allowedHosts: ZALO_ALLOWED_HOSTS,
        clientId: appId,
        clientIdParam: 'app_id',
        includeResponseType: false,
        redirectUri: input.redirectUri,
        state: input.state,
        codeChallenge
      })
    },
    async exchangeCode(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens> {
      if (!input.codeVerifier) {
        throw new ConnectorError('connector.invalid_request', 'Zalo token exchange requires the PKCE code_verifier', {
          providerId: 'zalo'
        })
      }
      const result = await requestOAuthToken({
        providerId: 'zalo',
        allowedHosts: ZALO_ALLOWED_HOSTS,
        url: ZALO_TOKEN_URL,
        method: 'POST',
        form: {
          app_id: appId,
          code: input.code,
          grant_type: 'authorization_code',
          code_verifier: input.codeVerifier
        },
        headers: { secret_key: appSecret },
        fetch: options.fetch,
        now: options.now
      })
      return result.tokens
    },
    async refreshTokens(current: ConnectorTokens): Promise<ConnectorTokens> {
      if (!current.refreshToken) {
        throw new ConnectorError('connector.refresh_failed', 'Zalo refresh token is missing', {
          providerId: 'zalo'
        })
      }
      try {
        const result = await requestOAuthToken({
          providerId: 'zalo',
          allowedHosts: ZALO_ALLOWED_HOSTS,
          url: ZALO_TOKEN_URL,
          method: 'POST',
          form: {
            app_id: appId,
            refresh_token: current.refreshToken,
            grant_type: 'refresh_token'
          },
          headers: { secret_key: appSecret },
          fetch: options.fetch,
          now: options.now
        })
        if (!result.tokens.refreshToken) result.tokens.refreshToken = current.refreshToken
        return result.tokens
      } catch (err) {
        if (err instanceof ConnectorError && err.code === 'connector.network') throw err
        throw new ConnectorError('connector.refresh_failed', 'Zalo token refresh failed', {
          providerId: 'zalo',
          cause: err
        })
      }
    },
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const response = await client.request<unknown>({
        url: joinConnectorPath(ZALO_API_BASE, '/v2.0/oa/getoa', 'zalo'),
        headers: { access_token: accessToken }
      })
      assertZaloEnvelope(response.data, response.status)
      const record = response.data && typeof response.data === 'object' ? (response.data as Record<string, unknown>) : undefined
      const data = record?.data && typeof record.data === 'object' && !Array.isArray(record.data)
        ? (record.data as Record<string, unknown>)
        : undefined
      const oaId = data?.oa_id
      if ((typeof oaId !== 'string' && typeof oaId !== 'number') || oaId === '') {
        throw new ConnectorError('connector.invalid_response', 'Zalo getoa response is missing oa_id', {
          providerId: 'zalo'
        })
      }
      return {
        id: String(oaId),
        ...(typeof data?.name === 'string' && data.name ? { name: data.name } : {})
      }
    },
    async verifyWebhook(input: ConnectorWebhookInput): Promise<boolean> {
      if (!input.secret) return false
      const signatureHeader = getHeader(input.headers ?? {}, 'X-ZEvent-Signature')
      if (!signatureHeader) return false

      let event: Record<string, unknown>
      try {
        const parsed = JSON.parse(rawBodyText(input.rawBody)) as unknown
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false
        event = parsed as Record<string, unknown>
      } catch {
        return false
      }
      const eventAppId = event.app_id
      if ((typeof eventAppId !== 'string' && typeof eventAppId !== 'number') || String(eventAppId) !== appId) {
        return false
      }
      const timestampValue = event.timestamp
      if (typeof timestampValue !== 'string' && typeof timestampValue !== 'number') return false
      const timestampText = String(timestampValue)
      if (!/^\d+$/.test(timestampText)) return false
      const rawTimestamp = Number(timestampText)
      const timestampMs = rawTimestamp < 1_000_000_000_000 ? rawTimestamp * 1000 : rawTimestamp
      if (!isTimestampWithinWindow(timestampMs, now(), webhookToleranceMs)) return false

      let signature = signatureHeader.trim()
      if (/^mac=/i.test(signature)) signature = signature.slice(4)
      else if (/^sha256=/i.test(signature)) signature = signature.slice(7)
      if (!/^[0-9a-fA-F]{64}$/.test(signature)) return false

      const payload = `${appId}${rawBodyText(input.rawBody)}${timestampText}${input.secret}`
      const expected = bytesToHex(await sha256(utf8Bytes(payload)))
      return constantTimeEqualText(expected, signature.toLowerCase())
    },
    async request<T = unknown>(input: ConnectorRequestInput): Promise<T> {
      const response = await client.request<unknown>({
        url: joinConnectorPath(ZALO_API_BASE, input.path, 'zalo'),
        method: input.method ?? 'GET',
        headers: { access_token: input.connection.tokens.accessToken },
        query: input.query,
        body: input.body
      })
      assertZaloEnvelope(response.data, response.status)
      return response.data as T
    }
  }
}
