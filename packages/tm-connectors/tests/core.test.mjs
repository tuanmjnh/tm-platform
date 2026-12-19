import assert from 'node:assert/strict'
import {
  ConnectorError,
  CONNECTOR_PROVIDER_IDS,
  getConnectorCapabilities,
  isConnectorProviderId,
  assertAllowedConnectorUrl,
  connectorHostFromUrl,
  isPrivateIpOrLoopback,
  normalizeConnectorBaseUrl,
  parseRetryAfterMs
} from '../dist/index.js'
import { createOAuthStateStore } from '../dist/oauth.js'
import { createTelegramDriver } from '../dist/telegram.js'
import { createFetchMock, jsonResponse } from './helpers.mjs'

// 1. Error brand, serialization, and cross-subpath instanceof
const error = new ConnectorError('connector.rate_limited', 'slow down', {
  providerId: 'github',
  status: 429,
  retryable: true,
  retryAfterMs: 5000
})
assert.ok(error instanceof Error)
assert.ok(error instanceof ConnectorError)
assert.deepEqual(error.toJSON(), {
  name: 'ConnectorError',
  code: 'connector.rate_limited',
  message: 'slow down',
  providerId: 'github',
  status: 429,
  retryable: true,
  retryAfterMs: 5000
})

const telegram = createTelegramDriver()
await assert.rejects(
  () => telegram.getProfile('bad token'),
  err => err instanceof ConnectorError && err.code === 'connector.token_missing' && err.providerId === 'telegram'
)
const stateStore = createOAuthStateStore()
assert.throws(
  () => stateStore.issue({ state: '' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)

// 2. Capability registry
const expectedCapabilities = {
  facebook: { publishPost: true, publishMedia: true, sendMessage: false, readProfile: true, readContent: true, readWorkspace: false, webhooks: true, refreshable: true },
  zalo: { publishPost: false, publishMedia: false, sendMessage: true, readProfile: true, readContent: false, readWorkspace: false, webhooks: true, refreshable: true },
  tiktok: { publishPost: false, publishMedia: false, sendMessage: false, readProfile: true, readContent: true, readWorkspace: false, webhooks: false, refreshable: true },
  telegram: { publishPost: false, publishMedia: false, sendMessage: true, readProfile: true, readContent: false, readWorkspace: false, webhooks: true, refreshable: false },
  notion: { publishPost: false, publishMedia: false, sendMessage: false, readProfile: true, readContent: false, readWorkspace: true, webhooks: true, refreshable: false },
  github: { publishPost: false, publishMedia: false, sendMessage: false, readProfile: true, readContent: true, readWorkspace: false, webhooks: true, refreshable: true },
  google: { publishPost: false, publishMedia: false, sendMessage: false, readProfile: true, readContent: true, readWorkspace: true, webhooks: true, refreshable: true }
}
assert.deepEqual([...CONNECTOR_PROVIDER_IDS].sort(), Object.keys(expectedCapabilities).sort())
for (const provider of CONNECTOR_PROVIDER_IDS) {
  assert.equal(isConnectorProviderId(provider), true)
  const caps = getConnectorCapabilities(provider)
  assert.deepEqual(caps, expectedCapabilities[provider])
  assert.notEqual(caps, getConnectorCapabilities(provider))
  caps.publishPost = !caps.publishPost
  assert.deepEqual(getConnectorCapabilities(provider), expectedCapabilities[provider])
}
assert.equal(isConnectorProviderId('unknown'), false)
assert.equal(isConnectorProviderId(null), false)
assert.throws(() => getConnectorCapabilities('unknown'))

// 3. Private/loopback host guard (including domains starting with fc/fd)
assert.equal(isPrivateIpOrLoopback('fcbarcelona.com'), false)
assert.equal(isPrivateIpOrLoopback('fd-example.com'), false)
assert.equal(isPrivateIpOrLoopback('8.8.8.8'), false)
assert.equal(isPrivateIpOrLoopback('1.1.1.1'), false)
assert.equal(isPrivateIpOrLoopback('172.32.0.1'), false)
assert.equal(isPrivateIpOrLoopback('example.test'), false)
for (const host of [
  'localhost',
  'app.localhost',
  'printer.local',
  '0.0.0.0',
  '10.1.2.3',
  '127.0.0.1',
  '100.64.0.1',
  '169.254.169.254',
  '172.16.0.1',
  '172.31.255.255',
  '192.168.1.10',
  '192.0.2.1',
  '198.18.0.1',
  '198.51.100.7',
  '203.0.113.5',
  '224.0.0.1',
  '::',
  '::1',
  'fe80::1',
  'fc00::1',
  'fd12:3456::1',
  'ff02::1',
  '::ffff:127.0.0.1',
  '::ffff:7f00:1',
  '[::1]'
]) {
  assert.equal(isPrivateIpOrLoopback(host), true, `${host} should be blocked`)
}

// 4. Base URL / allowlist guard
assert.equal(normalizeConnectorBaseUrl('https://api.example.test/v1/'), 'https://api.example.test/v1')
assert.equal(normalizeConnectorBaseUrl('https://api.example.test/'), 'https://api.example.test')
assert.equal(normalizeConnectorBaseUrl('https://api.example.test:443/v1'), 'https://api.example.test/v1')
assert.equal(connectorHostFromUrl('https://API.Example.test:443/path'), 'api.example.test')
assert.equal(connectorHostFromUrl('https://api.example.test/path'), 'api.example.test')

assert.throws(
  () => normalizeConnectorBaseUrl('not a url'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
for (const badBase of [
  'http://api.example.test',
  'https://user:pass@api.example.test',
  'https://localhost',
  'https://127.0.0.1',
  'https://api.example.test:8443'
]) {
  assert.throws(
    () => normalizeConnectorBaseUrl(badBase),
    err => err instanceof ConnectorError && err.code === 'connector.host_blocked',
    `${badBase} should be blocked`
  )
}
for (const badBase of ['https://api.example.test/?q=1', 'https://api.example.test/#frag']) {
  assert.throws(
    () => normalizeConnectorBaseUrl(badBase),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request',
    `${badBase} should be rejected`
  )
}

const allowed = assertAllowedConnectorUrl('https://api.example.test/v1/user?x=1', ['api.example.test'])
assert.ok(allowed instanceof URL)
assert.equal(allowed.href, 'https://api.example.test/v1/user?x=1')
assert.equal(assertAllowedConnectorUrl(new URL('https://API.EXAMPLE.TEST:443/'), ['api.example.test']).hostname, 'api.example.test')
assert.throws(
  () => assertAllowedConnectorUrl('https://evil.test/v1', ['api.example.test']),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () => assertAllowedConnectorUrl('https://api.example.test.evil.test/', ['api.example.test']),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () => assertAllowedConnectorUrl('http://api.example.test/', ['api.example.test']),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () => assertAllowedConnectorUrl('https://api.example.test:444/', ['api.example.test']),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () => assertAllowedConnectorUrl('https://user@api.example.test/', ['api.example.test']),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () => assertAllowedConnectorUrl('https://localhost/', ['localhost']),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () => assertAllowedConnectorUrl('not a url', ['api.example.test']),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)

// 5. Retry-After parsing
assert.equal(parseRetryAfterMs('7', 0), 7000)
assert.equal(parseRetryAfterMs('1.5', 0), 1500)
assert.equal(parseRetryAfterMs(null), undefined)
assert.equal(parseRetryAfterMs(''), undefined)
assert.equal(parseRetryAfterMs('not-a-date'), undefined)
const retryDate = 'Wed, 21 Oct 2015 07:28:00 GMT'
assert.equal(parseRetryAfterMs(retryDate, Date.parse('Wed, 21 Oct 2015 07:27:50 GMT')), 10000)
assert.equal(parseRetryAfterMs(retryDate, Date.parse('Wed, 21 Oct 2015 07:29:00 GMT')), 0)

// 6. HTTP layer: structured status mapping, no retries, redirect refusal, network errors
async function expectHttpError(status, code, extra = {}) {
  const mock = createFetchMock(() => jsonResponse({ ok: false, description: 'failed' }, status, extra.headers ?? {}))
  const driver = createTelegramDriver({ fetch: mock.fetch })
  await assert.rejects(
    () => driver.getProfile('123:abc'),
    err => {
      assert.ok(err instanceof ConnectorError)
      assert.equal(err.code, code)
      assert.equal(err.status, status)
      assert.equal(err.providerId, 'telegram')
      if (extra.retryable !== undefined) assert.equal(err.retryable, extra.retryable)
      if (extra.retryAfterMs !== undefined) assert.equal(err.retryAfterMs, extra.retryAfterMs)
      return true
    }
  )
  assert.equal(mock.calls.length, 1, 'must not retry automatically')
  assert.equal(mock.calls[0].redirect, 'manual')
  assert.equal(mock.calls[0].credentials, 'omit')
  assert.equal(mock.calls[0].parsedUrl.hostname, 'api.telegram.org')
}

await expectHttpError(429, 'connector.rate_limited', {
  headers: { 'Retry-After': '7' },
  retryable: true,
  retryAfterMs: 7000
})
await expectHttpError(503, 'connector.provider_unavailable', { retryable: true })
await expectHttpError(401, 'connector.auth_failed', { retryable: false })
await expectHttpError(403, 'connector.scope_missing', { retryable: false })
await expectHttpError(404, 'connector.not_found', { retryable: false })
await expectHttpError(400, 'connector.invalid_request', { retryable: false })
await expectHttpError(418, 'connector.provider_error', { retryable: false })

const redirectMock = createFetchMock(() => new Response(null, { status: 302, headers: { location: 'https://evil.test/' } }))
const redirectDriver = createTelegramDriver({ fetch: redirectMock.fetch })
await assert.rejects(
  () => redirectDriver.getProfile('123:abc'),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked' && err.status === 302
)
assert.equal(redirectMock.calls.length, 1, 'redirects must not be followed')

const networkMock = createFetchMock(() => {
  throw new TypeError('network down')
})
const networkDriver = createTelegramDriver({ fetch: networkMock.fetch })
await assert.rejects(
  () => networkDriver.getProfile('123:abc'),
  err => err instanceof ConnectorError && err.code === 'connector.network' && err.retryable === true
)
assert.equal(networkMock.calls.length, 1)

const invalidJsonMock = createFetchMock(() => new Response('<html>oops</html>', { status: 200 }))
const invalidJsonDriver = createTelegramDriver({ fetch: invalidJsonMock.fetch })
await assert.rejects(
  () => invalidJsonDriver.getProfile('123:abc'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)

console.log('connectors core: all assertions passed')
