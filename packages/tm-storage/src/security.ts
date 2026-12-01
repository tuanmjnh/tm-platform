import { StorageError } from './errors.js'

const CONTROL_CHARS = /[\x00-\x1f\x7f]/

/**
 * Validates and normalizes an object storage key, rejecting path traversal,
 * encoded dot-segments, backslashes, leading slashes, and control characters.
 * When `prefix` is supplied, enforces tenant/app prefix isolation.
 */
export function assertSafeObjectKey(key: string, options: { prefix?: string } = {}): string {
  const raw = String(key ?? '')
  if (!raw || raw.trim() !== raw) {
    throw new StorageError('storage.invalid_key', 'Object key must be a non-empty trimmed string')
  }
  if (CONTROL_CHARS.test(raw)) {
    throw new StorageError('storage.invalid_key', 'Object key contains control characters')
  }
  if (raw.includes('\\') || raw.startsWith('/')) {
    throw new StorageError('storage.invalid_key', 'Object key must be relative and use forward slashes')
  }
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    throw new StorageError('storage.invalid_key', 'Object key contains malformed percent-encoding')
  }
  const segments = decoded.split('/')
  if (segments.some(s => s === '' || s === '.' || s === '..')) {
    throw new StorageError('storage.invalid_key', 'Object key contains invalid or traversal segments')
  }

  const normalized = raw
  if (options.prefix) {
    const cleanPrefix = options.prefix.replace(/^\/+|\/+$/g, '')
    if (cleanPrefix && !normalized.startsWith(`${cleanPrefix}/`) && normalized !== cleanPrefix) {
      throw new StorageError('storage.forbidden', `Object key must stay within prefix "${cleanPrefix}/"`)
    }
  }
  return normalized
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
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
 * Validates custom storage endpoint URLs against SSRF targets (loopback,
 * private RFC1918 ranges, cloud metadata 169.254.169.254) unless explicitly
 * permitted by trusted server configuration (`allowPrivate: true`).
 */
export function assertSafeEndpointUrl(
  rawUrl: string,
  options: { allowPrivate?: boolean } = {}
): URL {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new StorageError('storage.invalid_config', 'Invalid storage endpoint URL')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new StorageError('storage.invalid_config', `Unsupported endpoint protocol "${parsed.protocol}"`)
  }
  if (!options.allowPrivate && isPrivateOrLoopbackHost(parsed.hostname)) {
    throw new StorageError(
      'storage.ssrf_blocked',
      `Blocked private or loopback storage endpoint "${parsed.hostname}"`
    )
  }
  return parsed
}

export function toUint8Array(body: Uint8Array | ArrayBuffer | string): Uint8Array {
  if (body instanceof Uint8Array) return body
  if (body instanceof ArrayBuffer) return new Uint8Array(body)
  return new TextEncoder().encode(body)
}
