import assert from 'node:assert/strict'
import {
  buildOtpAuthUri,
  computeTotpCode,
  consumeRecoveryCode,
  decodeBase32,
  encodeBase32,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode
} from '../dist/totp.js'

// 1. base32 roundtrip (RFC 4648 test vectors)
assert.equal(encodeBase32(new TextEncoder().encode('foobar')), 'MZXW6YTBOI')
assert.equal(new TextDecoder().decode(decodeBase32('mzxw6ytboi======')), 'foobar')
assert.throws(() => decodeBase32('not-base32!'), /Invalid base32/)

const secret = generateTotpSecret()
assert.match(secret, /^[A-Z2-7]+$/)
assert.ok(decodeBase32(secret).length === 20)

// 2. RFC 6238 SHA-1 test vectors (8 digits)
const RFC_SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
const vectors = [
  [59, '94287082'],
  [1111111109, '07081804'],
  [1111111111, '14050471'],
  [1234567890, '89005924'],
  [2000000000, '69279037'],
  [20000000000, '65353130']
]
for (const [seconds, expected] of vectors) {
  const code = await computeTotpCode(RFC_SECRET, { nowMs: seconds * 1000, digits: 8 })
  assert.equal(code, expected, `RFC 6238 vector at T=${seconds}`)
}

// 3. verifyTotpCode: match, window, malformed, mismatch, replay
const nowMs = 1_700_000_030_000
const code = await computeTotpCode(secret, { nowMs })
const ok = await verifyTotpCode({ secret, code, nowMs })
assert.deepEqual(ok, { valid: true, step: Math.floor(nowMs / 1000 / 30), delta: 0 })

const prevCode = await computeTotpCode(secret, { nowMs: nowMs - 30_000 })
const prev = await verifyTotpCode({ secret, code: prevCode, nowMs })
assert.equal(prev.valid, true)
assert.equal(prev.delta, -1)

const farCode = await computeTotpCode(secret, { nowMs: nowMs - 60_000 })
assert.equal((await verifyTotpCode({ secret, code: farCode, nowMs })).reason, 'mismatch')
assert.equal((await verifyTotpCode({ secret, code: 'abcdef', nowMs })).reason, 'malformed')
assert.equal((await verifyTotpCode({ secret, code: '  ' + code.slice(0, 3) + ' ' + code.slice(3), nowMs })).valid, true)

const replayed = await verifyTotpCode({ secret, code, nowMs, lastUsedStep: ok.step })
assert.equal(replayed.valid, false)
assert.equal(replayed.reason, 'replayed')

// 4. otpauth URI
const uri = buildOtpAuthUri({ secret, accountName: 'alice@example.test', issuer: 'TM Admin' })
assert.ok(uri.startsWith('otpauth://totp/TM%20Admin%3Aalice%40example.test?'))
const params = new URL(uri).searchParams
assert.equal(params.get('secret'), secret)
assert.equal(params.get('issuer'), 'TM Admin')
assert.equal(params.get('algorithm'), 'SHA1')
assert.equal(params.get('digits'), '6')
assert.equal(params.get('period'), '30')

// 5. recovery codes: format, hashing, single-use consumption
const codes = generateRecoveryCodes(4)
assert.equal(codes.length, 4)
assert.ok(codes.every(c => /^[A-Z2-9]{5}-[A-Z2-9]{5}$/.test(c) && !/[01OI]/.test(c)))
const hashes = await Promise.all(codes.map(hashRecoveryCode))
assert.equal(hashes[0], await hashRecoveryCode(codes[0].toLowerCase().replace('-', ' ')))

const miss = await consumeRecoveryCode('AAAAA-BBBBB', hashes)
assert.equal(miss.matched, false)
assert.equal(miss.remaining.length, 4)

const hit = await consumeRecoveryCode(codes[1], hashes)
assert.equal(hit.matched, true)
assert.equal(hit.remaining.length, 3)
assert.equal(hit.remaining.includes(hashes[1]), false)
assert.equal((await consumeRecoveryCode(codes[1], hit.remaining)).matched, false, 'recovery code is single-use')

console.log('tm-auth/totp: all assertions passed')
