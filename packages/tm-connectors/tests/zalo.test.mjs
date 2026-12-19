import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { ConnectorError, getConnectorCapabilities } from '../dist/index.js'
import { createZaloDriver } from '../dist/zalo.js'
import { connection, createFetchMock, formParams, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000
const RFC_VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
const RFC_CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
const APP_ID = 'zalo-app-1'
const APP_SECRET = 'zalo-secret-1'

function createDriver(fetch) {
  return createZaloDriver({ appId: APP_ID, appSecret: APP_SECRET, fetch, now: () => NOW })
}

// 1. Factory validation and metadata
assert.throws(
  () => createZaloDriver({ appId: '', appSecret: APP_SECRET }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'zalo'
)
const metadataDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
assert.equal(metadataDriver.id, 'zalo')
assert.deepEqual(metadataDriver.authKinds, ['oauth2_pkce'])
assert.deepEqual(metadataDriver.allowedHosts, ['oauth.zaloapp.com', 'openapi.zalo.me'])
assert.deepEqual(metadataDriver.getCapabilities(), getConnectorCapabilities('zalo'))

// 2. Authorize URL requires PKCE
await assert.rejects(
  () => metadataDriver.buildAuthorizeUrl({ redirectUri: 'https://app.example.test/cb', state: 'state-1' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
const authorize = new URL(
  await metadataDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/cb',
    state: 'state-1',
    codeVerifier: RFC_VERIFIER
  })
)
assert.equal(authorize.origin, 'https://oauth.zaloapp.com')
assert.equal(authorize.pathname, '/v4/permission')
assert.equal(authorize.searchParams.get('app_id'), APP_ID)
assert.equal(authorize.searchParams.has('client_id'), false)
assert.equal(authorize.searchParams.get('redirect_uri'), 'https://app.example.test/cb')
assert.equal(authorize.searchParams.get('state'), 'state-1')
assert.equal(authorize.searchParams.has('response_type'), false)
assert.equal(authorize.searchParams.get('code_challenge'), RFC_CHALLENGE)
assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256')
assert.equal(authorize.searchParams.has('scope'), false)

// 3. Code exchange
await assert.rejects(
  () => metadataDriver.exchangeCode({ code: 'code-1', redirectUri: 'https://app.example.test/cb' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
const exchangeMock = createFetchMock(() =>
  jsonResponse({
    access_token: 'zalo-acc',
    refresh_token: 'zalo-ref',
    expires_in: 3600,
    refresh_expires_in: 86400
  })
)
const exchangeDriver = createDriver(exchangeMock.fetch)
const exchanged = await exchangeDriver.exchangeCode({
  code: 'code-1',
  redirectUri: 'https://app.example.test/cb',
  codeVerifier: RFC_VERIFIER
})
assert.equal(exchangeMock.calls[0].parsedUrl.origin, 'https://oauth.zaloapp.com')
assert.equal(exchangeMock.calls[0].parsedUrl.pathname, '/v4/access_token')
assert.equal(exchangeMock.calls[0].method, 'POST')
assert.equal(exchangeMock.calls[0].headers['content-type'], 'application/x-www-form-urlencoded')
assert.equal(exchangeMock.calls[0].headers.secret_key, APP_SECRET)
const exchangeForm = formParams(exchangeMock.calls[0])
assert.equal(exchangeForm.get('app_id'), APP_ID)
assert.equal(exchangeForm.get('code'), 'code-1')
assert.equal(exchangeForm.get('grant_type'), 'authorization_code')
assert.equal(exchangeForm.get('code_verifier'), RFC_VERIFIER)
assert.deepEqual(exchanged, {
  accessToken: 'zalo-acc',
  refreshToken: 'zalo-ref',
  expiresAt: new Date(NOW + 3600 * 1000).toISOString(),
  refreshExpiresAt: new Date(NOW + 86400 * 1000).toISOString()
})

// 4. Refresh (retains old refresh token when response omits it)
const refreshMock = createFetchMock(() => jsonResponse({ access_token: 'zalo-acc-2', expires_in: 3600 }))
const refreshDriver = createDriver(refreshMock.fetch)
const refreshed = await refreshDriver.refreshTokens({ accessToken: 'zalo-acc', refreshToken: 'zalo-ref' })
assert.equal(refreshMock.calls[0].parsedUrl.pathname, '/v4/access_token')
assert.equal(refreshMock.calls[0].headers.secret_key, APP_SECRET)
const refreshForm = formParams(refreshMock.calls[0])
assert.equal(refreshForm.get('app_id'), APP_ID)
assert.equal(refreshForm.get('refresh_token'), 'zalo-ref')
assert.equal(refreshForm.get('grant_type'), 'refresh_token')
assert.equal(refreshed.accessToken, 'zalo-acc-2')
assert.equal(refreshed.refreshToken, 'zalo-ref')

await assert.rejects(
  () => refreshDriver.refreshTokens({ accessToken: 'zalo-acc' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed'
)
const refreshFailDriver = createDriver(createFetchMock(() => jsonResponse({ error: 'invalid' }, 401)).fetch)
await assert.rejects(
  () => refreshFailDriver.refreshTokens({ accessToken: 'zalo-acc', refreshToken: 'zalo-ref' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed' && err.providerId === 'zalo'
)

// 5. Profile (Zalo envelope)
const profileMock = createFetchMock(() =>
  jsonResponse({ error: 0, message: 'Success', data: { oa_id: 'oa-123', name: 'Zalo OA' } })
)
const profileDriver = createDriver(profileMock.fetch)
const profile = await profileDriver.getProfile('zalo-acc')
assert.equal(profileMock.calls[0].parsedUrl.origin, 'https://openapi.zalo.me')
assert.equal(profileMock.calls[0].parsedUrl.pathname, '/v2.0/oa/getoa')
assert.equal(profileMock.calls[0].method, 'GET')
assert.equal(profileMock.calls[0].headers.access_token, 'zalo-acc')
assert.equal(profileMock.calls[0].headers.accept, 'application/json')
assert.deepEqual(profile, { id: 'oa-123', name: 'Zalo OA' })

const profileErrorDriver = createDriver(
  createFetchMock(() => jsonResponse({ error: -124, message: 'Invalid access token' })).fetch
)
await assert.rejects(
  () => profileErrorDriver.getProfile('zalo-acc'),
  err =>
    err instanceof ConnectorError &&
    err.code === 'connector.provider_error' &&
    err.message === 'Invalid access token' &&
    err.status === 200
)
const profileMissingDriver = createDriver(createFetchMock(() => jsonResponse({ error: 0, data: {} })).fetch)
await assert.rejects(
  () => profileMissingDriver.getProfile('zalo-acc'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)

// 6. Generic OA request, envelope, SSRF path guard, redirect refusal
const requestMock = createFetchMock(() =>
  jsonResponse({ error: 0, data: { message_id: 'm-1' } })
)
const requestDriver = createDriver(requestMock.fetch)
const requestResult = await requestDriver.request({
  connection: connection('zalo', 'zalo-acc'),
  path: '/v2.0/oa/message/cs',
  method: 'POST',
  body: { recipient: { user_id: 'u-1' }, message: { text: 'hi' } }
})
assert.deepEqual(requestResult, { error: 0, data: { message_id: 'm-1' } })
assert.equal(requestMock.calls[0].parsedUrl.origin, 'https://openapi.zalo.me')
assert.equal(requestMock.calls[0].parsedUrl.pathname, '/v2.0/oa/message/cs')
assert.equal(requestMock.calls[0].method, 'POST')
assert.equal(requestMock.calls[0].headers.access_token, 'zalo-acc')
assert.equal(requestMock.calls[0].headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(requestMock.calls[0]), {
  recipient: { user_id: 'u-1' },
  message: { text: 'hi' }
})

const badPathMock = createFetchMock(() => jsonResponse({ error: 0 }))
const badPathDriver = createDriver(badPathMock.fetch)
for (const path of ['', 'v2.0/oa/getoa', '//evil.test/x', '/../x', '/x?y=1', '/x#y', '/x\\y']) {
  await assert.rejects(
    () => badPathDriver.request({ connection: connection('zalo', 'zalo-acc'), path }),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request',
    `path ${JSON.stringify(path)} should be rejected`
  )
}
assert.equal(badPathMock.calls.length, 0)

const redirectMock = createFetchMock(() => new Response(null, { status: 302, headers: { location: 'https://evil.test/' } }))
const redirectDriver = createDriver(redirectMock.fetch)
await assert.rejects(
  () => redirectDriver.getProfile('zalo-acc'),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.equal(redirectMock.calls.length, 1)

const envelopeRequestDriver = createDriver(createFetchMock(() => jsonResponse({ error: 500, message: 'OA error' })).fetch)
await assert.rejects(
  () =>
    envelopeRequestDriver.request({
      connection: connection('zalo', 'zalo-acc'),
      path: '/v2.0/oa/getoa'
    }),
  err => err instanceof ConnectorError && err.code === 'connector.provider_error'
)

// 7. Webhook signature (sha256(appId + rawBody + timestamp + secret)) and timestamp window
const timestampSeconds = Math.floor(NOW / 1000)
const webhookPayload = {
  app_id: APP_ID,
  event_name: 'user_send_text',
  timestamp: timestampSeconds,
  sender: { id: 'user-1' },
  message: { text: 'hello' }
}
const rawBody = JSON.stringify(webhookPayload)
const expectedSignature = createHash('sha256')
  .update(`${APP_ID}${rawBody}${timestampSeconds}${APP_SECRET}`)
  .digest('hex')
const verifyOptions = { secret: APP_SECRET, now: () => NOW }

async function verifyWebhook(headers, body = rawBody) {
  return metadataDriver.verifyWebhook({ headers, rawBody: body, ...verifyOptions })
}

assert.equal(await verifyWebhook({ 'X-ZEvent-Signature': expectedSignature }), true)
assert.equal(await verifyWebhook({ 'x-zevent-signature': `mac=${expectedSignature}` }), true)
assert.equal(await verifyWebhook({ 'X-ZEvent-Signature': `sha256=${expectedSignature}` }), true)
assert.equal(await verifyWebhook({ 'X-ZEvent-Signature': expectedSignature.toUpperCase() }), true)
assert.equal(await verifyWebhook({}), false)
assert.equal(await verifyWebhook({ 'X-ZEvent-Signature': expectedSignature.replace(/^./, '0') }), false)
assert.equal(await verifyWebhook({ 'X-ZEvent-Signature': `mac=${expectedSignature}` }, new TextEncoder().encode(rawBody)), true)
assert.equal(
  await verifyWebhook(
    { 'X-ZEvent-Signature': expectedSignature },
    JSON.stringify({ ...webhookPayload, message: { text: 'tampered' } })
  ),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-ZEvent-Signature': expectedSignature },
    rawBody,
    secret: 'wrong-secret',
    now: () => NOW
  }),
  false
)

const staleTimestamp = timestampSeconds - 10 * 60
const staleRaw = JSON.stringify({ ...webhookPayload, timestamp: staleTimestamp })
const staleSignature = createHash('sha256')
  .update(`${APP_ID}${staleRaw}${staleTimestamp}${APP_SECRET}`)
  .digest('hex')
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-ZEvent-Signature': staleSignature },
    rawBody: staleRaw,
    secret: APP_SECRET,
    now: () => NOW
  }),
  false
)

const wrongAppRaw = JSON.stringify({ ...webhookPayload, app_id: 'other-app' })
const wrongAppSignature = createHash('sha256')
  .update(`other-app${wrongAppRaw}${timestampSeconds}${APP_SECRET}`)
  .digest('hex')
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-ZEvent-Signature': wrongAppSignature },
    rawBody: wrongAppRaw,
    secret: APP_SECRET,
    now: () => NOW
  }),
  false
)

console.log('connectors zalo: all assertions passed')
