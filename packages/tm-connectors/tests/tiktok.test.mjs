import assert from 'node:assert/strict'
import { ConnectorError, getConnectorCapabilities } from '../dist/index.js'
import { createTikTokDriver } from '../dist/tiktok.js'
import { connection, createFetchMock, emptyResponse, formParams, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000
const RFC_VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
const RFC_CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
const CLIENT_KEY = 'tt-client-key'
const CLIENT_SECRET = 'tt-client-secret'

function createDriver(fetch, extra = {}) {
  return createTikTokDriver({ clientKey: CLIENT_KEY, clientSecret: CLIENT_SECRET, fetch, now: () => NOW, ...extra })
}

// 1. Factory validation, metadata, capability gate
assert.throws(
  () => createTikTokDriver({ clientKey: '', clientSecret: CLIENT_SECRET }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'tiktok'
)
const metadataDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
assert.equal(metadataDriver.id, 'tiktok')
assert.deepEqual(metadataDriver.authKinds, ['oauth2_pkce'])
assert.deepEqual(metadataDriver.allowedHosts, ['www.tiktok.com', 'open.tiktokapis.com'])
assert.deepEqual(metadataDriver.getCapabilities(), getConnectorCapabilities('tiktok'))
assert.equal(metadataDriver.getCapabilities().publishPost, false)
assert.equal(metadataDriver.getCapabilities().webhooks, false)
assert.equal(metadataDriver.verifyWebhook, undefined)

const gatedFetch = createFetchMock(() => jsonResponse({}))
const gatedDriver = createDriver(gatedFetch.fetch)
await assert.rejects(
  () =>
    gatedDriver.request({
      connection: connection('tiktok', 'tt-acc'),
      path: '/post/publish/video/init/',
      method: 'POST'
    }),
  err => err instanceof ConnectorError && err.code === 'connector.unsupported' && err.providerId === 'tiktok'
)
assert.equal(gatedFetch.calls.length, 0)

const enabledFetch = createFetchMock(() =>
  jsonResponse({ data: { publish_id: 'p-1' }, error: { code: 'ok', message: '', log_id: '' } })
)
const enabledDriver = createDriver(enabledFetch.fetch, { enableContentPosting: true })
assert.equal(enabledDriver.getCapabilities().publishPost, true)
assert.equal(enabledDriver.getCapabilities().publishMedia, true)
assert.equal(enabledDriver.getCapabilities().webhooks, false)
const publishResult = await enabledDriver.request({
  connection: connection('tiktok', 'tt-acc'),
  path: '/post/publish/video/init/',
  method: 'POST',
  body: { post_info: { title: 'hello' } }
})
assert.deepEqual(publishResult.data, { publish_id: 'p-1' })
assert.equal(enabledFetch.calls[0].method, 'POST')
assert.equal(enabledFetch.calls[0].headers.authorization, 'Bearer tt-acc')

// 2. Authorize URL requires PKCE, default minimal scope and comma separator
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
assert.equal(authorize.origin, 'https://www.tiktok.com')
assert.equal(authorize.pathname, '/v2/auth/authorize/')
assert.equal(authorize.searchParams.get('client_key'), CLIENT_KEY)
assert.equal(authorize.searchParams.has('client_id'), false)
assert.equal(authorize.searchParams.get('redirect_uri'), 'https://app.example.test/cb')
assert.equal(authorize.searchParams.get('response_type'), 'code')
assert.equal(authorize.searchParams.get('state'), 'state-1')
assert.equal(authorize.searchParams.get('scope'), 'user.info.basic')
assert.equal(authorize.searchParams.get('code_challenge'), RFC_CHALLENGE)
assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256')

const scopedAuthorize = new URL(
  await metadataDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/cb',
    state: 'state-2',
    scopes: ['user.info.basic', 'video.list'],
    codeChallenge: RFC_CHALLENGE
  })
)
assert.equal(scopedAuthorize.searchParams.get('scope'), 'user.info.basic,video.list')

// 3. Code exchange
await assert.rejects(
  () => metadataDriver.exchangeCode({ code: 'code-1', redirectUri: 'https://app.example.test/cb' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
const exchangeMock = createFetchMock(() =>
  jsonResponse({
    access_token: 'tt-acc',
    refresh_token: 'tt-ref',
    token_type: 'Bearer',
    expires_in: 86400,
    refresh_expires_in: 31536000,
    scope: 'user.info.basic,video.list'
  })
)
const exchangeDriver = createDriver(exchangeMock.fetch)
const exchanged = await exchangeDriver.exchangeCode({
  code: 'code-1',
  redirectUri: 'https://app.example.test/cb',
  codeVerifier: RFC_VERIFIER
})
assert.equal(exchangeMock.calls[0].parsedUrl.origin, 'https://open.tiktokapis.com')
assert.equal(exchangeMock.calls[0].parsedUrl.pathname, '/v2/oauth/token/')
assert.equal(exchangeMock.calls[0].method, 'POST')
assert.equal(exchangeMock.calls[0].headers['content-type'], 'application/x-www-form-urlencoded')
const exchangeForm = formParams(exchangeMock.calls[0])
assert.equal(exchangeForm.get('client_key'), CLIENT_KEY)
assert.equal(exchangeForm.get('client_secret'), CLIENT_SECRET)
assert.equal(exchangeForm.get('code'), 'code-1')
assert.equal(exchangeForm.get('grant_type'), 'authorization_code')
assert.equal(exchangeForm.get('redirect_uri'), 'https://app.example.test/cb')
assert.equal(exchangeForm.get('code_verifier'), RFC_VERIFIER)
assert.deepEqual(exchanged, {
  accessToken: 'tt-acc',
  refreshToken: 'tt-ref',
  tokenType: 'Bearer',
  scopes: ['user.info.basic', 'video.list'],
  expiresAt: new Date(NOW + 86400 * 1000).toISOString(),
  refreshExpiresAt: new Date(NOW + 31536000 * 1000).toISOString()
})

// 4. Refresh
const refreshMock = createFetchMock(() => jsonResponse({ access_token: 'tt-acc-2', expires_in: 86400 }))
const refreshDriver = createDriver(refreshMock.fetch)
const refreshed = await refreshDriver.refreshTokens({ accessToken: 'tt-acc', refreshToken: 'tt-ref' })
assert.equal(refreshMock.calls[0].parsedUrl.pathname, '/v2/oauth/token/')
const refreshForm = formParams(refreshMock.calls[0])
assert.equal(refreshForm.get('client_key'), CLIENT_KEY)
assert.equal(refreshForm.get('client_secret'), CLIENT_SECRET)
assert.equal(refreshForm.get('grant_type'), 'refresh_token')
assert.equal(refreshForm.get('refresh_token'), 'tt-ref')
assert.equal(refreshed.accessToken, 'tt-acc-2')
assert.equal(refreshed.refreshToken, 'tt-ref')

await assert.rejects(
  () => refreshDriver.refreshTokens({ accessToken: 'tt-acc' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed'
)
const refreshFailDriver = createDriver(createFetchMock(() => jsonResponse({ error: 'invalid_grant' }, 401)).fetch)
await assert.rejects(
  () => refreshFailDriver.refreshTokens({ accessToken: 'tt-acc', refreshToken: 'tt-ref' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed' && err.providerId === 'tiktok'
)

// 5. Revoke
const revokeMock = createFetchMock(() => emptyResponse(204))
const revokeDriver = createDriver(revokeMock.fetch)
await revokeDriver.revoke(connection('tiktok', 'tt-acc'))
assert.equal(revokeMock.calls[0].parsedUrl.origin, 'https://open.tiktokapis.com')
assert.equal(revokeMock.calls[0].parsedUrl.pathname, '/v2/oauth/revoke/')
assert.equal(revokeMock.calls[0].method, 'POST')
assert.equal(revokeMock.calls[0].headers['content-type'], 'application/x-www-form-urlencoded')
const revokeForm = formParams(revokeMock.calls[0])
assert.equal(revokeForm.get('client_key'), CLIENT_KEY)
assert.equal(revokeForm.get('client_secret'), CLIENT_SECRET)
assert.equal(revokeForm.get('token'), 'tt-acc')

// 6. Profile and envelope error mapping
const profileMock = createFetchMock(() =>
  jsonResponse({
    data: { user: { open_id: 'tt-open-1', display_name: 'TT Name', username: 'ttuser' } },
    error: { code: 'ok', message: '', log_id: '' }
  })
)
const profileDriver = createDriver(profileMock.fetch)
const profile = await profileDriver.getProfile('tt-acc')
assert.equal(profileMock.calls[0].parsedUrl.origin, 'https://open.tiktokapis.com')
assert.equal(profileMock.calls[0].parsedUrl.pathname, '/v2/user/info/')
assert.equal(profileMock.calls[0].method, 'GET')
assert.equal(profileMock.calls[0].headers.authorization, 'Bearer tt-acc')
assert.match(profileMock.calls[0].parsedUrl.searchParams.get('fields'), /display_name/)
assert.match(profileMock.calls[0].parsedUrl.searchParams.get('fields'), /username/)
assert.deepEqual(profile, { id: 'tt-open-1', name: 'TT Name', username: 'ttuser' })

const profileErrorDriver = createDriver(
  createFetchMock(() =>
    jsonResponse({ error: { code: 'invalid_token', message: 'Access token is invalid', log_id: 'x' } })
  ).fetch
)
await assert.rejects(
  () => profileErrorDriver.getProfile('tt-acc'),
  err => err instanceof ConnectorError && err.code === 'connector.provider_error' && err.message === 'Access token is invalid'
)
const profileMissingDriver = createDriver(
  createFetchMock(() => jsonResponse({ data: { user: {} }, error: { code: 'ok' } })).fetch
)
await assert.rejects(
  () => profileMissingDriver.getProfile('tt-acc'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)

// 7. Generic request, path validation, envelope errors
const requestMock = createFetchMock(() =>
  jsonResponse({ data: { videos: [{ id: 'v-1' }] }, error: { code: 'ok', message: '', log_id: '' } })
)
const requestDriver = createDriver(requestMock.fetch)
const requestResult = await requestDriver.request({
  connection: connection('tiktok', 'tt-acc'),
  path: '/video/list/',
  method: 'POST',
  query: { fields: 'id,title' },
  body: { max_count: 10 }
})
assert.deepEqual(requestResult.data, { videos: [{ id: 'v-1' }] })
assert.equal(requestMock.calls[0].parsedUrl.pathname, '/v2/video/list/')
assert.equal(requestMock.calls[0].method, 'POST')
assert.equal(requestMock.calls[0].headers.authorization, 'Bearer tt-acc')
assert.equal(requestMock.calls[0].parsedUrl.searchParams.get('fields'), 'id,title')
assert.equal(requestMock.calls[0].headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(requestMock.calls[0]), { max_count: 10 })

const badPathMock = createFetchMock(() => jsonResponse({}))
const badPathDriver = createDriver(badPathMock.fetch)
for (const path of ['no-slash', '//evil.test/x', '/../x', '/x?y=1', '/x#y', '/x\\y']) {
  await assert.rejects(
    () => badPathDriver.request({ connection: connection('tiktok', 'tt-acc'), path }),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
}
assert.equal(badPathMock.calls.length, 0)

const envelopeErrorDriver = createDriver(
  createFetchMock(() => jsonResponse({ data: {}, error: { code: 'rate_limit_exceeded', message: 'Slow down' } })).fetch
)
await assert.rejects(
  () => envelopeErrorDriver.request({ connection: connection('tiktok', 'tt-acc'), path: '/video/list/' }),
  err => err instanceof ConnectorError && err.code === 'connector.provider_error' && err.message === 'Slow down'
)

console.log('connectors tiktok: all assertions passed')
