import { CONNECTOR_CAPABILITIES } from './capabilities.js'
import {
  bytesToHex,
  constantTimeEqualText,
  hmacSha256,
  sha256,
  utf8Bytes
} from './crypto.js'
import { ConnectorError } from './errors.js'
import { createConnectorHttpClient } from './http.js'
import type {
  ConnectorCapabilities,
  ConnectorConnection,
  ConnectorDriver,
  ConnectorDriverOptions,
  ConnectorProfile,
  ConnectorRequestInput,
  ConnectorWebhookInput
} from './types.js'
import { getHeader, rawBodyText } from './webhooks.js'

const TELEGRAM_ALLOWED_HOSTS = ['api.telegram.org'] as const
const TELEGRAM_API_BASE = 'https://api.telegram.org'
const TELEGRAM_AUTH_KINDS = ['static_token'] as const

function getTelegramCapabilities(): ConnectorCapabilities {
  return { ...CONNECTOR_CAPABILITIES.telegram }
}

function assertBotToken(token: string): string {
  if (typeof token !== 'string' || !/^[A-Za-z0-9:_-]+$/.test(token)) {
    throw new ConnectorError('connector.token_missing', 'Telegram bot token is missing or malformed', {
      providerId: 'telegram'
    })
  }
  return token
}

function normalizeTelegramMethod(path: string): string {
  const method = path.startsWith('/') ? path.slice(1) : path
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(method)) {
    throw new ConnectorError('connector.invalid_request', 'Telegram Bot API method name is invalid', {
      providerId: 'telegram'
    })
  }
  return method
}

export function createTelegramDriver(options: ConnectorDriverOptions = {}): ConnectorDriver {
  const client = createConnectorHttpClient({
    allowedHosts: TELEGRAM_ALLOWED_HOSTS,
    providerId: 'telegram',
    fetch: options.fetch
  })

  async function callBotApi<T>(
    accessToken: string,
    method: string,
    input: { query?: ConnectorRequestInput['query']; body?: unknown } = {}
  ): Promise<T> {
    const token = assertBotToken(accessToken)
    const normalizedMethod = normalizeTelegramMethod(method)
    const response = await client.request<unknown>({
      url: `${TELEGRAM_API_BASE}/bot${token}/${normalizedMethod}`,
      method: 'POST',
      query: input.query,
      body: input.body ?? {}
    })
    const payload = response.data
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new ConnectorError('connector.invalid_response', 'Telegram Bot API returned a non-object response', {
        providerId: 'telegram',
        status: response.status
      })
    }
    const data = payload as Record<string, unknown>
    if (data.ok !== true) {
      const description = typeof data.description === 'string' ? data.description.slice(0, 200) : 'Telegram Bot API request failed'
      throw new ConnectorError('connector.provider_error', description, {
        providerId: 'telegram',
        status: response.status
      })
    }
    return data.result as T
  }

  return {
    id: 'telegram',
    authKinds: TELEGRAM_AUTH_KINDS,
    allowedHosts: TELEGRAM_ALLOWED_HOSTS,
    getCapabilities: getTelegramCapabilities,
    async getProfile(accessToken: string): Promise<ConnectorProfile> {
      const result = await callBotApi<Record<string, unknown>>(accessToken, 'getMe')
      if (typeof result?.id !== 'number' && typeof result?.id !== 'string') {
        throw new ConnectorError('connector.invalid_response', 'Telegram getMe response is missing id', {
          providerId: 'telegram'
        })
      }
      const firstName = typeof result.first_name === 'string' ? result.first_name : undefined
      const lastName = typeof result.last_name === 'string' ? result.last_name : undefined
      const name = [firstName, lastName].filter(Boolean).join(' ') || undefined
      return {
        id: String(result.id),
        ...(name ? { name } : {}),
        ...(typeof result.username === 'string' ? { username: result.username } : {})
      }
    },
    async verifyWebhook(input: ConnectorWebhookInput): Promise<boolean> {
      if (!input.secret) return false
      const header = getHeader(input.headers ?? {}, 'X-Telegram-Bot-Api-Secret-Token')
      if (typeof header !== 'string' || !header) return false
      return constantTimeEqualText(header, input.secret)
    },
    async request<T = unknown>(input: ConnectorRequestInput): Promise<T> {
      return callBotApi<T>(input.connection.tokens.accessToken, input.path, {
        query: input.query,
        body: input.body
      })
    }
  }
}

export interface TelegramLoginWidgetInput {
  data: Record<string, string | number | undefined>
  botToken: string
  nowMs?: number
  maxAgeSeconds?: number
}

export async function verifyTelegramLoginWidget(input: TelegramLoginWidgetInput): Promise<boolean> {
  if (!input || !input.data || typeof input.data !== 'object' || !input.botToken) return false
  const hashValue = input.data.hash
  if (typeof hashValue !== 'string' || !/^[0-9a-fA-F]{64}$/.test(hashValue)) return false

  const authDateRaw = input.data.auth_date
  const authDate = typeof authDateRaw === 'number' ? authDateRaw : Number(authDateRaw)
  if (!Number.isFinite(authDate) || authDate <= 0) return false
  const nowMs = input.nowMs ?? Date.now()
  const maxAgeSeconds = input.maxAgeSeconds ?? 24 * 60 * 60
  const authDateMs = authDate * 1000
  if (authDateMs < nowMs - maxAgeSeconds * 1000) return false
  if (authDateMs > nowMs + 5 * 60 * 1000) return false

  const lines: string[] = []
  for (const key of Object.keys(input.data).sort()) {
    if (key === 'hash') continue
    const value = input.data[key]
    if (value === undefined) continue
    lines.push(`${key}=${String(value)}`)
  }
  const secretKey = await sha256(utf8Bytes(input.botToken))
  const expected = bytesToHex(await hmacSha256(secretKey, utf8Bytes(lines.join('\n'))))
  return constantTimeEqualText(expected, hashValue.toLowerCase())
}
