import { AIClientError, isLocalEndpoint } from './errors'
import type { AIEndpointTrustClass } from './management/types'

export interface RemoteEndpointValidationOptions {
  trustClass?: AIEndpointTrustClass
  allowPrivate?: boolean
}

function isPrivateIpOrLoopback(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.local')) return true
  if (h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) return true
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!ipv4) return false
  const [a, b] = [Number(ipv4[1]), Number(ipv4[2])]
  if (a === 10 || a === 127 || a === 0) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  return false
}

/**
 * Validates a remote AI endpoint against SSRF risks.
 * Blocks loopback/private/metadata targets when `trustClass` is `'public'` or `'managed'`
 * unless `allowPrivate: true` is explicitly configured by trusted server config.
 */
export function assertSafeRemoteAiEndpoint(
  baseUrl: string,
  options: RemoteEndpointValidationOptions = {}
): URL {
  let parsed: URL
  try {
    parsed = new URL(baseUrl)
  } catch {
    throw new AIClientError('ai.no-base-url', 'Invalid AI endpoint base URL')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AIClientError('ai.bad-shape', `Unsupported AI endpoint protocol "${parsed.protocol}"`)
  }
  const allowPrivate = options.allowPrivate === true
    || options.trustClass === 'local'
    || options.trustClass === 'private'

  if (!allowPrivate && (isPrivateIpOrLoopback(parsed.hostname) || isLocalEndpoint(baseUrl))) {
    throw new AIClientError(
      'ai.local-mode-blocked',
      `Blocked private or loopback AI endpoint "${parsed.hostname}" for public/managed trustClass`
    )
  }
  return parsed
}

export interface RemoteEndpointHeaderOptions {
  apiKey?: string
  gatewayToken?: string
  accessClientId?: string
  accessClientSecret?: string
  extraHeaders?: Record<string, string>
}

/** Builds server-only auth/tunnel headers (e.g. Bearer + Cloudflare Access Service Token). */
export function buildRemoteEndpointHeaders(options: RemoteEndpointHeaderOptions): Record<string, string> {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(options.extraHeaders ?? {})
  }
  if (options.apiKey) headers.authorization = `Bearer ${options.apiKey}`
  if (options.gatewayToken) headers['x-gateway-token'] = options.gatewayToken
  if (options.accessClientId) headers['CF-Access-Client-Id'] = options.accessClientId
  if (options.accessClientSecret) headers['CF-Access-Client-Secret'] = options.accessClientSecret
  return headers
}
