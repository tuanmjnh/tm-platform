// Pure RFC 6238 TOTP / RFC 4648 base32 / recovery-code helpers (WebCrypto, zero deps).
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const DEFAULT_PERIOD_SECONDS = 30
const DEFAULT_DIGITS = 6
const RECOVERY_GROUP = 5

function randomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length)
  globalThis.crypto.getRandomValues(out)
  return out
}

export function encodeBase32(bytes: Uint8Array): string {
  let bits = 0
  let value = 0
  let out = ''
  for (const byte of bytes) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      out += BASE32_ALPHABET.charAt((value >>> (bits - 5)) & 31)
      bits -= 5
    }
  }
  if (bits > 0) out += BASE32_ALPHABET.charAt((value << (5 - bits)) & 31)
  return out
}

export function decodeBase32(input: string): Uint8Array {
  const normalized = String(input || '').toUpperCase().replace(/[\s=-]/g, '')
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char)
    if (index === -1) throw new Error(`Invalid base32 character "${char}"`)
    value = (value << 5) | index
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Uint8Array.from(out)
}

export function generateTotpSecret(bytes = 20): string {
  if (!Number.isInteger(bytes) || bytes < 10) throw new RangeError('TOTP secret must be at least 10 bytes')
  return encodeBase32(randomBytes(bytes))
}

export interface OtpAuthUriOptions {
  secret: string
  accountName: string
  issuer?: string
  digits?: number
  periodSeconds?: number
}

export function buildOtpAuthUri(options: OtpAuthUriOptions): string {
  const issuer = options.issuer?.trim()
  const label = issuer ? `${issuer}:${options.accountName}` : options.accountName
  const params = new URLSearchParams({
    secret: options.secret,
    algorithm: 'SHA1',
    digits: String(options.digits ?? DEFAULT_DIGITS),
    period: String(options.periodSeconds ?? DEFAULT_PERIOD_SECONDS)
  })
  if (issuer) params.set('issuer', issuer)
  return `otpauth://totp/${encodeURIComponent(label)}?${params.toString()}`
}

export interface TotpComputeOptions {
  nowMs?: number
  counter?: number
  periodSeconds?: number
  digits?: number
}

async function hmacSha1(key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'raw',
    key as BufferSource,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  )
  const sig = await globalThis.crypto.subtle.sign('HMAC', cryptoKey, message as BufferSource)
  return new Uint8Array(sig)
}

function counterToBytes(counter: number): Uint8Array {
  const out = new Uint8Array(8)
  let value = counter
  for (let i = 7; i >= 0; i--) {
    out[i] = value & 255
    value = Math.floor(value / 256)
  }
  return out
}

async function hotp(secretBytes: Uint8Array, counter: number, digits: number): Promise<string> {
  const digest = await hmacSha1(secretBytes, counterToBytes(counter))
  const offset = digest[digest.length - 1]! & 15
  const binary =
    ((digest[offset]! & 0x7f) << 24) |
    (digest[offset + 1]! << 16) |
    (digest[offset + 2]! << 8) |
    digest[offset + 3]!
  return String(binary % 10 ** digits).padStart(digits, '0')
}

export async function computeTotpCode(secret: string, options: TotpComputeOptions = {}): Promise<string> {
  const period = options.periodSeconds ?? DEFAULT_PERIOD_SECONDS
  const counter = options.counter ?? Math.floor((options.nowMs ?? Date.now()) / 1000 / period)
  return hotp(decodeBase32(secret), counter, options.digits ?? DEFAULT_DIGITS)
}

export interface TotpVerifyInput {
  secret: string
  code: string
  nowMs?: number
  windowSteps?: number
  periodSeconds?: number
  digits?: number
  /** Highest counter already consumed for this secret; rejects same/older codes. */
  lastUsedStep?: number | null
}

export interface TotpVerifyResult {
  valid: boolean
  reason?: 'malformed' | 'mismatch' | 'replayed'
  step?: number
  delta?: number
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function verifyTotpCode(input: TotpVerifyInput): Promise<TotpVerifyResult> {
  const digits = input.digits ?? DEFAULT_DIGITS
  const period = input.periodSeconds ?? DEFAULT_PERIOD_SECONDS
  const windowSteps = Math.max(0, input.windowSteps ?? 1)
  const code = String(input.code || '').replace(/\s+/g, '')
  if (!new RegExp(`^\\d{${digits}}$`).test(code)) return { valid: false, reason: 'malformed' }

  const secretBytes = decodeBase32(input.secret)
  const currentStep = Math.floor((input.nowMs ?? Date.now()) / 1000 / period)
  let matched: { step: number; delta: number } | null = null
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const step = currentStep + delta
    if (step < 0) continue
    const expected = await hotp(secretBytes, step, digits)
    // Evaluate every window candidate so timing does not reveal which step matched.
    if (constantTimeEqual(code, expected) && !matched) matched = { step, delta }
  }
  if (!matched) return { valid: false, reason: 'mismatch' }
  if (typeof input.lastUsedStep === 'number' && matched.step <= input.lastUsedStep) {
    return { valid: false, reason: 'replayed', step: matched.step, delta: matched.delta }
  }
  return { valid: true, step: matched.step, delta: matched.delta }
}

/** Backup codes: `XXXXX-XXXXX`, shown once; alphabet is 32 chars so modulo 256 is unbiased. */
export function generateRecoveryCodes(count = 10): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    const raw = randomBytes(RECOVERY_GROUP * 2)
    let text = ''
    for (const byte of raw) text += RECOVERY_ALPHABET.charAt(byte & 31)
    codes.push(`${text.slice(0, RECOVERY_GROUP)}-${text.slice(RECOVERY_GROUP)}`)
  }
  return codes
}

function normalizeRecoveryCode(code: string): string {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export async function hashRecoveryCode(code: string): Promise<string> {
  const normalized = normalizeRecoveryCode(code)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized))
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
}

export interface ConsumeRecoveryCodeResult {
  matched: boolean
  /** Stored hashes that remain; the consumed hash is removed. */
  remaining: string[]
}

export async function consumeRecoveryCode(code: string, hashes: readonly string[]): Promise<ConsumeRecoveryCodeResult> {
  const candidate = await hashRecoveryCode(code)
  if (!normalizeRecoveryCode(code)) return { matched: false, remaining: [...hashes] }
  let matchedIndex = -1
  // Constant-time scan of every stored hash.
  for (let i = 0; i < hashes.length; i++) {
    const hit = constantTimeEqual(candidate, String(hashes[i] || ''))
    if (hit && matchedIndex === -1) matchedIndex = i
  }
  if (matchedIndex === -1) return { matched: false, remaining: [...hashes] }
  return { matched: true, remaining: hashes.filter((_, i) => i !== matchedIndex) }
}
