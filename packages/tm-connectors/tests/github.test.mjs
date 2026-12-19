import assert from 'node:assert/strict'
import {
  createPrivateKey,
  createVerify,
  generateKeyPairSync
} from 'node:crypto'
import { ConnectorError, getConnectorCapabilities } from '../dist/index.js'
import { createGitHubDriver, createGitHubAppJwt } from '../dist/github.js'
import { connection, createFetchMock, emptyResponse, formParams, hmacHex, jsonBody, jsonResponse } from './helpers.mjs'

const NOW = 1_700_000_000_000
const RFC_VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
const RFC_CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
const CLIENT_ID = 'gh-client-id'
const CLIENT_SECRET = 'gh-client-secret'
const APP_ID = 98765
const BASIC_AUTH = `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`
const API_ACCEPT = 'application/vnd.github+json'
const API_VERSION = '2022-11-28'

const { publicKey: publicKeyPem, privateKey: privateKeyPem } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
})
const pkcs1PrivateKeyPem = createPrivateKey(privateKeyPem)
  .export({ type: 'pkcs1', format: 'pem' })
  .toString()

function decodeJwtPart(part) {
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
}

function verifyJwtSignature(jwt, keyPem = publicKeyPem) {
  const parts = jwt.split('.')
  assert.equal(parts.length, 3)
  const verifier = createVerify('RSA-SHA256')
  verifier.update(`${parts[0]}.${parts[1]}`)
  verifier.end()
  return verifier.verify(keyPem, Buffer.from(parts[2], 'base64url'))
}

function createDriver(fetch, extra = {}) {
  return createGitHubDriver({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, fetch, now: () => NOW, ...extra })
}

// 1. GitHub App RS256 JWT and PKCS#1 conversion (keys generated at runtime)
const fixedNowSeconds = 1_700_000_000
const appJwt = await createGitHubAppJwt({
  appId: APP_ID,
  privateKeyPem,
  nowSeconds: fixedNowSeconds
})
const jwtParts = appJwt.split('.')
assert.equal(jwtParts.length, 3)
assert.deepEqual(decodeJwtPart(jwtParts[0]), { alg: 'RS256', typ: 'JWT' })
assert.deepEqual(decodeJwtPart(jwtParts[1]), {
  iat: fixedNowSeconds - 60,
  exp: fixedNowSeconds + 540,
  iss: String(APP_ID)
})
assert.equal(verifyJwtSignature(appJwt), true)
const tamperedPayload = `${jwtParts[1].slice(0, -1)}${jwtParts[1].endsWith('A') ? 'B' : 'A'}`
assert.equal(verifyJwtSignature(`${jwtParts[0]}.${tamperedPayload}.${jwtParts[2]}`), false)

const pkcs1Jwt = await createGitHubAppJwt({
  appId: '555',
  privateKeyPem: pkcs1PrivateKeyPem,
  nowSeconds: fixedNowSeconds + 100
})
assert.equal(verifyJwtSignature(pkcs1Jwt), true)
assert.equal(decodeJwtPart(pkcs1Jwt.split('.')[1]).iss, '555')

const beforeSeconds = Math.floor(Date.now() / 1000)
const autoJwt = await createGitHubAppJwt({ appId: 1, privateKeyPem })
const afterSeconds = Math.floor(Date.now() / 1000)
const autoPayload = decodeJwtPart(autoJwt.split('.')[1])
assert.ok(autoPayload.iat >= beforeSeconds - 60 && autoPayload.iat <= afterSeconds - 60)
assert.equal(autoPayload.exp, autoPayload.iat + 600)

for (const badInput of [
  { appId: '', privateKeyPem },
  { appId: '   ', privateKeyPem },
  { appId: undefined, privateKeyPem },
  { appId: null, privateKeyPem },
  { appId: APP_ID, privateKeyPem: '' },
  { appId: APP_ID, privateKeyPem: 'not a pem' },
  { appId: APP_ID, privateKeyPem: publicKeyPem }
]) {
  await assert.rejects(
    () => createGitHubAppJwt(badInput),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
  )
}

// 2. Metadata and missing OAuth credentials
const metadataDriver = createGitHubDriver()
assert.equal(metadataDriver.id, 'github')
assert.deepEqual(metadataDriver.authKinds, ['oauth2', 'oauth2_pkce', 'app_installation'])
assert.deepEqual(metadataDriver.allowedHosts, ['github.com', 'api.github.com'])
assert.deepEqual(metadataDriver.getCapabilities(), getConnectorCapabilities('github'))
const caps = metadataDriver.getCapabilities()
caps.readContent = false
assert.equal(metadataDriver.getCapabilities().readContent, true)

await assert.rejects(
  () => metadataDriver.buildAuthorizeUrl({ redirectUri: 'https://app.example.test/cb', state: 'state-1' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)
await assert.rejects(
  () => metadataDriver.exchangeCode({ code: 'code-1', redirectUri: 'https://app.example.test/cb' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)
await assert.rejects(
  () => metadataDriver.refreshTokens({ accessToken: 'acc', refreshToken: 'ref' }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)
await assert.rejects(
  () => metadataDriver.revoke(connection('github', 'acc')),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)

// 3. OAuth authorize URL with optional scopes and PKCE
const authorizeDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
const authorize = new URL(
  await authorizeDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/cb',
    state: 'state-1'
  })
)
assert.equal(authorize.origin, 'https://github.com')
assert.equal(authorize.pathname, '/login/oauth/authorize')
assert.equal(authorize.searchParams.get('client_id'), CLIENT_ID)
assert.equal(authorize.searchParams.get('redirect_uri'), 'https://app.example.test/cb')
assert.equal(authorize.searchParams.get('response_type'), 'code')
assert.equal(authorize.searchParams.get('state'), 'state-1')
assert.equal(authorize.searchParams.has('scope'), false)
assert.equal(authorize.searchParams.has('code_challenge'), false)

const scopedAuthorize = new URL(
  await authorizeDriver.buildAuthorizeUrl({
    redirectUri: 'https://app.example.test/cb',
    state: 'state-2',
    scopes: ['repo', 'read:user'],
    codeVerifier: RFC_VERIFIER
  })
)
assert.equal(scopedAuthorize.searchParams.get('scope'), 'repo read:user')
assert.equal(scopedAuthorize.searchParams.get('code_challenge'), RFC_CHALLENGE)
assert.equal(scopedAuthorize.searchParams.get('code_challenge_method'), 'S256')
await assert.rejects(
  () =>
    authorizeDriver.buildAuthorizeUrl({
      redirectUri: 'https://app.example.test/cb',
      state: 'state-3',
      codeChallenge: 'bad challenge'
    }),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)

// 4. OAuth code exchange
const exchangeMock = createFetchMock(() =>
  jsonResponse({ access_token: 'gh-access', token_type: 'bearer', scope: 'repo,user:email' })
)
const exchangeDriver = createDriver(exchangeMock.fetch)
const exchanged = await exchangeDriver.exchangeCode({
  code: 'gh-code',
  redirectUri: 'https://app.example.test/cb',
  codeVerifier: RFC_VERIFIER
})
assert.equal(exchangeMock.calls.length, 1)
const exchangeCall = exchangeMock.calls[0]
assert.equal(exchangeCall.parsedUrl.origin, 'https://github.com')
assert.equal(exchangeCall.parsedUrl.pathname, '/login/oauth/access_token')
assert.equal(exchangeCall.method, 'POST')
assert.equal(exchangeCall.headers.accept, 'application/json')
assert.equal(exchangeCall.headers['content-type'], 'application/x-www-form-urlencoded')
const exchangeForm = formParams(exchangeCall)
assert.equal(exchangeForm.get('client_id'), CLIENT_ID)
assert.equal(exchangeForm.get('client_secret'), CLIENT_SECRET)
assert.equal(exchangeForm.get('code'), 'gh-code')
assert.equal(exchangeForm.get('redirect_uri'), 'https://app.example.test/cb')
assert.equal(exchangeForm.get('code_verifier'), RFC_VERIFIER)
assert.equal(exchangeForm.has('grant_type'), false)
assert.deepEqual(exchanged, {
  accessToken: 'gh-access',
  tokenType: 'bearer',
  scopes: ['repo', 'user:email']
})

const exchangeErrorDriver = createDriver(
  createFetchMock(() =>
    jsonResponse({ error: 'bad_verification_code', error_description: 'The code passed is incorrect or expired.' })
  ).fetch
)
await assert.rejects(
  () => exchangeErrorDriver.exchangeCode({ code: 'bad', redirectUri: 'https://app.example.test/cb' }),
  err => err instanceof ConnectorError && err.code === 'connector.auth_failed' && err.providerId === 'github'
)

// 5. Refresh token flow: rotation, retention fallback, and error wrapping
const refreshMock = createFetchMock(() =>
  jsonResponse({ access_token: 'gh-access-2', token_type: 'bearer', scope: 'repo read:user' })
)
const refreshDriver = createDriver(refreshMock.fetch)
const refreshed = await refreshDriver.refreshTokens({ accessToken: 'gh-access', refreshToken: 'gh-refresh' })
assert.equal(refreshMock.calls.length, 1)
const refreshCall = refreshMock.calls[0]
assert.equal(refreshCall.parsedUrl.origin, 'https://github.com')
assert.equal(refreshCall.parsedUrl.pathname, '/login/oauth/access_token')
assert.equal(refreshCall.method, 'POST')
const refreshForm = formParams(refreshCall)
assert.equal(refreshForm.get('client_id'), CLIENT_ID)
assert.equal(refreshForm.get('client_secret'), CLIENT_SECRET)
assert.equal(refreshForm.get('grant_type'), 'refresh_token')
assert.equal(refreshForm.get('refresh_token'), 'gh-refresh')
assert.deepEqual(refreshed, {
  accessToken: 'gh-access-2',
  refreshToken: 'gh-refresh',
  tokenType: 'bearer',
  scopes: ['repo', 'read:user']
})

const rotatedDriver = createDriver(
  createFetchMock(() => jsonResponse({ access_token: 'gh-access-3', refresh_token: 'gh-refresh-2' })).fetch
)
const rotated = await rotatedDriver.refreshTokens({ accessToken: 'gh-access-2', refreshToken: 'gh-refresh' })
assert.equal(rotated.refreshToken, 'gh-refresh-2')

const missingRefreshDriver = createDriver(createFetchMock(() => jsonResponse({})).fetch)
await assert.rejects(
  () => missingRefreshDriver.refreshTokens({ accessToken: 'gh-access' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed' && err.providerId === 'github'
)
const refreshRejectedDriver = createDriver(
  createFetchMock(() => jsonResponse({ error: 'bad_refresh_token' }, 400)).fetch
)
await assert.rejects(
  () => refreshRejectedDriver.refreshTokens({ accessToken: 'gh-access', refreshToken: 'gh-refresh' }),
  err => err instanceof ConnectorError && err.code === 'connector.refresh_failed' && err.providerId === 'github'
)
const refreshNetworkDriver = createDriver(
  createFetchMock(() => {
    throw new TypeError('network down')
  }).fetch
)
await assert.rejects(
  () => refreshNetworkDriver.refreshTokens({ accessToken: 'gh-access', refreshToken: 'gh-refresh' }),
  err => err instanceof ConnectorError && err.code === 'connector.network' && err.providerId === 'github'
)

// 6. Revoke application token grant
const revokeMock = createFetchMock(() => emptyResponse(204))
const revokeDriver = createDriver(revokeMock.fetch)
await revokeDriver.revoke(connection('github', 'gh-access'))
assert.equal(revokeMock.calls.length, 1)
const revokeCall = revokeMock.calls[0]
assert.equal(revokeCall.parsedUrl.origin, 'https://api.github.com')
assert.equal(revokeCall.parsedUrl.pathname, `/applications/${CLIENT_ID}/token`)
assert.equal(revokeCall.method, 'DELETE')
assert.equal(revokeCall.headers.accept, API_ACCEPT)
assert.equal(revokeCall.headers['x-github-api-version'], API_VERSION)
assert.equal(revokeCall.headers.authorization, BASIC_AUTH)
assert.equal(revokeCall.headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(revokeCall), { access_token: 'gh-access' })

const encodedRevokeMock = createFetchMock(() => emptyResponse(204))
const encodedRevokeDriver = createDriver(encodedRevokeMock.fetch, { clientId: 'gh client/1' })
await encodedRevokeDriver.revoke(connection('github', 'gh-access'))
assert.equal(encodedRevokeMock.calls[0].parsedUrl.pathname, '/applications/gh%20client%2F1/token')

// 7. Profile
const profileMock = createFetchMock(() =>
  jsonResponse({ id: 583231, login: 'octocat', name: 'The Octocat' })
)
const profileDriver = createDriver(profileMock.fetch)
const profile = await profileDriver.getProfile('gh-access')
assert.equal(profileMock.calls.length, 1)
const profileCall = profileMock.calls[0]
assert.equal(profileCall.parsedUrl.origin, 'https://api.github.com')
assert.equal(profileCall.parsedUrl.pathname, '/user')
assert.equal(profileCall.method, 'GET')
assert.equal(profileCall.headers.authorization, 'Bearer gh-access')
assert.equal(profileCall.headers.accept, API_ACCEPT)
assert.equal(profileCall.headers['x-github-api-version'], API_VERSION)
assert.deepEqual(profile, { id: '583231', name: 'The Octocat', username: 'octocat' })

const loginFallbackDriver = createDriver(createFetchMock(() => jsonResponse({ id: 'u-1', login: 'ghost' })).fetch)
assert.deepEqual(await loginFallbackDriver.getProfile('gh-access'), {
  id: 'u-1',
  name: 'ghost',
  username: 'ghost'
})
const bareProfileDriver = createDriver(createFetchMock(() => jsonResponse({ id: 'u-2' })).fetch)
assert.deepEqual(await bareProfileDriver.getProfile('gh-access'), { id: 'u-2' })
const missingIdDriver = createDriver(createFetchMock(() => jsonResponse({ login: 'no-id' })).fetch)
await assert.rejects(
  () => missingIdDriver.getProfile('gh-access'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response' && err.providerId === 'github'
)
const unauthorizedDriver = createDriver(
  createFetchMock(() => jsonResponse({ message: 'Bad credentials' }, 401)).fetch
)
await assert.rejects(
  () => unauthorizedDriver.getProfile('gh-access'),
  err => err instanceof ConnectorError && err.code === 'connector.auth_failed' && err.providerId === 'github'
)

// 8. Generic API request and path validation
const requestMock = createFetchMock(() => jsonResponse({ id: 100, number: 42 }))
const requestDriver = createDriver(requestMock.fetch)
const createdIssue = await requestDriver.request({
  connection: connection('github', 'gh-access'),
  path: '/repos/octocat/Hello-World/issues',
  method: 'POST',
  query: { state: 'open', per_page: 10 },
  body: { title: 'Bug' }
})
assert.deepEqual(createdIssue, { id: 100, number: 42 })
assert.equal(requestMock.calls.length, 1)
const requestCall = requestMock.calls[0]
assert.equal(requestCall.parsedUrl.origin, 'https://api.github.com')
assert.equal(requestCall.parsedUrl.pathname, '/repos/octocat/Hello-World/issues')
assert.equal(requestCall.method, 'POST')
assert.equal(requestCall.parsedUrl.searchParams.get('state'), 'open')
assert.equal(requestCall.parsedUrl.searchParams.get('per_page'), '10')
assert.equal(requestCall.headers.authorization, 'Bearer gh-access')
assert.equal(requestCall.headers.accept, API_ACCEPT)
assert.equal(requestCall.headers['x-github-api-version'], API_VERSION)
assert.equal(requestCall.headers['content-type'], 'application/json')
assert.deepEqual(jsonBody(requestCall), { title: 'Bug' })

const listMock = createFetchMock(() => jsonResponse([]))
const listDriver = createDriver(listMock.fetch)
assert.deepEqual(
  await listDriver.request({
    connection: connection('github', 'gh-access'),
    path: '/user/repos',
    query: { visibility: 'private' }
  }),
  []
)
assert.equal(listMock.calls[0].method, 'GET')
assert.equal(listMock.calls[0].body, undefined)
assert.equal(listMock.calls[0].headers['content-type'], undefined)
assert.equal(listMock.calls[0].parsedUrl.searchParams.get('visibility'), 'private')

const badPathMock = createFetchMock(() => jsonResponse({}))
const badPathDriver = createDriver(badPathMock.fetch)
for (const path of ['', 'repos/x', '//evil.test/x', '/repos/../x', '/repos/x?y=1', '/repos/x#y', '/repos/x\\y']) {
  await assert.rejects(
    () => badPathDriver.request({ connection: connection('github', 'gh-access'), path }),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github',
    `path ${JSON.stringify(path)} should be rejected`
  )
}
assert.equal(badPathMock.calls.length, 0)

// 9. GitHub App driver methods: JWT and installation access token
const appDriverJwt = await createGitHubDriver({ appId: APP_ID, privateKeyPem }).createAppJwt({
  nowSeconds: fixedNowSeconds
})
assert.equal(appDriverJwt, appJwt)

const installationMock = createFetchMock(() =>
  jsonResponse(
    { token: 'v1.installation-token', expires_at: '2026-12-19T01:00:00Z' },
    201
  )
)
const installationDriver = createGitHubDriver({ appId: APP_ID, privateKeyPem, fetch: installationMock.fetch })
const installationTokens = await installationDriver.createInstallationToken('12345')
assert.deepEqual(installationTokens, {
  accessToken: 'v1.installation-token',
  tokenType: 'bearer',
  expiresAt: '2026-12-19T01:00:00Z'
})
assert.equal(installationMock.calls.length, 1)
const installationCall = installationMock.calls[0]
assert.equal(installationCall.parsedUrl.origin, 'https://api.github.com')
assert.equal(installationCall.parsedUrl.pathname, '/app/installations/12345/access_tokens')
assert.equal(installationCall.method, 'POST')
assert.equal(installationCall.headers.accept, API_ACCEPT)
assert.equal(installationCall.headers['x-github-api-version'], API_VERSION)
assert.equal(installationCall.body, undefined)
assert.equal(installationCall.headers['content-type'], undefined)
const installationJwt = installationCall.headers.authorization.replace(/^Bearer /, '')
assert.notEqual(installationJwt, '')
assert.equal(verifyJwtSignature(installationJwt), true)
assert.equal(decodeJwtPart(installationJwt.split('.')[1]).iss, String(APP_ID))

for (const badId of ['', 'abc', '12a', '1/2', '-1', ' 1', 123]) {
  await assert.rejects(
    () => installationDriver.createInstallationToken(badId),
    err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github',
    `installation id ${JSON.stringify(badId)} should be rejected`
  )
}
assert.equal(installationMock.calls.length, 1)

const missingTokenMock = createFetchMock(() => jsonResponse({ expires_at: '2026-12-19T01:00:00Z' }, 201))
const missingTokenDriver = createGitHubDriver({
  appId: APP_ID,
  privateKeyPem,
  fetch: missingTokenMock.fetch
})
await assert.rejects(
  () => missingTokenDriver.createInstallationToken('12345'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_response' && err.providerId === 'github'
)
const unconfiguredAppDriver = createGitHubDriver({ fetch: missingTokenMock.fetch })
await assert.rejects(
  () => unconfiguredAppDriver.createAppJwt(),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)
await assert.rejects(
  () => unconfiguredAppDriver.createInstallationToken('12345'),
  err => err instanceof ConnectorError && err.code === 'connector.invalid_request' && err.providerId === 'github'
)
assert.equal(missingTokenMock.calls.length, 1)

// 10. Webhook signature verification
const webhookSecret = 'gh-webhook-secret'
const rawBody = JSON.stringify({ action: 'opened', zen: 'Keep it logically awesome.' })
const expectedSignature = `sha256=${hmacHex(webhookSecret, rawBody)}`
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Hub-Signature-256': expectedSignature },
    rawBody,
    secret: webhookSecret
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'x-hub-signature-256': expectedSignature },
    rawBody: new TextEncoder().encode(rawBody),
    secret: webhookSecret
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Hub-Signature-256': `sha256=${hmacHex(webhookSecret, rawBody).toUpperCase()}` },
    rawBody,
    secret: webhookSecret
  }),
  true
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Hub-Signature-256': `sha256=${hmacHex(webhookSecret, `${rawBody} `)}` },
    rawBody,
    secret: webhookSecret
  }),
  false
)
assert.equal(
  await metadataDriver.verifyWebhook({
    headers: { 'X-Hub-Signature-256': expectedSignature },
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
    headers: { 'X-Hub-Signature-256': expectedSignature.replace('sha256=', 'sha1=') },
    rawBody,
    secret: webhookSecret
  }),
  false
)

console.log('connectors github: all assertions passed')
