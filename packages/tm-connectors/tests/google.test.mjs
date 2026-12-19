import assert from 'node:assert/strict'
import { createPublicKey, createSign, generateKeyPairSync } from 'node:crypto'
import { ConnectorError, verifyRs256Jwk } from '../dist/index.js'
import { createGoogleDriver, GOOGLE_SCOPES } from '../dist/google.js'
import { createFetchMock, formParams, jsonResponse } from './helpers.mjs'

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

assert.equal(GOOGLE_SCOPES.gmailReadonly, 'https://www.googleapis.com/auth/gmail.readonly')
assert.equal(GOOGLE_SCOPES.driveFile, 'https://www.googleapis.com/auth/drive.file')
assert.equal(GOOGLE_SCOPES.youtubeReadonly, 'https://www.googleapis.com/auth/youtube.readonly')
assert.equal(GOOGLE_SCOPES.openid, 'openid')

function createDriver(fetch, extra = {}) {
  return createGoogleDriver({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, fetch, now: () => NOW, ...extra })
}

// 2. Authorize URL: OAuth defaults, PKCE, OIDC, extra params, rejections
{
  const driver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
  const url = new URL(await driver.buildAuthorizeUrl({
    redirectUri: 'https://app.example/cb',
    state: 'st-1',
    scopes: ['openid', 'email']
  }))
  assert.equal(`${url.origin}${url.pathname}`, 'https://accounts.google.com/o/oauth2/v2/auth')
  assert.equal(url.searchParams.get('client_id'), CLIENT_ID)
  assert.equal(url.searchParams.get('response_type'), 'code')
  assert.equal(url.searchParams.get('state'), 'st-1')
  assert.equal(url.searchParams.get('scope'), 'openid email')
  assert.equal(url.searchParams.get('access_type'), 'offline')
  assert.equal(url.searchParams.get('include_granted_scopes'), 'true')
  assert.equal(url.searchParams.has('prompt'), false)

  const pkceUrl = new URL(await driver.buildAuthorizeUrl({
    redirectUri: 'https://app.example/cb',
    state: 'st-2',
    authKind: 'oauth2_pkce',
    scopes: ['openid'],
    codeChallenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    prompt: 'consent',
    loginHint: 'user@example.com',
    hd: 'example.com',
    nonce: 'n-1',
    extraParams: { custom: 'v', dropped: undefined }
  }))
  assert.equal(pkceUrl.searchParams.get('code_challenge'), 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')
  assert.equal(pkceUrl.searchParams.get('code_challenge_method'), 'S256')
  assert.equal(pkceUrl.searchParams.get('prompt'), 'consent')
  assert.equal(pkceUrl.searchParams.get('login_hint'), 'user@example.com')
  assert.equal(pkceUrl.searchParams.get('hd'), 'example.com')
  assert.equal(pkceUrl.searchParams.get('nonce'), 'n-1')
  assert.equal(pkceUrl.searchParams.get('custom'), 'v')
  assert.equal(pkceUrl.searchParams.has('dropped'), false)

  const oidcUrl = new URL(await driver.buildAuthorizeUrl({
    redirectUri: 'https://app.example/cb',
    state: 'st-3',
    authKind: 'oidc'
  }))
  assert.equal(oidcUrl.searchParams.get('scope'), 'openid email profile')

  for (const authKind of ['service_account', 'static_token', 'app_installation']) {
    await assert.rejects(
      driver.buildAuthorizeUrl({ redirectUri: 'https://app.example/cb', state: 'x', authKind, scopes: ['openid'] }),
      (err) => err instanceof ConnectorError && err.code === 'connector.unsupported'
    )
  }
  await assert.rejects(
    driver.buildAuthorizeUrl({ redirectUri: 'https://app.example/cb', state: 'x', authKind: 'oauth2_pkce', scopes: ['openid'] }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
  await assert.rejects(
    driver.buildAuthorizeUrl({ redirectUri: 'https://app.example/cb', state: 'x', scopes: [] }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
}

// 3. Code exchange and refresh
{
  const mock = createFetchMock((call) => {
    if (call.url.startsWith('https://oauth2.googleapis.com/token')) {
      return jsonResponse({
        access_token: 'at-1',
        refresh_token: 'rt-1',
        id_token: 'id-1',
        token_type: 'Bearer',
        expires_in: 3600,
        scope: 'openid email'
      })
    }
    return jsonResponse({})
  })
  const driver = createDriver(mock.fetch)
  const tokens = await driver.exchangeCode({
    code: 'code-1',
    redirectUri: 'https://app.example/cb',
    codeVerifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
  })
  assert.equal(tokens.accessToken, 'at-1')
  assert.equal(tokens.refreshToken, 'rt-1')
  assert.equal(tokens.idToken, 'id-1')
  assert.equal(tokens.expiresAt, new Date(NOW + 3600_000).toISOString())
  const form = formParams(mock.calls[0])
  assert.equal(form.get('grant_type'), 'authorization_code')
  assert.equal(form.get('client_id'), CLIENT_ID)
  assert.equal(form.get('client_secret'), CLIENT_SECRET)
  assert.equal(form.get('code'), 'code-1')
  assert.equal(form.get('redirect_uri'), 'https://app.example/cb')
  assert.equal(form.get('code_verifier'), 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')

  const refreshMock = createFetchMock(() => jsonResponse({ access_token: 'at-2', expires_in: 3600 }))
  const refreshed = await createDriver(refreshMock.fetch).refreshTokens({
    accessToken: 'at-1',
    refreshToken: 'rt-1',
    idToken: 'id-1'
  })
  assert.equal(refreshed.accessToken, 'at-2')
  assert.equal(refreshed.refreshToken, 'rt-1')
  assert.equal(refreshed.idToken, 'id-1')
  assert.equal(formParams(refreshMock.calls[0]).get('grant_type'), 'refresh_token')

  await assert.rejects(
    createDriver(createFetchMock(() => jsonResponse({})).fetch).refreshTokens({ accessToken: 'at' }),
    (err) => err instanceof ConnectorError && err.code === 'connector.refresh_failed'
  )
}

// 4. Revoke prefers the refresh token
{
  const mock = createFetchMock(() => jsonResponse({}))
  await createDriver(mock.fetch).revoke({
    provider: 'google',
    externalAccountId: 'sub-1',
    connectedAt: '2026-12-19T00:00:00.000Z',
    tokens: { accessToken: 'at-1', refreshToken: 'rt-1' }
  })
  assert.equal(mock.calls[0].url, 'https://oauth2.googleapis.com/revoke')
  assert.equal(formParams(mock.calls[0]).get('token'), 'rt-1')

  const accessOnly = createFetchMock(() => jsonResponse({}))
  await createDriver(accessOnly.fetch).revoke({
    provider: 'google',
    externalAccountId: 'sub-1',
    connectedAt: '2026-12-19T00:00:00.000Z',
    tokens: { accessToken: 'at-2' }
  })
  assert.equal(formParams(accessOnly.calls[0]).get('token'), 'at-2')
}

// 5. Profile via UserInfo
{
  const mock = createFetchMock(() => jsonResponse({ sub: 'sub-1', name: 'Ada', email: 'ada@example.com' }))
  const profile = await createDriver(mock.fetch).getProfile('at-1')
  assert.deepEqual(profile, { id: 'sub-1', name: 'Ada', username: 'ada@example.com' })
  assert.equal(mock.calls[0].url, 'https://openidconnect.googleapis.com/v1/userinfo')
  assert.equal(mock.calls[0].headers.authorization, 'Bearer at-1')

  const nameless = createFetchMock(() => jsonResponse({ sub: 'sub-2', email: 'b@example.com' }))
  assert.deepEqual(await createDriver(nameless.fetch).getProfile('at'), {
    id: 'sub-2',
    name: 'b@example.com',
    username: 'b@example.com'
  })

  await assert.rejects(
    createDriver(createFetchMock(() => jsonResponse({ email: 'x@example.com' })).fetch).getProfile('at'),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_response'
  )
}

// 6. Requests across API bases
{
  const conn = {
    provider: 'google',
    externalAccountId: 'sub-1',
    connectedAt: '2026-12-19T00:00:00.000Z',
    tokens: { accessToken: 'at-1' }
  }
  const mock = createFetchMock(() => jsonResponse({ messages: [] }))
  const driver = createDriver(mock.fetch)
  const data = await driver.request({
    connection: conn,
    baseUrl: 'gmail',
    path: '/users/me/messages',
    query: { maxResults: 5, labelIds: ['INBOX'] }
  })
  assert.deepEqual(data, { messages: [] })
  assert.equal(mock.calls[0].url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&labelIds=INBOX')
  assert.equal(mock.calls[0].headers.authorization, 'Bearer at-1')

  const postMock = createFetchMock(() => jsonResponse({ id: 'evt-1' }))
  await createDriver(postMock.fetch).request({
    connection: conn,
    baseUrl: 'calendar',
    path: '/calendars/primary/events',
    method: 'POST',
    body: { summary: 'Sync' }
  })
  assert.equal(postMock.calls[0].method, 'POST')
  assert.deepEqual(JSON.parse(postMock.calls[0].body), { summary: 'Sync' })
  assert.equal(postMock.calls[0].headers['content-type'], 'application/json')

  for (const baseUrl of [undefined, 'https://evil.example', 'cloud']) {
    await assert.rejects(
      driver.request({ connection: conn, baseUrl, path: '/x' }),
      (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
    )
  }
  await assert.rejects(
    driver.request({ connection: conn, baseUrl: 'drive', path: '/../secret' }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )

  const limited = createDriver(createFetchMock(() => jsonResponse({}, 429, { 'retry-after': '2' })).fetch)
  await assert.rejects(
    limited.request({ connection: conn, baseUrl: 'youtube', path: '/search' }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.rate_limited' &&
      err.retryable === true &&
      err.retryAfterMs === 2000
  )

  const down = createDriver(createFetchMock(() => jsonResponse({}, 503)).fetch)
  await assert.rejects(
    down.request({ connection: conn, baseUrl: 'people', path: '/people/me' }),
    (err) => err instanceof ConnectorError && err.code === 'connector.provider_unavailable'
  )
}

console.log('google: all assertions passed')
