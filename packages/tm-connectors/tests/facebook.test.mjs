import assert from 'node:assert/strict'
import { ConnectorError, getConnectorCapabilities } from '../dist/index.js'
import { createFacebookDriver } from '../dist/facebook.js'
import { connection, createFetchMock, hmacHex, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000
const RFC_VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
const RFC_CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
const APP_ID = 'fb-app-1'
const APP_SECRET = 'fb-secret-1'

function createDriver(fetch) {
  return createFacebookDriver({ appId: APP_ID, appSecret: APP_SECRET, fetch, now: () => NOW })
}

// 1. Factory validation and metadata
assert.throws(
  () => createFacebookDriver({ appId: '', appSecret: APP_SECRET }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'facebook'
)
assert.throws(
  () => createFacebookDriver({ appId: APP_ID, appSecret: APP_SECRET, graphVersion: '27' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)

const metadataDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
assert.equal(metadataDriver.id, 'facebook')
assert.deepEqual(metadataDriver.authKinds, ['oauth2', 'oauth2_pkce'])
assert.deepEqual(metadataDriver.allowedHosts, ['www.facebook.com', 'graph.facebook.com'])
assert.deepEqual(metadataDriver.getCapabilities(), getConnectorCapabilities('facebook'))
const caps = metadataDriver.getCapabilities()
caps.publishPost = false
assert.equal(metadataDriver.getCapabilities().publishPost, true)

// 2. Authorize URL, default minimal scope and comma separator
const defaultAuthorize = new URL(
  await metadataDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/callback',
    state: 'state-1'
  })
)
assert.equal(defaultAuthorize.origin, 'https://www.facebook.com')
assert.equal(defaultAuthorize.pathname, '/v27.0/dialog/oauth')
assert.equal(defaultAuthorize.searchParams.get('client_id'), APP_ID)
assert.equal(defaultAuthorize.searchParams.get('redirect_uri'), 'https://app.example.test/callback')
assert.equal(defaultAuthorize.searchParams.get('response_type'), 'code')
assert.equal(defaultAuthorize.searchParams.get('state'), 'state-1')
assert.equal(defaultAuthorize.searchParams.get('scope'), 'public_profile')
assert.equal(defaultAuthorize.searchParams.has('code_challenge'), false)

const pkceAuthorize = new URL(
  await metadataDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/callback',
    state: 'state-2',
    scopes: ['public_profile', 'pages_manage_posts'],
    codeVerifier: RFC_VERIFIER
  })
)
assert.equal(pkceAuthorize.searchParams.get('scope'), 'public_profile,pages_manage_posts')
assert.equal(pkceAuthorize.searchParams.get('code_challenge'), RFC_CHALLENGE)
assert.equal(pkceAuthorize.searchParams.get('code_challenge_method'), 'S256')

// 3. Code exchange: short-lived token then long-lived token
const exchangeMock = createFetchMock(call => {
  if (call.parsedUrl.searchParams.get('grant_type') === 'fb_exchange_token') {
    return jsonResponse({ access_token: 'long-token', token_type: 'bearer', expires_in: 5184000 })
  }
  return jsonResponse({ access_token: 'short-token', token_type: 'bearer', expires_in: 3600 })
})
const exchangeDriver = createDriver(exchangeMock.fetch)
const exchanged = await exchangeDriver.exchangeCode({
  code: 'code-1',
  redirectUri: 'https://app.example.test/callback',
  codeVerifier: RFC_VERIFIER
})
assert.equal(exchangeMock.calls.length, 2)
const firstCall = exchangeMock.calls[0]
assert.equal(firstCall.parsedUrl.origin, 'https://graph.facebook.com')
assert.equal(firstCall.parsedUrl.pathname, '/v27.0/oauth/access_token')
assert.equal(firstCall.method, 'GET')
assert.equal(firstCall.headers.accept, 'application/json')
assert.equal(firstCall.parsedUrl.searchParams.get('client_id'), APP_ID)
assert.equal(firstCall.parsedUrl.searchParams.get('client_secret'), APP_SECRET)
assert.equal(firstCall.parsedUrl.searchParams.get('redirect_uri'), 'https://app.example.test/callback')
assert.equal(firstCall.parsedUrl.searchParams.get('code'), 'code-1')
assert.equal(firstCall.parsedUrl.searchParams.get('code_verifier'), RFC_VERIFIER)
const secondCall = exchangeMock.calls[1]
assert.equal(secondCall.parsedUrl.pathname, '/v27.0/oauth/access_token')
assert.equal(secondCall.parsedUrl.searchParams.get('grant_type'), 'fb_exchange_token')
assert.equal(secondCall.parsedUrl.searchParams.get('client_id'), APP_ID)
assert.equal(secondCall.parsedUrl.searchParams.get('client_secret'), APP_SECRET)
assert.equal(secondCall.parsedUrl.searchParams.get('fb_exchange_token'), 'short-token')
assert.deepEqual(exchanged, {
  accessToken: 'long-token',
  tokenType: 'bearer',
  expiresAt: new Date(NOW + 5184000 * 1000).toISOString()
})

// 4. Refresh, retention/failure mapping
const refreshMock = createFetchMock(() =>
  jsonResponse({ access_token: 'long-token-2', token_type: 'bearer', expires_in: 5184000 })
)
const refreshDriver = createDriver(refreshMock.fetch)
const refreshed = await refreshDriver.refreshTokens({ accessToken: 'long-token' })
assert.equal(refreshMock.calls[0].parsedUrl.searchParams.get('grant_type'), 'fb_exchange_token')
assert.equal(refreshMock.calls[0].parsedUrl.searchParams.get('fb_exchange_token'), 'long-token')
assert.equal(refreshed.accessToken, 'long-token-2')

await assert.rejects(
  () => refreshDriver.refreshTokens({ accessToken: '' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed'
)
const refreshFailDriver = createDriver(createFetchMock(() => jsonResponse({ error: { message: 'expired' } }, 401)).fetch)
await assert.rejects(
  () => refreshFailDriver.refreshTokens({ accessToken: 'long-token' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed' && err.providerId === 'facebook'
)

// 5. Profile with appsecret_proof
const proof = hmacHex(APP_SECRET, 'long-token')
const profileMock = createFetchMock(() => jsonResponse({ id: 'fb-user-1', name: 'Test User' }))
const profileDriver = createDriver(profileMock.fetch)
const profile = await profileDriver.getProfile('long-token')
assert.equal(profileMock.calls[0].parsedUrl.origin, 'https://graph.facebook.com')
assert.equal(profileMock.calls[0].parsedUrl.pathname, '/v27.0/me')
assert.equal(profileMock.calls[0].parsedUrl.searchParams.get('fields'), 'id,name')
assert.equal(profileMock.calls[0].parsedUrl.searchParams.get('access_token'), 'long-token')
assert.equal(profileMock.calls[0].parsedUrl.searchParams.get('appsecret_proof'), proof)
assert.deepEqual(profile, { id: 'fb-user-1', name: 'Test User' })

const profileErrorDriver = createDriver(createFetchMock(() => jsonResponse({ error: { message: 'Bad token' } })).fetch)
await assert.rejects(
  () => profileErrorDriver.getProfile('long-token'),
  err => err instanceof ConnectorError && err.code === 'connector.provider_error' && err.message === 'Bad token'
)
const profileMissingDriver = createDriver(createFetchMock(() => jsonResponse({ name: 'No Id' })).fetch)
await assert.rejects(
  () => profileMissingDriver.getProfile('long-token'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)

// 6. Generic Graph request and path validation
const requestMock = createFetchMock(() => jsonResponse({ id: 'post-1' }))
const requestDriver = createDriver(requestMock.fetch)
const post = await requestDriver.request({
  connection: connection('facebook', 'long-token'),
  path: '/me/feed',
  method: 'POST',
  query: { limit: 5 },
  body: { message: 'hello' }
})
assert.deepEqual(post, { id: 'post-1' })
const requestCall = requestMock.calls[0]
assert.equal(requestCall.parsedUrl.origin, 'https://graph.facebook.com')
assert.equal(requestCall.parsedUrl.pathname, '/v27.0/me/feed')
assert.equal(requestCall.method, 'POST')
assert.equal(requestCall.parsedUrl.searchParams.get('limit'), '5')
assert.equal(requestCall.parsedUrl.searchParams.get('access_token'), 'long-token')
assert.equal(requestCall.parsedUrl.searchParams.get('appsecret_proof', proof), proof)
assert.equal(requestCall.headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(requestCall), { message: 'hello' })

const badPathMock = createFetchMock(() => jsonResponse({}))
const badPathDriver = createDriver(badPathMock.fetch)
await assert.rejects(
  () => badPathDriver.request({ connection: connection('facebook', 'long-token'), path: '//evil.test/x' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
assert.equal(badPathMock.calls.length, 0)

// 7. Revoke
const revokeMock = createFetchMock(() => jsonResponse({ success: true }))
const revokeDriver = createDriver(revokeMock.fetch)
await revokeDriver.revoke(connection('facebook', 'long-token'))
assert.equal(revokeMock.calls[0].method, 'DELETE')
assert.equal(revokeMock.calls[0].parsedUrl.pathname, '/v27.0/me/permissions')
assert.equal(revokeMock.calls[0].parsedUrl.searchParams.get('access_token'), 'long-token')
assert.equal(revokeMock.calls[0].parsedUrl.searchParams.get('appsecret_proof'), proof)

// 8. Webhook signature verification
const rawBody = '{"object":"page","entry":[{"id":"1"}]}'
const validSignature = `sha256=${hmacHex(APP_SECRET, rawBody)}`
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'x-hub-signature-256': validSignature },
    rawBody,
    secret: APP_SECRET
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Hub-Signature-256': `sha256=${hmacHex(APP_SECRET, `${rawBody} `)}` },
    rawBody,
    secret: APP_SECRET
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Hub-Signature-256': validSignature },
    rawBody,
    secret: 'wrong-secret'
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({ headers: {}, rawBody, secret: APP_SECRET }),
  false
)

console.log('connectors facebook: all assertions passed')
