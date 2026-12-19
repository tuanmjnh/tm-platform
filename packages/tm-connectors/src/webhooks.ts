import {
  bytesToHex,
  constantTimeEqual,
  constantTimeEqualText,
  hmacSha256,
  utf8Bytes
} from './crypto.js'

export interface ConnectorHeaders {
  [name: string]: string | undefined
}

export function getHeader(headers: ConnectorHeaders, name: string): string | undefined {
  const target = name.toLowerCase()
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) return headers[key]
  }
  return undefined
}

export function rawBodyBytes(rawBody: string | Uint8Array): Uint8Array {
  return typeof rawBody === 'string' ? utf8Bytes(rawBody) : rawBody
}

export function rawBodyText(rawBody: string | Uint8Array): string {
  return typeof rawBody === 'string' ? rawBody : new TextDecoder().decode(rawBody)
}

export { constantTimeEqualText }

export interface VerifyHmacSha256SignatureInput {
  rawBody: string | Uint8Array
  secret: string
  signature: string | null | undefined
  prefix?: string
  encoding?: 'hex' | 'base64'
}

export async function verifyHmacSha256Signature(input: VerifyHmacSha256SignatureInput): Promise<boolean> {
  const prefix = input.prefix ?? 'sha256='
  const encoding = input.encoding ?? 'hex'
  if (!input.secret || typeof input.signature !== 'string') return false
  const signature = input.signature.trim()
  if (!signature.startsWith(prefix)) return false
  const providedText = signature.slice(prefix.length)
  if (!providedText) return false

  let providedBytes: Uint8Array
  if (encoding === 'hex') {
    if (!/^[0-9a-fA-F]{64}$/.test(providedText)) return false
    providedBytes = Uint8Array.from(
      { length: 32 },
      (_, index) => Number.parseInt(providedText.slice(index * 2, index * 2 + 2), 16)
    )
  } else {
    try {
      providedBytes = decodeBase64Strict(providedText)
    } catch {
      return false
    }
    if (providedBytes.length !== 32) return false
  }

  const expected = await hmacSha256(utf8Bytes(input.secret), rawBodyBytes(input.rawBody))
  return constantTimeEqual(expected, providedBytes)
}

function decodeBase64Strict(value: string): Uint8Array {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error('Invalid base64')
  const binary = atob(value)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i)
  return out
}

export function isTimestampWithinWindow(timestampMs: number, nowMs: number, toleranceMs: number): boolean {
  if (!Number.isFinite(timestampMs) || !Number.isFinite(nowMs) || toleranceMs < 0) return false
  return Math.abs(nowMs - timestampMs) <= toleranceMs
}

export interface WebhookDeliveryDeduplicator {
  accept(deliveryId: string): boolean
  has(deliveryId: string): boolean
  size(): number
  clear(): void
}

export interface DeliveryDeduplicatorOptions {
  ttlMs?: number
  maxEntries?: number
  now?: () => number
}

export function createDeliveryDeduplicator(options: DeliveryDeduplicatorOptions = {}): WebhookDeliveryDeduplicator {
  const ttlMs = options.ttlMs ?? 24 * 60 * 60 * 1000
  const maxEntries = options.maxEntries ?? 1000
  const now = options.now ?? Date.now
  const seen = new Map<string, number>()

  const prune = (currentMs: number): void => {
    for (const [id, expiresAt] of seen) {
      if (expiresAt <= currentMs) seen.delete(id)
    }
  }

  return {
    accept(deliveryId: string): boolean {
      if (!deliveryId) return false
      const currentMs = now()
      prune(currentMs)
      const existing = seen.get(deliveryId)
      if (existing !== undefined && existing > currentMs) return false
      if (seen.size >= maxEntries) {
        const oldest = seen.keys().next().value
        if (oldest !== undefined) seen.delete(oldest)
      }
      seen.set(deliveryId, currentMs + ttlMs)
      return true
    },
    has(deliveryId: string): boolean {
      if (!deliveryId) return false
      const expiresAt = seen.get(deliveryId)
      return expiresAt !== undefined && expiresAt > now()
    },
    size(): number {
      prune(now())
      return seen.size
    },
    clear(): void {
      seen.clear()
    }
  }
}

export { bytesToHex }
