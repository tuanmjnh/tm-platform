import assert from 'node:assert/strict'
import { ConnectorError } from '../dist/index.js'
import {
  basicAuthorizationHeader,
  buildOAuthAuthorizeUrl,
  createCodeChallenge,
  createCodeVerifier,
  createOAuthStateStore,
  createPkcePair,
  normalizeOAuthTokens,
  requestOAuthToken,
  resolveOAuthCodeChallenge,
  revokeOAuthToken
} from '../dist/oauth.js'
import { createFetchMock, emptyResponse, formParams, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000

// 1. State store: issue, single-use consume, metadata, TTL, eviction
let now = NOW
const store = createOAuthStateStore({ ttlMs: 1000, maxEntries: 2, now: () => now })
const first = store.issue({ metadata: { userId: 'u1' } })
assert.equal(first.expiresAt, new Date(NOW + 1000).toISOString())
assert.deepEqual(first.metadata, { userId: 'u1' })
assert.equal(store.has(first.state), true)
assert.equal(store.size(), 1)
const consumed = store.consume(first.state)
assert.equal(consumed.state, first.state)
assert.deepEqual(consumed.metadata, { userId: 'u1' })
assert.equal(store.consume(first.state), undefined, 'state must be single-use')
assert.equal(store.has(first.state), false)

const expiring = store.issue({ state: 'state-expiring' })
assert.equal(store.has(expiring.state), true)
now += 1000
assert.equal(store.has(expiring.state), false)
assert.equal(store.consume(expiring.state), undefined)
assert.equal(store.size(), 0)

const second = store.issue({ state: 'state-2' })
const third = store.issue({ state: 'state-3' })
assert.equal(store.size(), 2)
store.issue({ state: 'state-4' })
assert.equal(store.size(), 2, 'maxEntries must evict the oldest record')
assert.equal(store.has(second.state), false)
assert.equal(store.has(third.state), true)
assert.equal(store.has('state-4'), true)
assert.throws(
  () => store.issue({ state: 'state-4' }),
  err => err instanceof ConnectorError && err.code === 'connector.state_invalid'
)
assert.throws(
  () => store.issue({ state: '' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
store.clear()
assert.equal(store.size(), 0)

// 2. PKCE (RFC 7636 appendix B vector)
const RFC_VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
const RFC_CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
assert.equal(await createCodeChallenge(RFC_VERIFIER), RFC_CHALLENGE)
await assert.rejects(
  () => createCodeChallenge('too-short'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
await assert.rejects(
  () => createCodeChallenge('!'.repeat(43)),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
const verifier = createCodeVerifier()
assert.match(verifier, /^[A-Za-z0-9._~-]{43,128}$/)
const pair = await createPkcePair()
assert.equal(pair.codeChallengeMethod, 'S256')
assert.match(pair.codeVerifier, /^[A-Za-z0-9._~-]{43,128}$/)
assert.equal(pair.codeChallenge, await createCodeChallenge(pair.codeVerifier))

assert.equal(await resolveOAuthCodeChallenge({ codeVerifier: RFC_VERIFIER }), RFC_CHALLENGE)
assert.equal(await resolveOAuthCodeChallenge({ codeChallenge: RFC_CHALLENGE }), RFC_CHALLENGE)
assert.equal(await resolveOAuthCodeChallenge({}), undefined)
await assert.rejects(
  () => resolveOAuthCodeChallenge({}, { required: true, providerId: 'tiktok' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'tiktok'
)
await assert.rejects(
  () => resolveOAuthCodeChallenge({ codeChallenge: 'bad challenge' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)

// 3. Authorize URL builder
const authorize = new URL(
  buildOAuthAuthorizeUrl({
    providerId: 'github',
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    allowedHosts: ['github.com'],
    clientId: 'client-1',
    redirectUri: 'https://app.example.test/callback',
    state: 'state-1',
    scopes: ['repo', 'read:user'],
    codeChallenge: RFC_CHALLENGE,
    extraParams: { login: 'octocat', ignored: undefined }
  })
)
assert.equal(authorize.origin, 'https://github.com')
assert.equal(authorize.pathname, '/login/oauth/authorize')
assert.equal(authorize.searchParams.get('client_id'), 'client-1')
assert.equal(authorize.searchParams.get('redirect_uri'), 'https://app.example.test/callback')
assert.equal(authorize.searchParams.get('response_type'), 'code')
assert.equal(authorize.searchParams.get('state'), 'state-1')
assert.equal(authorize.searchParams.get('scope'), 'repo read:user')
assert.equal(authorize.searchParams.get('code_challenge'), RFC_CHALLENGE)
assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256')
assert.equal(authorize.searchParams.get('login'), 'octocat')
assert.equal(authorize.searchParams.has('ignored'), false)

const customAuthorize = new URL(
  buildOAuthAuthorizeUrl({
    providerId: 'facebook',
    authorizeUrl: 'https://www.facebook.com/v27.0/dialog/oauth',
    allowedHosts: ['www.facebook.com'],
    clientId: 'app-1',
    clientIdParam: 'app_id',
    includeResponseType: false,
    redirectUri: 'https://app.example.test/callback',
    state: 'state-2',
    scopes: ['public_profile', 'pages_manage_posts'],
    scopeSeparator: ','
  })
)
assert.equal(customAuthorize.searchParams.get('app_id'), 'app-1')
assert.equal(customAuthorize.searchParams.has('client_id'), false)
assert.equal(customAuthorize.searchParams.has('response_type'), false)
assert.equal(customAuthorize.searchParams.get('scope'), 'public_profile,pages_manage_posts')

assert.throws(
  () =>
    buildOAuthAuthorizeUrl({
      authorizeUrl: 'https://evil.test/authorize',
      allowedHosts: ['github.com'],
      clientId: 'c',
      redirectUri: 'https://app.example.test/cb',
      state: 's'
    }),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
assert.throws(
  () =>
    buildOAuthAuthorizeUrl({
      authorizeUrl: 'http://github.com/login/oauth/authorize',
      allowedHosts: ['github.com'],
      clientId: 'c',
      redirectUri: 'https://app.example.test/cb',
      state: 's'
    }),
  err => err instanceof ConnectorError && err.code === 'connector.host_blocked'
)
for (const missing of [
  { clientId: '', redirectUri: 'https://app.example.test/cb', state: 's' },
  { clientId: 'c', redirectUri: '', state: 's' },
  { clientId: 'c', redirectUri: 'https://app.example.test/cb', state: '' }
]) {
  assert.throws(
    () =>
      buildOAuthAuthorizeUrl({
        authorizeUrl: 'https://github.com/login/oauth/authorize',
        allowedHosts: ['github.com'],
        ...missing
      }),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
}

// 4. Basic authorization header
assert.equal(
  basicAuthorizationHeader('client-id', 'client-secret'),
  `Basic ${Buffer.from('client-id:client-secret').toString('base64')}`
)

// 5. Token normalization
const normalized = normalizeOAuthTokens(
  {
    access_token: 'acc-1',
    refresh_token: 'ref-1',
    token_type: 'bearer',
    scope: 'read write',
    expires_in: 3600,
    refresh_expires_in: 86400
  },
  NOW
)
assert.deepEqual(normalized, {
  accessToken: 'acc-1',
  refreshToken: 'ref-1',
  tokenType: 'bearer',
  scopes: ['read', 'write'],
  expiresAt: new Date(NOW + 3600 * 1000).toISOString(),
  refreshExpiresAt: new Date(NOW + 86400 * 1000).toISOString()
})
const arrayScopes = normalizeOAuthTokens({ access_token: 'a', scope: ['one', 'two'], expires_in: 0 }, NOW)
assert.deepEqual(arrayScopes, { accessToken: 'a', scopes: ['one', 'two'] })
assert.throws(
  () => normalizeOAuthTokens({}, NOW),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)

// 6. Token request: form body client auth, response parsing
const formMock = createFetchMock(() =>
  jsonResponse({
    access_token: 'acc-1',
    refresh_token: 'ref-1',
    token_type: 'bearer',
    scope: 'read write',
    expires_in: 3600,
    refresh_expires_in: 86400
  })
)
const formResult = await requestOAuthToken({
  providerId: 'test',
  allowedHosts: ['oauth.example.test'],
  url: 'https://oauth.example.test/token',
  form: { code: 'code-1', grant_type: 'authorization_code' },
  clientId: 'client-1',
  clientSecret: 'secret-1',
  clientAuth: 'body',
  fetch: formMock.fetch,
  now: () => NOW
})
assert.equal(formMock.calls.length, 1)
assert.equal(formMock.calls[0].parsedUrl.href, 'https://oauth.example.test/token')
assert.equal(formMock.calls[0].method, 'POST')
assert.equal(formMock.calls[0].headers['content-type'], 'application/x-www-form-urlencoded')
assert.equal(formMock.calls[0].headers.accept, 'application/json')
const formBody = formParams(formMock.calls[0])
assert.equal(formBody.get('code'), 'code-1')
assert.equal(formBody.get('grant_type'), 'authorization_code')
assert.equal(formBody.get('client_id'), 'client-1')
assert.equal(formBody.get('client_secret'), 'secret-1')
assert.equal(formResult.tokens.accessToken, 'acc-1')
assert.equal(formResult.tokens.refreshToken, 'ref-1')
assert.equal(formResult.tokens.expiresAt, new Date(NOW + 3600 * 1000).toISOString())
assert.equal(formResult.raw.access_token, 'acc-1')

// 7. Token request: Basic auth, GET query, and provider error mapping
const basicMock = createFetchMock(() => jsonResponse({ access_token: 'acc-basic' }))
const basicResult = await requestOAuthToken({
  providerId: 'test',
  allowedHosts: ['oauth.example.test'],
  url: 'https://oauth.example.test/token',
  form: { code: 'code-2' },
  clientId: 'client-1',
  clientSecret: 'secret-1',
  clientAuth: 'basic',
  fetch: basicMock.fetch
})
assert.equal(basicMock.calls[0].headers.authorization, basicAuthorizationHeader('client-1', 'secret-1'))
assert.equal(formParams(basicMock.calls[0]).has('client_secret'), false)
assert.equal(basicResult.tokens.expiresAt, undefined)

const queryMock = createFetchMock(() => jsonResponse({ access_token: 'acc-get' }))
const queryResult = await requestOAuthToken({
  providerId: 'test',
  allowedHosts: ['oauth.example.test'],
  url: 'https://oauth.example.test/token',
  method: 'GET',
  query: { grant_type: 'fb_exchange_token', client_id: 'client-1' },
  fetch: queryMock.fetch
})
assert.equal(queryMock.calls[0].method, 'GET')
assert.equal(queryMock.calls[0].body, undefined)
assert.equal(queryMock.calls[0].parsedUrl.searchParams.get('grant_type'), 'fb_exchange_token')
assert.equal(queryMock.calls[0].parsedUrl.searchParams.get('client_id'), 'client-1')
assert.equal(queryResult.tokens.accessToken, 'acc-get')

const grantErrorMock = createFetchMock(() => jsonResponse({ error: 'invalid_grant', error_description: 'bad code' }))
await assert.rejects(
  () =>
    requestOAuthToken({
      providerId: 'test',
      allowedHosts: ['oauth.example.test'],
      url: 'https://oauth.example.test/token',
      form: { code: 'bad' },
      fetch: grantErrorMock.fetch
    }),
  err => err instanceof ConnectorError && err.code === 'connector.auth_failed' && err.providerId === 'test'
)
const grantError400Mock = createFetchMock(() =>
  jsonResponse({ error: 'invalid_grant', error_description: 'bad code' }, 400)
)
await assert.rejects(
  () =>
    requestOAuthToken({
      providerId: 'test',
      allowedHosts: ['oauth.example.test'],
      url: 'https://oauth.example.test/token',
      form: { code: 'bad' },
      fetch: grantError400Mock.fetch
    }),
  err =>
    err instanceof ConnectorError &&
    err.code === 'connector.auth_failed' &&
    err.status === 400 &&
    err.providerId === 'test'
)
const unavailableMock = createFetchMock(() => jsonResponse({}, 503, { 'retry-after': '2' }))
await assert.rejects(
  () =>
    requestOAuthToken({
      providerId: 'test',
      allowedHosts: ['oauth.example.test'],
      url: 'https://oauth.example.test/token',
      form: { code: 'x' },
      fetch: unavailableMock.fetch,
      now: () => NOW
    }),
  err =>
    err instanceof ConnectorError &&
    err.code === 'connector.provider_unavailable' &&
    err.status === 503 &&
    err.retryable === true &&
    err.retryAfterMs === 2000
)
const serverErrorMock = createFetchMock(() => jsonResponse({ error: 'server_error' }))
await assert.rejects(
  () =>
    requestOAuthToken({
      providerId: 'test',
      allowedHosts: ['oauth.example.test'],
      url: 'https://oauth.example.test/token',
      form: { code: 'x' },
      fetch: serverErrorMock.fetch
    }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)
const arrayMock = createFetchMock(() => jsonResponse([]))
await assert.rejects(
  () =>
    requestOAuthToken({
      allowedHosts: ['oauth.example.test'],
      url: 'https://oauth.example.test/token',
      form: { code: 'x' },
      fetch: arrayMock.fetch
    }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response'
)
await assert.rejects(
  () =>
    requestOAuthToken({
      allowedHosts: [],
      url: 'https://oauth.example.test/token',
      fetch: formMock.fetch
    }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)
await assert.rejects(
  () =>
    requestOAuthToken({
      allowedHosts: ['oauth.example.test'],
      url: 'https://oauth.example.test/token',
      form: {},
      clientAuth: 'basic',
      fetch: formMock.fetch
    }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request'
)

// 8. Revoke
const revokeMock = createFetchMock(() => emptyResponse(204))
await revokeOAuthToken({
  providerId: 'test',
  allowedHosts: ['api.example.test'],
  url: 'https://api.example.test/revoke',
  method: 'DELETE',
  clientAuth: 'basic',
  clientId: 'client-1',
  clientSecret: 'secret-1',
  body: { access_token: 'acc-1' },
  fetch: revokeMock.fetch
})
assert.equal(revokeMock.calls.length, 1)
assert.equal(revokeMock.calls[0].method, 'DELETE')
assert.equal(revokeMock.calls[0].headers.authorization, basicAuthorizationHeader('client-1', 'secret-1'))
assert.equal(revokeMock.calls[0].headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(revokeMock.calls[0]), { access_token: 'acc-1' })

console.log('connectors oauth: all assertions passed')
