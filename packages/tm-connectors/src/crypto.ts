// Pure WebCrypto helpers shared by OAuth, webhooks, and platform drivers.
const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const PEM_BLOCK_RE = /-----BEGIN ([A-Z ]+)-----([\s\S]+?)-----END \1-----/

export function utf8Bytes(value: string): Uint8Array {
  return new TextEncoder().encode(value)
}

export function bytesToBase64(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!
    const has1 = i + 1 < bytes.length
    const has2 = i + 2 < bytes.length
    const b1 = has1 ? bytes[i + 1]! : 0
    const b2 = has2 ? bytes[i + 2]! : 0
    out += BASE64_ALPHABET[b0 >> 2]
    out += BASE64_ALPHABET[((b0 & 3) << 4) | (b1 >> 4)]
    out += has1 ? BASE64_ALPHABET[((b1 & 15) << 2) | (b2 >> 6)] : '='
    out += has2 ? BASE64_ALPHABET[b2 & 63] : '='
  }
  return out
}

export function base64ToBytes(value: string): Uint8Array {
  const clean = value.replace(/\s+/g, '')
  if (clean.length === 0) return new Uint8Array(0)
  if (clean.length % 4 === 1) throw new Error('Invalid base64 input')
  const out: number[] = []
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = clean[i]!
    const c1 = clean[i + 1] ?? '='
    const c2 = clean[i + 2] ?? '='
    const c3 = clean[i + 3] ?? '='
    const v0 = BASE64_ALPHABET.indexOf(c0)
    const v1 = BASE64_ALPHABET.indexOf(c1 === '=' ? 'A' : c1)
    const v2 = c2 === '=' ? 0 : BASE64_ALPHABET.indexOf(c2)
    const v3 = c3 === '=' ? 0 : BASE64_ALPHABET.indexOf(c3)
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) throw new Error('Invalid base64 character')
    out.push((v0 << 2) | (v1 >> 4))
    if (c2 !== '=') out.push(((v1 & 15) << 4) | (v2 >> 2))
    if (c3 !== '=') out.push(((v2 & 3) << 6) | v3)
  }
  return Uint8Array.from(out)
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

export function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
  return base64ToBytes(normalized + pad)
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = ''
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0')
  return out
}

export function hexToBytes(value: string): Uint8Array {
  const clean = value.trim()
  if (clean.length === 0 || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error('Invalid hex input')
  }
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!
  return diff === 0
}

export function constantTimeEqualText(a: string, b: string): boolean {
  return constantTimeEqual(utf8Bytes(a), utf8Bytes(b))
}

export function randomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length)
  globalThis.crypto.getRandomValues(out)
  return out
}

export function randomBase64Url(byteLength = 32): string {
  return bytesToBase64Url(randomBytes(byteLength))
}

export async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes as BufferSource)
  return new Uint8Array(digest)
}

export async function hmacSha256(key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'raw',
    key as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signature = await globalThis.crypto.subtle.sign('HMAC', cryptoKey, message as BufferSource)
  return new Uint8Array(signature)
}

function pemBase64ToBytes(pem: string): { label: string; bytes: Uint8Array } {
  const match = PEM_BLOCK_RE.exec(pem.trim())
  if (!match) throw new Error('Invalid PEM private key')
  return { label: match[1]!, bytes: base64ToBytes(match[2]!) }
}

function derLength(length: number): Uint8Array {
  if (length < 128) return Uint8Array.of(length)
  const parts: number[] = []
  let remaining = length
  while (remaining > 0) {
    parts.unshift(remaining & 0xff)
    remaining >>= 8
  }
  return Uint8Array.of(0x80 | parts.length, ...parts)
}

function derElement(tag: number, content: Uint8Array): Uint8Array {
  return Uint8Array.of(tag, ...derLength(content.length), ...content)
}

function pkcs1ToPkcs8(pkcs1: Uint8Array): Uint8Array {
  const version = Uint8Array.of(0x02, 0x01, 0x00)
  const rsaAlgorithm = Uint8Array.of(
    0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01,
    0x05, 0x00
  )
  const algorithm = derElement(0x30, rsaAlgorithm)
  const privateKey = derElement(0x04, pkcs1)
  return derElement(0x30, Uint8Array.of(...version, ...algorithm, ...privateKey))
}

export function privateKeyPemToPkcs8(pem: string): Uint8Array {
  const { label, bytes } = pemBase64ToBytes(pem)
  if (label === 'PRIVATE KEY') return bytes
  if (label === 'RSA PRIVATE KEY') return pkcs1ToPkcs8(bytes)
  throw new Error(`Unsupported private key PEM label "${label}"`)
}

export async function verifyRs256Jwk(
  jwk: JsonWebKey,
  signingInput: string,
  signature: Uint8Array
): Promise<boolean> {
  const key = await globalThis.crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  )
  return globalThis.crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    signature as BufferSource,
    utf8Bytes(signingInput) as BufferSource
  )
}

export async function signRs256(privateKeyPem: string, signingInput: string): Promise<string> {
  const pkcs8 = privateKeyPemToPkcs8(privateKeyPem)
  const key = await globalThis.crypto.subtle.importKey(
    'pkcs8',
    pkcs8 as BufferSource,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signature = await globalThis.crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    utf8Bytes(signingInput) as BufferSource
  )
  return bytesToBase64Url(new Uint8Array(signature))
}
