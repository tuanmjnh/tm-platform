import assert from 'node:assert/strict'
import { ConnectorError, getConnectorCapabilities } from '../dist/index.js'
import { createNotionDriver, parseNotionVerificationHandshake } from '../dist/notion.js'
import { connection, createFetchMock, emptyResponse, hmacHex, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000
const RFC_VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
const RFC_CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
const CLIENT_ID = 'notion-client-id'
const CLIENT_SECRET = 'notion-client-secret'
const DEFAULT_VERSION = '2026-12-01'
const BASIC_AUTH = `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`

function createDriver(fetch, extra = {}) {
  return createNotionDriver({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, fetch, now: () => NOW, ...extra })
}

// 1. Factory validation and metadata
for (const badOptions of [
  { clientId: '', clientSecret: CLIENT_SECRET },
  { clientId: CLIENT_ID, clientSecret: '' }
]) {
  assert.throws(
    () => createNotionDriver(badOptions),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'notion'
  )
}
assert.throws(
  () => createNotionDriver({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, notionVersion: '2026/12/01' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'notion'
)
const metadataDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
assert.equal(metadataDriver.id, 'notion')
assert.deepEqual(metadataDriver.authKinds, ['oauth2'])
assert.deepEqual(metadataDriver.allowedHosts, ['api.notion.com'])
assert.deepEqual(metadataDriver.getCapabilities(), getConnectorCapabilities('notion'))
const caps = metadataDriver.getCapabilities()
caps.readWorkspace = false
assert.equal(metadataDriver.getCapabilities().readWorkspace, true)

// 2. Authorize URL, owner=user, optional PKCE
const authorize = new URL(
  await metadataDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/cb',
    state: 'state-1'
  })
)
assert.equal(authorize.origin, 'https://api.notion.com')
assert.equal(authorize.pathname, '/v1/oauth/authorize')
assert.equal(authorize.searchParams.get('client_id'), CLIENT_ID)
assert.equal(authorize.searchParams.get('redirect_uri'), 'https://app.example.test/cb')
assert.equal(authorize.searchParams.get('response_type'), 'code')
assert.equal(authorize.searchParams.get('state'), 'state-1')
assert.equal(authorize.searchParams.get('owner'), 'user')
assert.equal(authorize.searchParams.has('scope'), false)
assert.equal(authorize.searchParams.has('code_challenge'), false)

const pkceAuthorize = new URL(
  await metadataDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/cb',
    state: 'state-2',
    codeVerifier: RFC_VERIFIER
  })
)
assert.equal(pkceAuthorize.searchParams.get('code_challenge'), RFC_CHALLENGE)
assert.equal(pkceAuthorize.searchParams.get('code_challenge_method'), 'S256')
await assert.rejects(
  () =>
    metadataDriver.buildAuthorizeUrl({
      redirectUri: 'https://app.example.test/cb',
      state: 'state-3',
      codeChallenge: 'bad challenge'
    }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'notion'
)

// 3. Code exchange with Basic auth and JSON body
const exchangeMock = createFetchMock(() =>
  jsonResponse({
    access_token: 'notion-acc',
    token_type: 'bearer',
    expires_in: 3600,
    owner: { type: 'user', user: { id: 'owner-1' } }
  })
)
const exchangeDriver = createDriver(exchangeMock.fetch)
const exchanged = await exchangeDriver.exchangeCode({
  code: 'notion-code',
  redirectUri: 'https://app.example.test/cb'
})
assert.equal(exchangeMock.calls.length, 1)
const exchangeCall = exchangeMock.calls[0]
assert.equal(exchangeCall.parsedUrl.origin, 'https://api.notion.com')
assert.equal(exchangeCall.parsedUrl.pathname, '/v1/oauth/token')
assert.equal(exchangeCall.method, 'POST')
assert.equal(exchangeCall.headers.accept, 'application/json')
assert.equal(exchangeCall.headers.authorization, BASIC_AUTH)
assert.equal(exchangeCall.headers['content-type'], 'application/json')
assert.equal(exchangeCall.headers['notion-version'], DEFAULT_VERSION)
assert.deepEqual(jsonBody(exchangeCall), {
  grant_type: 'authorization_code',
  code: 'notion-code',
  redirect_uri: 'https://app.example.test/cb'
})
assert.deepEqual(exchanged, {
  accessToken: 'notion-acc',
  tokenType: 'bearer',
  expiresAt: new Date(NOW + 3600 * 1000).toISOString()
})

const customVersionDriver = createDriver(
  createFetchMock(() => jsonResponse({ access_token: 'notion-acc-2' })).fetch,
  { notionVersion: '2025-09-03' }
)
await customVersionDriver.exchangeCode({ code: 'code-2', redirectUri: 'https://app.example.test/cb' })
assert.equal(customVersionDriver.id, 'notion')
await assert.rejects(
  () => metadataDriver.refreshTokens({ accessToken: 'notion-acc' }),
  err => err instanceof ConnectorError && err.code === 'connector.unsupported' && err.providerId === 'notion'
)
const exchangeErrorDriver = createDriver(
  createFetchMock(() => jsonResponse({ error: 'invalid_grant', error_description: 'bad code' })).fetch
)
await assert.rejects(
  () => exchangeErrorDriver.exchangeCode({ code: 'bad', redirectUri: 'https://app.example.test/cb' }),
  err => err instanceof ConnectorError && err.code === 'connector.auth_failed' && err.providerId === 'notion'
)

// 4. Profile, documented Notion-Version header, and response validation
const profileMock = createFetchMock(() =>
  jsonResponse({
    id: 'notion-user-1',
    name: 'Ada Lovelace',
    bot: { workspace_name: 'Analytical Engine' }
  })
)
const profileDriver = createDriver(profileMock.fetch)
const profile = await profileDriver.getProfile('notion-acc')
assert.equal(profileMock.calls.length, 1)
const profileCall = profileMock.calls[0]
assert.equal(profileCall.parsedUrl.origin, 'https://api.notion.com')
assert.equal(profileCall.parsedUrl.pathname, '/v1/users/me')
assert.equal(profileCall.method, 'GET')
assert.equal(profileCall.headers.authorization, 'Bearer notion-acc')
assert.equal(profileCall.headers['notion-version'], DEFAULT_VERSION)
assert.equal(profileCall.headers.accept, 'application/json')
assert.deepEqual(profile, {
  id: 'notion-user-1',
  name: 'Ada Lovelace',
  username: 'Analytical Engine'
})

const minimalProfileDriver = createDriver(
  createFetchMock(() => jsonResponse({ id: 99, bot: {} })).fetch
)
assert.deepEqual(await minimalProfileDriver.getProfile('notion-acc'), { id: '99' })

const customProfileMock = createFetchMock(() => jsonResponse({ id: 'u2' }))
const customProfileDriver = createDriver(customProfileMock.fetch, { notionVersion: '2025-09-03' })
await customProfileDriver.getProfile('notion-acc')
assert.equal(customProfileMock.calls[0].headers['notion-version'], '2025-09-03')

const missingIdDriver = createDriver(createFetchMock(() => jsonResponse({ name: 'No Id' })).fetch)
await assert.rejects(
  () => missingIdDriver.getProfile('notion-acc'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response' && err.providerId === 'notion'
)
const forbiddenDriver = createDriver(
  createFetchMock(() => jsonResponse({ code: 'restricted_resource', message: 'Forbidden' }, 403)).fetch
)
await assert.rejects(
  () => forbiddenDriver.getProfile('notion-acc'),
  err => err instanceof ConnectorError && err.code === 'connector.scope_missing' && err.providerId === 'notion'
)

// 5. Revoke
const revokeMock = createFetchMock(() => emptyResponse(204))
const revokeDriver = createDriver(revokeMock.fetch)
await revokeDriver.revoke(connection('notion', 'notion-acc'))
assert.equal(revokeMock.calls.length, 1)
const revokeCall = revokeMock.calls[0]
assert.equal(revokeCall.parsedUrl.origin, 'https://api.notion.com')
assert.equal(revokeCall.parsedUrl.pathname, '/v1/oauth/revoke')
assert.equal(revokeCall.method, 'POST')
assert.equal(revokeCall.headers.authorization, BASIC_AUTH)
assert.equal(revokeCall.headers['notion-version'], DEFAULT_VERSION)
assert.equal(revokeCall.headers.accept, 'application/json')
assert.equal(revokeCall.headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(revokeCall), { token: 'notion-acc' })

// 6. Generic API request and path validation
const requestMock = createFetchMock(() =>
  jsonResponse({ object: 'list', results: [{ id: 'page-1' }] })
)
const requestDriver = createDriver(requestMock.fetch)
const requestResult = await requestDriver.request({
  connection: connection('notion', 'notion-acc'),
  path: '/v1/search',
  method: 'POST',
  query: { page_size: 5, filter: 'page' },
  body: { query: 'roadmap' }
})
assert.deepEqual(requestResult, { object: 'list', results: [{ id: 'page-1' }] })
assert.equal(requestMock.calls.length, 1)
const requestCall = requestMock.calls[0]
assert.equal(requestCall.parsedUrl.origin, 'https://api.notion.com')
assert.equal(requestCall.parsedUrl.pathname, '/v1/search')
assert.equal(requestCall.method, 'POST')
assert.equal(requestCall.parsedUrl.searchParams.get('page_size'), '5')
assert.equal(requestCall.parsedUrl.searchParams.get('filter'), 'page')
assert.equal(requestCall.headers.authorization, 'Bearer notion-acc')
assert.equal(requestCall.headers['notion-version'], DEFAULT_VERSION)
assert.equal(requestCall.headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(requestCall), { query: 'roadmap' })

const getMock = createFetchMock(() => jsonResponse({ results: [] }))
const getDriver = createDriver(getMock.fetch)
await getDriver.request({ connection: connection('notion', 'notion-acc'), path: '/v1/users' })
assert.equal(getMock.calls[0].method, 'GET')
assert.equal(getMock.calls[0].body, undefined)
assert.equal(getMock.calls[0].headers['content-type'], undefined)

const badPathMock = createFetchMock(() => jsonResponse({}))
const badPathDriver = createDriver(badPathMock.fetch)
for (const path of ['', 'v1/search', '//evil.test/x', '/v1/../search', '/v1/search?x=1', '/v1/search#frag', '/v1/\\x']) {
  await assert.rejects(
    () => badPathDriver.request({ connection: connection('notion', 'notion-acc'), path }),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'notion',
    `path ${JSON.stringify(path)} should be rejected`
  )
}
assert.equal(badPathMock.calls.length, 0)

// 7. Verification handshake parser
assert.equal(
  parseNotionVerificationHandshake(JSON.stringify({ verification_token: 'verify-token-1' })),
  'verify-token-1'
)
assert.equal(
  parseNotionVerificationHandshake(
    new TextEncoder().encode(JSON.stringify({ verification_token: 'verify-token-2' }))
  ),
  'verify-token-2'
)
for (const invalid of [
  'not json',
  'null',
  '[]',
  '"text"',
  '{}',
  JSON.stringify({ verification_token: '' }),
  JSON.stringify({ verification_token: 123 }),
  JSON.stringify({ verification_token: null })
]) {
  assert.equal(parseNotionVerificationHandshake(invalid), undefined, `${invalid} should not parse a token`)
}

// 8. Webhook signature verification
const webhookSecret = 'notion-webhook-secret'
const rawBody = JSON.stringify({ type: 'page.created', entity: { id: 'page-1' } })
const validSignature = `sha256=${hmacHex(webhookSecret, rawBody)}`
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Notion-Signature': validSignature },
    rawBody,
    secret: webhookSecret
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'x-notion-signature': `sha256=${hmacHex(webhookSecret, rawBody).toUpperCase()}` },
    rawBody: new TextEncoder().encode(rawBody),
    secret: webhookSecret
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Notion-Signature': `sha256=${hmacHex(webhookSecret, `${rawBody} `)}` },
    rawBody,
    secret: webhookSecret
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Notion-Signature': validSignature },
    rawBody,
    secret: 'wrong-secret'
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({ headers: {}, rawBody, secret: webhookSecret }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Notion-Signature': hmacHex(webhookSecret, rawBody) },
    rawBody,
    secret: webhookSecret
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Notion-Signature': validSignature },
    rawBody,
    secret: ''
  }),
  false
)

console.log('connectors notion: all assertions passed')
