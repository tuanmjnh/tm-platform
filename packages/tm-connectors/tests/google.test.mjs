import assert from 'node:assert/strict'
import { createPublicKey, createSign, generateKeyPairSync } from 'node:crypto'
import { verifyRs256Jwk } from '../dist/index.js'

const NOW = 1_700_000_000_000
const CLIENT_ID = 'google-client-id'
const CLIENT_SECRET = 'google-client-secret'

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
})
const publicJwk = { ...createPublicKey(publicKey).export({ format: 'jwk' }), kid: 'test-kid', alg: 'RS256', use: 'sig' }

function signRs256Node(signingInput) {
  const signer = createSign('RSA-SHA256')
  signer.update(signingInput)
  signer.end()
  return signer.sign(privateKey)
}

// 1. JWK signature verification
const signingInput = 'header.payload'
const signature = signRs256Node(signingInput)
assert.equal(await verifyRs256Jwk(publicJwk, signingInput, signature), true)
assert.equal(await verifyRs256Jwk(publicJwk, `${signingInput}x`, signature), false)
const tampered = Buffer.from(signature)
tampered[0] ^= 0xff
assert.equal(await verifyRs256Jwk(publicJwk, signingInput, tampered), false)

console.log('google: all assertions passed')
