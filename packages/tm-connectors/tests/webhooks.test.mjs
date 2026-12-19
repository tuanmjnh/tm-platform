import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import {
  bytesToHex,
  constantTimeEqual,
  constantTimeEqualText,
  createDeliveryDeduplicator,
  getHeader,
  isTimestampWithinWindow,
  rawBodyBytes,
  rawBodyText,
  sha256,
  verifyHmacSha256Signature
} from '../dist/index.js'

// 1. HMAC-SHA256 verification (RFC 4231 test case 2)
const secret = 'Jefe'
const body = 'what do ya want for nothing?'
const expectedHex = '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843'
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: `sha256=${expectedHex}` }), true)
assert.equal(await verifyHmacSha256Signature({ rawBody: rawBodyBytes(body), secret, signature: `sha256=${expectedHex}` }), true)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: `sha256=${expectedHex.toUpperCase()}` }), true)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: `  sha256=${expectedHex}  ` }), true)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: `sha256=${expectedHex.slice(0, 63)}0` }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: `${body}!`, secret, signature: `sha256=${expectedHex}` }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret: 'wrong', signature: `sha256=${expectedHex}` }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: expectedHex }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: `sha1=${expectedHex}` }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: undefined }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret: '', signature: `sha256=${expectedHex}` }), false)
assert.equal(await verifyHmacSha256Signature({ rawBody: body, secret, signature: 'sha256=zzzz' }), false)
assert.equal(
  await verifyHmacSha256Signature({ rawBody: body, secret, signature: `mac=${expectedHex}`, prefix: 'mac=' }),
  true
)

const expectedBase64 = createHmac('sha256', secret).update(body).digest('base64')
assert.equal(
  await verifyHmacSha256Signature({
    rawBody: body,
    secret,
    signature: `sha256=${expectedBase64}`,
    encoding: 'base64'
  }),
  true
)
assert.equal(
  await verifyHmacSha256Signature({
    rawBody: body,
    secret,
    signature: 'sha256=not base64!',
    encoding: 'base64'
  }),
  false
)

// 2. Constant-time comparison and hash helpers
assert.equal(constantTimeEqualText('same', 'same'), true)
assert.equal(constantTimeEqualText('same', 'diff'), false)
assert.equal(constantTimeEqualText('short', 'longer'), false)
assert.equal(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3])), true)
assert.equal(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4])), false)
assert.equal(
  bytesToHex(await sha256(new TextEncoder().encode('abc'))),
  'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
)

// 3. Header lookup and raw-body helpers
assert.equal(getHeader({ 'X-Hub-Signature-256': 'sig', 'content-type': 'application/json' }, 'x-hub-signature-256'), 'sig')
assert.equal(getHeader({ 'x-test': undefined }, 'X-Test'), undefined)
assert.equal(getHeader({}, 'missing'), undefined)
assert.deepEqual([...rawBodyBytes('hé')], [...new TextEncoder().encode('hé')])
assert.equal(rawBodyText(rawBodyBytes('héllo')), 'héllo')
assert.equal(rawBodyText('plain'), 'plain')

// 4. Timestamp window
assert.equal(isTimestampWithinWindow(1000, 1000, 0), true)
assert.equal(isTimestampWithinWindow(1000, 1500, 500), true)
assert.equal(isTimestampWithinWindow(1000, 1501, 500), false)
assert.equal(isTimestampWithinWindow(1500, 1000, 500), true)
assert.equal(isTimestampWithinWindow(1501, 1000, 500), false)
assert.equal(isTimestampWithinWindow(Number.NaN, 1000, 500), false)
assert.equal(isTimestampWithinWindow(1000, 1000, -1), false)

// 5. Delivery deduplication with TTL, eviction, clear
let now = 1_700_000_000_000
const dedupe = createDeliveryDeduplicator({ ttlMs: 1000, maxEntries: 2, now: () => now })
assert.equal(dedupe.accept(''), false)
assert.equal(dedupe.accept('delivery-1'), true)
assert.equal(dedupe.accept('delivery-1'), false)
assert.equal(dedupe.has('delivery-1'), true)
assert.equal(dedupe.size(), 1)
now += 1000
assert.equal(dedupe.has('delivery-1'), false)
assert.equal(dedupe.size(), 0)
assert.equal(dedupe.accept('delivery-1'), true, 'expired delivery id may be accepted again')

assert.equal(dedupe.accept('delivery-2'), true)
assert.equal(dedupe.accept('delivery-3'), true)
assert.equal(dedupe.size(), 2)
assert.equal(dedupe.accept('delivery-4'), true)
assert.equal(dedupe.size(), 2, 'maxEntries evicts oldest delivery')
assert.equal(dedupe.has('delivery-1'), false)
assert.equal(dedupe.has('delivery-4'), true)
dedupe.clear()
assert.equal(dedupe.size(), 0)
assert.equal(dedupe.has('delivery-4'), false)

console.log('connectors webhooks: all assertions passed')
