import assert from 'node:assert/strict'
import { createPrivateKey, createPublicKey, createSign, createVerify, generateKeyPairSync } from 'node:crypto'
import { ConnectorError, verifyRs256Jwk } from '../dist/index.js'
import { createGoogleDriver, createGoogleServiceAccountJwt, GOOGLE_SCOPES, verifyGoogleIdToken } from '../dist/google.js'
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

  const rotatedRefreshMock = createFetchMock(() =>
    jsonResponse({ access_token: 'at-3', expires_in: 3600, id_token: 'id-2' })
  )
  const rotated = await createDriver(rotatedRefreshMock.fetch).refreshTokens({
    accessToken: 'at-1',
    refreshToken: 'rt-1',
    idToken: 'id-1'
  })
  assert.equal(rotated.idToken, 'id-2')

  const freshIdTokenMock = createFetchMock(() => jsonResponse({ access_token: 'at-4', id_token: 'id-3' }))
  const freshIdToken = await createDriver(freshIdTokenMock.fetch).refreshTokens({
    accessToken: 'at-1',
    refreshToken: 'rt-1'
  })
  assert.equal(freshIdToken.idToken, 'id-3')

  const exchangeRejected = createDriver(
    createFetchMock(() => jsonResponse({ error: 'invalid_grant', error_description: 'bad code' }, 400)).fetch
  )
  await assert.rejects(
    exchangeRejected.exchangeCode({ code: 'bad', redirectUri: 'https://app.example/cb' }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.auth_failed' &&
      err.status === 400 &&
      err.providerId === 'google'
  )

  const limitedRefresh = createFetchMock(() => jsonResponse({ error: 'rate_limit_exceeded' }, 429, { 'retry-after': '3' }))
  await assert.rejects(
    createDriver(limitedRefresh.fetch).refreshTokens({ accessToken: 'at-1', refreshToken: 'rt-1' }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.rate_limited' &&
      err.status === 429 &&
      err.retryable === true &&
      err.retryAfterMs === 3000
  )

  const unavailableRefresh = createFetchMock(() => jsonResponse({}, 503))
  await assert.rejects(
    createDriver(unavailableRefresh.fetch).refreshTokens({ accessToken: 'at-1', refreshToken: 'rt-1' }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.provider_unavailable' &&
      err.status === 503 &&
      err.retryable === true
  )

  const rejectedRefresh = createFetchMock(() => jsonResponse({ error: 'invalid_grant' }, 400))
  await assert.rejects(
    createDriver(rejectedRefresh.fetch).refreshTokens({ accessToken: 'at-1', refreshToken: 'rt-1' }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.refresh_failed' &&
      err.status === 400 &&
      err.cause instanceof ConnectorError &&
      err.cause.code === 'connector.auth_failed'
  )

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

const SA_EMAIL = 'svc@project.iam.gserviceaccount.com'

// 7. Service-account JWT
{
  const SA_SCOPES = ['https://www.googleapis.com/auth/drive.file']
  const saNowSeconds = Math.floor(NOW / 1000)
  function verifyJwt(jwt, keyPem = publicKey) {
    const parts = jwt.split('.')
    const verifier = createVerify('RSA-SHA256')
    verifier.update(`${parts[0]}.${parts[1]}`)
    verifier.end()
    return verifier.verify(keyPem, Buffer.from(parts[2], 'base64url'))
  }

  const jwt = await createGoogleServiceAccountJwt({
    serviceAccountEmail: SA_EMAIL,
    privateKeyPem: privateKey,
    privateKeyId: 'key-1',
    scopes: SA_SCOPES,
    subject: 'admin@example.com',
    nowSeconds: saNowSeconds
  })
  const [header, payload] = jwt.split('.')
  assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url').toString()), {
    alg: 'RS256',
    typ: 'JWT',
    kid: 'key-1'
  })
  assert.deepEqual(JSON.parse(Buffer.from(payload, 'base64url').toString()), {
    iss: SA_EMAIL,
    scope: SA_SCOPES.join(' '),
    aud: 'https://oauth2.googleapis.com/token',
    iat: saNowSeconds,
    exp: saNowSeconds + 3600,
    sub: 'admin@example.com'
  })
  assert.equal(verifyJwt(jwt), true)

  const noKid = JSON.parse(Buffer.from(
    (await createGoogleServiceAccountJwt({
      serviceAccountEmail: SA_EMAIL,
      privateKeyPem: privateKey,
      scopes: SA_SCOPES,
      nowSeconds: saNowSeconds
    })).split('.')[0],
    'base64url'
  ).toString())
  assert.deepEqual(noKid, { alg: 'RS256', typ: 'JWT' })

  for (const bad of [
    { serviceAccountEmail: '', privateKeyPem: privateKey, scopes: SA_SCOPES },
    { serviceAccountEmail: SA_EMAIL, privateKeyPem: '', scopes: SA_SCOPES },
    { serviceAccountEmail: SA_EMAIL, privateKeyPem: privateKey, scopes: [] }
  ]) {
    await assert.rejects(
      createGoogleServiceAccountJwt(bad),
      (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
    )
  }

  const pkcs1PrivateKey = createPrivateKey(privateKey).export({ type: 'pkcs1', format: 'pem' })
  const pkcs1Jwt = await createGoogleServiceAccountJwt({
    serviceAccountEmail: SA_EMAIL,
    privateKeyPem: pkcs1PrivateKey,
    scopes: SA_SCOPES,
    nowSeconds: saNowSeconds
  })
  assert.equal(verifyJwt(pkcs1Jwt), true)

  const pemBlock = (label, body) => ['-----BEGIN', `${label}-----`, body, `-----END ${label}-----`].join('\n')
  const privateKeyLabel = ['PRIVATE', 'KEY'].join(' ')
  const malformedKeys = [
    'not a pem',
    pemBlock('CERTIFICATE', 'AAAA'),
    pemBlock(privateKeyLabel, '!!!!')
  ]
  for (const privateKeyPem of malformedKeys) {
    await assert.rejects(
      createGoogleServiceAccountJwt({
        serviceAccountEmail: SA_EMAIL,
        privateKeyPem,
        scopes: SA_SCOPES
      }),
      (err) =>
        err instanceof ConnectorError &&
        err.code === 'connector.invalid_request' &&
        err.providerId === 'google' &&
        err.cause instanceof Error
    )
  }
  const malformedKeyDriver = createDriver(createFetchMock(() => jsonResponse({ access_token: 'never' })).fetch, {
    serviceAccountEmail: SA_EMAIL,
    privateKeyPem: malformedKeys[0]
  })
  await assert.rejects(
    malformedKeyDriver.exchangeServiceAccount({ scopes: SA_SCOPES }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )

  // 8. Service-account token exchange
  const mock = createFetchMock(() =>
    jsonResponse({ access_token: 'sa-at', expires_in: 3600, scope: SA_SCOPES.join(' ') })
  )
  const driver = createDriver(mock.fetch, {
    serviceAccountEmail: SA_EMAIL,
    privateKeyPem: privateKey,
    privateKeyId: 'key-1'
  })
  const tokens = await driver.exchangeServiceAccount({ scopes: SA_SCOPES })
  assert.equal(tokens.accessToken, 'sa-at')
  assert.equal(tokens.refreshToken, undefined)
  assert.deepEqual(tokens.scopes, SA_SCOPES)
  const form = formParams(mock.calls[0])
  assert.equal(form.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer')
  assert.equal(verifyJwt(form.get('assertion')), true)

  const scoped = createDriver(createFetchMock(() => jsonResponse({ access_token: 'sa-at2' })).fetch, {
    serviceAccountEmail: SA_EMAIL,
    privateKeyPem: privateKey
  })
  assert.deepEqual((await scoped.exchangeServiceAccount({ scopes: SA_SCOPES })).scopes, SA_SCOPES)

  const missing = createDriver(createFetchMock(() => jsonResponse({})).fetch)
  await assert.rejects(
    missing.exchangeServiceAccount({ scopes: SA_SCOPES }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
  await assert.rejects(
    driver.exchangeServiceAccount({ scopes: [] }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )

  const rejected = createDriver(createFetchMock(() => jsonResponse({ error: 'invalid_grant' })).fetch, {
    serviceAccountEmail: SA_EMAIL,
    privateKeyPem: privateKey
  })
  await assert.rejects(
    rejected.exchangeServiceAccount({ scopes: SA_SCOPES }),
    (err) => err instanceof ConnectorError && err.code === 'connector.auth_failed'
  )

  const rejectedHttp = createDriver(
    createFetchMock(() => jsonResponse({ error: 'invalid_grant', error_description: 'Invalid JWT' }, 400)).fetch,
    {
      serviceAccountEmail: SA_EMAIL,
      privateKeyPem: privateKey
    }
  )
  await assert.rejects(
    rejectedHttp.exchangeServiceAccount({ scopes: SA_SCOPES }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.auth_failed' &&
      err.status === 400 &&
      err.providerId === 'google'
  )

  await assert.rejects(
    driver.refreshTokens({ accessToken: 'sa-at' }),
    (err) => err instanceof ConnectorError && err.code === 'connector.refresh_failed'
  )
}

function createIdToken(claims, { kid = 'test-kid', alg = 'RS256' } = {}) {
  const header = Buffer.from(JSON.stringify({ alg, typ: 'JWT', kid })).toString('base64url')
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url')
  const signature = signRs256Node(`${header}.${payload}`).toString('base64url')
  return `${header}.${payload}.${signature}`
}

const baseClaims = {
  iss: 'https://accounts.google.com',
  aud: CLIENT_ID,
  sub: 'sub-1',
  exp: Math.floor(NOW / 1000) + 3600,
  iat: Math.floor(NOW / 1000),
  email: 'user@example.com',
  email_verified: true,
  name: 'User',
  hd: 'example.com',
  nonce: 'n-1'
}
const jwks = { keys: [publicJwk] }

// 9. ID token verification
{
  const mock = createFetchMock(() => jsonResponse(jwks))
  const claims = await verifyGoogleIdToken({
    idToken: createIdToken(baseClaims),
    audience: CLIENT_ID,
    nonce: 'n-1',
    hd: 'example.com',
    fetch: mock.fetch,
    now: () => NOW
  })
  assert.equal(claims.sub, 'sub-1')
  assert.equal(claims.email, 'user@example.com')
  assert.equal(claims.emailVerified, true)
  assert.equal(claims.hd, 'example.com')
  assert.equal(mock.calls[0].url, 'https://www.googleapis.com/oauth2/v3/certs')

  const arrayAudClaims = await verifyGoogleIdToken({
    idToken: createIdToken({
      ...baseClaims,
      aud: ['other-client', CLIENT_ID],
      azp: CLIENT_ID,
      nbf: Math.floor(NOW / 1000) + 60
    }),
    audience: CLIENT_ID,
    fetch: createFetchMock(() => jsonResponse(jwks)).fetch,
    now: () => NOW
  })
  assert.deepEqual(arrayAudClaims.aud, ['other-client', CLIENT_ID])

  const rejectCases = [
    [{ ...baseClaims, aud: 'other-client' }, {}],
    [{ ...baseClaims, aud: ['other-client', CLIENT_ID], azp: 'other-client' }, {}],
    [{ ...baseClaims, nbf: Math.floor(NOW / 1000) + 61 }, {}],
    [{ ...baseClaims, iss: 'https://evil.example' }, {}],
    [{ ...baseClaims, exp: Math.floor(NOW / 1000) - 120 }, {}],
    [baseClaims, { nonce: 'wrong' }],
    [baseClaims, { hd: 'other.example' }],
    [{ ...baseClaims, hd: undefined }, { hd: 'example.com' }]
  ]
  for (const [claimsInput, overrides] of rejectCases) {
    await assert.rejects(
      verifyGoogleIdToken({
        idToken: createIdToken(claimsInput),
        audience: CLIENT_ID,
        fetch: createFetchMock(() => jsonResponse(jwks)).fetch,
        now: () => NOW,
        ...overrides
      }),
      (err) => err instanceof ConnectorError && err.code === 'connector.auth_failed'
    )
  }

  await assert.rejects(
    verifyGoogleIdToken({ idToken: createIdToken(baseClaims), audience: '', fetch: mock.fetch, now: () => NOW }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
  await assert.rejects(
    verifyGoogleIdToken({ idToken: 'a.b', audience: CLIENT_ID, fetch: mock.fetch, now: () => NOW }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_response'
  )
  await assert.rejects(
    verifyGoogleIdToken({ idToken: createIdToken(baseClaims, { alg: 'none' }), audience: CLIENT_ID, fetch: mock.fetch, now: () => NOW }),
    (err) => err instanceof ConnectorError && err.code === 'connector.auth_failed'
  )
  await assert.rejects(
    verifyGoogleIdToken({
      idToken: createIdToken(baseClaims),
      audience: CLIENT_ID,
      fetch: createFetchMock(() => jsonResponse({ keys: 'nope' })).fetch,
      now: () => NOW
    }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_response'
  )

  const outageMock = createFetchMock(() => jsonResponse({}, 503))
  await assert.rejects(
    verifyGoogleIdToken({
      idToken: createIdToken(baseClaims),
      audience: CLIENT_ID,
      fetch: outageMock.fetch,
      now: () => NOW
    }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.provider_unavailable' &&
      err.status === 503 &&
      err.retryable === true
  )
  const nonJsonMock = createFetchMock(() => new Response('<html>oops</html>', { status: 200 }))
  await assert.rejects(
    verifyGoogleIdToken({
      idToken: createIdToken(baseClaims),
      audience: CLIENT_ID,
      fetch: nonJsonMock.fetch,
      now: () => NOW
    }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_response'
  )

  const unknownKid = createIdToken({ ...baseClaims, sub: 'sub-2' }, { kid: 'missing-kid' })
  const refetchMock = createFetchMock(() => jsonResponse(jwks))
  await assert.rejects(
    verifyGoogleIdToken({ idToken: unknownKid, audience: CLIENT_ID, fetch: refetchMock.fetch, now: () => NOW }),
    (err) => err instanceof ConnectorError && err.code === 'connector.auth_failed'
  )
  assert.equal(refetchMock.calls.length, 2)

  const refetchOutage = createFetchMock((_call, index) => (index === 0 ? jsonResponse(jwks) : jsonResponse({}, 503)))
  await assert.rejects(
    verifyGoogleIdToken({ idToken: unknownKid, audience: CLIENT_ID, fetch: refetchOutage.fetch, now: () => NOW }),
    (err) =>
      err instanceof ConnectorError &&
      err.code === 'connector.provider_unavailable' &&
      err.status === 503 &&
      err.retryable === true
  )
  assert.equal(refetchOutage.calls.length, 2)
}

// 10. Driver ID token verification caches JWKS
{
  const mock = createFetchMock(() => jsonResponse(jwks))
  const driver = createDriver(mock.fetch)
  const first = await driver.verifyIdToken({ idToken: createIdToken(baseClaims), nonce: 'n-1' })
  assert.equal(first.sub, 'sub-1')
  await driver.verifyIdToken({ idToken: createIdToken(baseClaims) })
  assert.equal(mock.calls.length, 1)
  await assert.rejects(
    createDriver(mock.fetch, { clientId: undefined }).verifyIdToken({ idToken: createIdToken(baseClaims) }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
}

// 11. Drive/Calendar channel token and Gmail Pub/Sub push
{
  const driver = createDriver(createFetchMock(() => jsonResponse({})).fetch, {
    webhookAudience: 'https://app.example/webhooks/google',
    pushServiceAccountEmail: SA_EMAIL
  })
  assert.equal(
    await driver.verifyWebhook({
      headers: { 'x-goog-channel-token': 'channel-secret' },
      rawBody: '',
      secret: 'channel-secret'
    }),
    true
  )
  assert.equal(
    await driver.verifyWebhook({
      headers: { 'x-goog-channel-token': 'wrong' },
      rawBody: '',
      secret: 'channel-secret'
    }),
    false
  )

  const pushToken = createIdToken({
    iss: 'https://accounts.google.com',
    aud: 'https://app.example/webhooks/google',
    sub: '123',
    exp: Math.floor(NOW / 1000) + 3600,
    iat: Math.floor(NOW / 1000),
    email: SA_EMAIL,
    email_verified: true
  })
  const pushMock = createFetchMock(() => jsonResponse(jwks))
  const pushDriver = createDriver(pushMock.fetch, {
    webhookAudience: 'https://app.example/webhooks/google',
    pushServiceAccountEmail: SA_EMAIL
  })
  assert.equal(await pushDriver.verifyPubSubPush({ authorization: `Bearer ${pushToken}` }), true)
  assert.equal(await pushDriver.verifyPubSubPush({ authorization: 'Bearer not-a-jwt' }), false)
  await assert.rejects(
    pushDriver.verifyPubSubPush({ authorization: 'Bearer a.b.c' }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_response'
  )
  assert.equal(await pushDriver.verifyPubSubPush({}), false)
  assert.equal(
    await pushDriver.verifyPubSubPush({
      authorization: `Bearer ${createIdToken({ ...baseClaims, aud: 'https://app.example/webhooks/google', email: 'other@example.com', sub: '1' })}`
    }),
    false
  )

  const noAudience = createDriver(createFetchMock(() => jsonResponse(jwks)).fetch)
  await assert.rejects(
    noAudience.verifyPubSubPush({ authorization: `Bearer ${pushToken}` }),
    (err) => err instanceof ConnectorError && err.code === 'connector.invalid_request'
  )
}

console.log('google: all assertions passed')
