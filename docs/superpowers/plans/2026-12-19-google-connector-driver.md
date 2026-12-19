# Google Connector Driver Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `google` provider to `@tuanmjnh/tm-connectors` covering OAuth2 web, OAuth2 PKCE, service-account JWT, and OIDC ID token flows, with Gmail/Drive/Calendar/People/YouTube requests.

**Architecture:** One `src/google.ts` driver reuses the existing shared OAuth engine, SSRF-safe HTTP client, error model, and crypto helpers. It adds a fixed base-URL key map for six Google APIs, an RS256 JWK verifier, a per-driver JWKS cache, service-account JWT exchange, and Drive/Calendar channel-token plus Gmail Pub/Sub push verification.

**Tech Stack:** TypeScript, tsup, WebCrypto, injected `fetch`, plain `node:assert/strict` tests against `dist/*.js`.

**Spec:** `docs/superpowers/specs/2026-12-19-google-connector-driver-design.md`

## Global Constraints

- Zero runtime dependencies; `fetch` is injected; WebCrypto only.
- Server-only secrets: client secret, service-account key, ID tokens never enter browser-safe shared code.
- Every outbound call goes through `createConnectorHttpClient`; HTTPS, default port, allowlist, private/loopback rejection, `redirect: 'manual'`.
- `ConnectorError` codes only from `src/errors.ts`; no new codes.
- Tests are `tests/*.test.mjs`, import `../dist/*.js`, use `node:assert/strict`, end with `console.log('<name>: all assertions passed')`.
- Never write a literal PEM header in source, tests, or docs; generate RSA keys at runtime and build PEM strings from parts.
- No new provider hosts beyond the fixed allowlist; no caller-supplied base URL.
- No automatic retries.

## Review Focus

- ID token with a valid signature but wrong `aud`, expired `exp`, wrong `iss`, or a mismatched/missing `hd` must be rejected; silently skipping the audience check is the worst failure. Pinned in Task 6.
- `baseUrl` is a key, not a URL: a caller passing `https://evil.com`, an unknown key, or a traversal path must fail closed. Pinned in Task 4.
- A refresh response that omits `refresh_token` or `id_token` must preserve the stored values; losing the refresh token disconnects the account. Pinned in Task 3.
- Service-account keys arrive as PKCS#8 or PKCS#1 and service-account tokens cannot be refreshed; both must behave predictably. Pinned in Tasks 2 and 5.
- JWKS outage, unknown `kid`, and non-JSON JWKS must not be treated as a valid token or hang; one refetch, then a typed error. Pinned in Task 6.

---

### Task 1: Shared contracts for Google

**Files:**
- Modify: `packages/tm-connectors/src/types.ts`
- Modify: `packages/tm-connectors/src/capabilities.ts`
- Test: `packages/tm-connectors/tests/core.test.mjs`

**Interfaces:**
- Consumes: existing `ConnectorCapabilities`, `ConnectorProviderId`.
- Produces:
  - `ConnectorProviderId` includes `'google'`.
  - `ConnectorAuthKind` includes `'service_account' | 'oidc'`.
  - `ConnectorTokens.idToken?: string`.
  - `ConnectorAuthorizeInput` fields `authKind?: ConnectorAuthKind`, `accessType?: 'offline' | 'online'`, `prompt?: string`, `loginHint?: string`, `hd?: string`, `nonce?: string`, `includeGrantedScopes?: boolean`, `extraParams?: Record<string, string | undefined>`.
  - `ConnectorRequestInput.baseUrl?: string`.
  - `CONNECTOR_CAPABILITIES.google` = `{ publishPost: false, publishMedia: false, sendMessage: false, readProfile: true, readContent: true, readWorkspace: true, webhooks: true, refreshable: true }`.

- [ ] **Step 1: Write the failing assertions**

Append to `tests/core.test.mjs` before the final `console.log`:

```js
// Google provider registration
assert.equal(CONNECTOR_PROVIDER_IDS.includes('google'), true)
assert.equal(isConnectorProviderId('google'), true)
assert.deepEqual(getConnectorCapabilities('google'), {
  publishPost: false,
  publishMedia: false,
  sendMessage: false,
  readProfile: true,
  readContent: true,
  readWorkspace: true,
  webhooks: true,
  refreshable: true
})
const googleCaps = getConnectorCapabilities('google')
googleCaps.webhooks = false
assert.equal(getConnectorCapabilities('google').webhooks, true)
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/core.test.mjs`
Expected: FAIL — `getConnectorCapabilities('google')` throws `Unknown connector provider "google"`.

- [ ] **Step 3: Extend the contracts**

In `src/types.ts` add `'google'` to `ConnectorProviderId`, `'service_account'` and `'oidc'` to `ConnectorAuthKind`, `idToken?: string` to `ConnectorTokens`, the seven optional fields to `ConnectorAuthorizeInput`, and `baseUrl?: string` to `ConnectorRequestInput`, exactly as listed in Interfaces.

In `src/capabilities.ts` add `'google'` to `CONNECTOR_PROVIDER_IDS` and the `google` entry to `CONNECTOR_CAPABILITIES` exactly as listed.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/core.test.mjs`
Expected: PASS, `core: all assertions passed`.

- [ ] **Step 5: Commit**

```bash
git add packages/tm-connectors/src/types.ts packages/tm-connectors/src/capabilities.ts packages/tm-connectors/tests/core.test.mjs
git commit -m "feat(connectors): add google provider contracts"
```

---

### Task 2: RS256 JWK verification

**Files:**
- Modify: `packages/tm-connectors/src/crypto.ts`
- Modify: `packages/tm-connectors/src/index.ts`
- Test: `packages/tm-connectors/tests/google.test.mjs` (create)

**Interfaces:**
- Consumes: existing `utf8Bytes`.
- Produces:
  - `verifyRs256Jwk(jwk: JsonWebKey, signingInput: string, signature: Uint8Array): Promise<boolean>`
  - Exported from `dist/index.js`.

- [ ] **Step 1: Write the failing test**

Create `tests/google.test.mjs` with the key fixture and first block:

```js
import assert from 'node:assert/strict'
import { createSign, generateKeyPairSync } from 'node:crypto'
import { verifyRs256Jwk } from '../dist/index.js'

const NOW = 1_700_000_000_000
const CLIENT_ID = 'google-client-id'
const CLIENT_SECRET = 'google-client-secret'

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
})
const publicJwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-kid', alg: 'RS256', use: 'sig' }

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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: FAIL — `verifyRs256Jwk` is not exported.

- [ ] **Step 3: Implement the verifier**

In `src/crypto.ts` add:

```ts
export async function verifyRs256Jwk(
  jwk: JsonWebKey,
  signingInput: string,
  signature: Uint8Array
): Promise<boolean> {
  const key = await globalThis.crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  )
  return globalThis.crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    signature as BufferSource,
    utf8Bytes(signingInput) as BufferSource
  )
}
```

Add `verifyRs256Jwk` to the crypto export list in `src/index.ts`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: PASS, `google: all assertions passed`.

- [ ] **Step 5: Commit**

```bash
git add packages/tm-connectors/src/crypto.ts packages/tm-connectors/src/index.ts packages/tm-connectors/tests/google.test.mjs
git commit -m "feat(connectors): verify RS256 JWK signatures"
```

---

### Task 3: Google driver OAuth lifecycle

**Files:**
- Create: `packages/tm-connectors/src/google.ts`
- Test: `packages/tm-connectors/tests/google.test.mjs`

**Interfaces:**
- Consumes: `buildOAuthAuthorizeUrl`, `requestOAuthToken`, `resolveOAuthCodeChallenge`, `revokeOAuthToken`; `ConnectorError`; shared types.
- Produces:

```ts
export const GOOGLE_ALLOWED_HOSTS = [
  'accounts.google.com',
  'oauth2.googleapis.com',
  'www.googleapis.com',
  'gmail.googleapis.com',
  'people.googleapis.com',
  'youtube.googleapis.com',
  'openidconnect.googleapis.com'
] as const

export const GOOGLE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const GOOGLE_REVOKE_URL = 'https://oauth2.googleapis.com/revoke'

export const GOOGLE_AUTH_KINDS: readonly ConnectorAuthKind[] = [
  'oauth2',
  'oauth2_pkce',
  'service_account',
  'oidc'
]

export const GOOGLE_SCOPES = {
  openid: 'openid',
  email: 'email',
  profile: 'profile',
  userinfoProfile: 'https://www.googleapis.com/auth/userinfo.profile',
  userinfoEmail: 'https://www.googleapis.com/auth/userinfo.email',
  gmailReadonly: 'https://www.googleapis.com/auth/gmail.readonly',
  gmailModify: 'https://www.googleapis.com/auth/gmail.modify',
  gmailSend: 'https://www.googleapis.com/auth/gmail.send',
  gmailMetadata: 'https://www.googleapis.com/auth/gmail.metadata',
  driveFile: 'https://www.googleapis.com/auth/drive.file',
  driveMetadataReadonly: 'https://www.googleapis.com/auth/drive.metadata.readonly',
  driveReadonly: 'https://www.googleapis.com/auth/drive.readonly',
  drive: 'https://www.googleapis.com/auth/drive',
  calendarReadonly: 'https://www.googleapis.com/auth/calendar.readonly',
  calendarEventsReadonly: 'https://www.googleapis.com/auth/calendar.events.readonly',
  calendarEvents: 'https://www.googleapis.com/auth/calendar.events',
  calendar: 'https://www.googleapis.com/auth/calendar',
  contactsReadonly: 'https://www.googleapis.com/auth/contacts.readonly',
  contactsOtherReadonly: 'https://www.googleapis.com/auth/contacts.other.readonly',
  directoryReadonly: 'https://www.googleapis.com/auth/directory.readonly',
  youtubeReadonly: 'https://www.googleapis.com/auth/youtube.readonly',
  youtube: 'https://www.googleapis.com/auth/youtube',
  youtubeUpload: 'https://www.googleapis.com/auth/youtube.upload',
  youtubeForceSsl: 'https://www.googleapis.com/auth/youtube.force-ssl'
} as const

export interface GoogleDriverOptions extends ConnectorDriverOptions {
  clientId?: string
  clientSecret?: string
  serviceAccountEmail?: string
  privateKeyPem?: string
  privateKeyId?: string
  now?: () => number
  webhookAudience?: string
  pushServiceAccountEmail?: string
  jwksCacheTtlMs?: number
}

export type GoogleAuthorizeInput = ConnectorAuthorizeInput

export interface GoogleDriver extends ConnectorDriver {
  exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens>
  verifyIdToken(input: {
    idToken: string
    audience?: string
    nonce?: string
    hd?: string
  }): Promise<GoogleIdTokenClaims>
  verifyPubSubPush(input?: GooglePubSubPushInput): Promise<boolean>
}

export function createGoogleDriver(options?: GoogleDriverOptions): GoogleDriver
```

- [ ] **Step 1: Write the failing tests**

Append to `tests/google.test.mjs` (before the final `console.log`; keep one `console.log` at the end):

```js
import { createGoogleDriver, GOOGLE_SCOPES } from '../dist/google.js'
import { createFetchMock, formParams, jsonResponse } from './helpers.mjs'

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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: FAIL — `Cannot find module '../dist/google.js'`.

- [ ] **Step 3: Implement the OAuth lifecycle**

Create `src/google.ts` with the constants and `GoogleDriverOptions` from Interfaces, and `createGoogleDriver` returning an object with `id: 'google'`, `authKinds: GOOGLE_AUTH_KINDS`, `allowedHosts: GOOGLE_ALLOWED_HOSTS`, `getCapabilities: () => getConnectorCapabilities('google')`.

- `buildAuthorizeUrl`: throw `connector.invalid_request` when `clientId` is missing or scopes are empty after the OIDC default; throw `connector.unsupported` for any `authKind` other than `oauth2`, `oauth2_pkce`, `oidc`; scopes default to `['openid', 'email', 'profile']` only for `oidc`; require PKCE via `resolveOAuthCodeChallenge(input, { required: true, providerId: 'google' })` for `oauth2_pkce`; call `buildOAuthAuthorizeUrl` with `extraParams` = `{ access_type: input.accessType ?? 'offline', include_granted_scopes: String(input.includeGrantedScopes ?? true), prompt, login_hint, hd, nonce, ...input.extraParams }`, omitting undefined values.
- `exchangeCode`: call `requestOAuthToken` with `clientAuth: 'body'`, `url: GOOGLE_TOKEN_URL`, form `{ grant_type: 'authorization_code', code, redirect_uri, code_verifier }`; set `tokens.idToken = raw.id_token` when it is a non-empty string.
- `refreshTokens`: throw `connector.refresh_failed` when `current.refreshToken` is missing; call `requestOAuthToken` with `grant_type: 'refresh_token'`, `refresh_token`, `clientAuth: 'body'`; return the new tokens merged with `current.refreshToken` and `current.idToken` when the response omits them.
- `revoke`: call `revokeOAuthToken` with `url: GOOGLE_REVOKE_URL`, form `{ token: connection.tokens.refreshToken ?? connection.tokens.accessToken }`.

Use `providerId: 'google'` on every shared call.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/tm-connectors/src/google.ts packages/tm-connectors/tests/google.test.mjs
git commit -m "feat(connectors): add google OAuth lifecycle"
```

---

### Task 4: Profile and multi-host requests

**Files:**
- Modify: `packages/tm-connectors/src/google.ts`
- Test: `packages/tm-connectors/tests/google.test.mjs`

**Interfaces:**
- Consumes: `createConnectorHttpClient`, `joinConnectorPath`, `GOOGLE_ALLOWED_HOSTS`.
- Produces:

```ts
export type GoogleApiBase = 'gmail' | 'drive' | 'calendar' | 'people' | 'youtube' | 'userinfo'

export const GOOGLE_API_BASES: Readonly<Record<GoogleApiBase, string>> = {
  gmail: 'https://gmail.googleapis.com/gmail/v1',
  drive: 'https://www.googleapis.com/drive/v3',
  calendar: 'https://www.googleapis.com/calendar/v3',
  people: 'https://people.googleapis.com/v1',
  youtube: 'https://youtube.googleapis.com/youtube/v3',
  userinfo: 'https://openidconnect.googleapis.com/v1'
}
```

Driver methods `getProfile(accessToken)` and `request<T>(input)`.

- [ ] **Step 1: Write the failing tests**

Append to `tests/google.test.mjs`:

```js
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: FAIL — `driver.request is not a function`.

- [ ] **Step 3: Implement profile and requests**

Add `GOOGLE_API_BASES` and `GoogleApiBase` as above.

- `getProfile`: `GET https://openidconnect.googleapis.com/v1/userinfo` with `authorization: Bearer <accessToken>` through a client built from `GOOGLE_ALLOWED_HOSTS`; require a non-empty string `sub`, else `connector.invalid_response`; return `{ id: sub, name: name ?? email, ...(email ? { username: email } : {}) }` using string values only.
- `request`: throw `connector.invalid_request` when `input.baseUrl` is not a key of `GOOGLE_API_BASES`; build the URL with `joinConnectorPath(GOOGLE_API_BASES[baseUrl], input.path, 'google')`; send `authorization: Bearer <input.connection.tokens.accessToken>`; pass `method`, `query`, `body` through the shared client. Missing access token throws `connector.token_missing`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/tm-connectors/src/google.ts packages/tm-connectors/tests/google.test.mjs
git commit -m "feat(connectors): add google profile and API requests"
```

---

### Task 5: Service-account JWT and token exchange

**Files:**
- Modify: `packages/tm-connectors/src/google.ts`
- Test: `packages/tm-connectors/tests/google.test.mjs`

**Interfaces:**
- Consumes: `signRs256`, `bytesToBase64Url`, `utf8Bytes`, `requestOAuthToken`.
- Produces:

```ts
export interface GoogleServiceAccountJwtInput {
  serviceAccountEmail: string
  privateKeyPem: string
  privateKeyId?: string
  scopes: string[]
  subject?: string
  nowSeconds?: number
}

export function createGoogleServiceAccountJwt(
  input: GoogleServiceAccountJwtInput
): Promise<string>

// on GoogleDriver:
exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens>
```

- [ ] **Step 1: Write the failing tests**

Append to `tests/google.test.mjs`:

```js
import { createVerify } from 'node:crypto'
import { createGoogleServiceAccountJwt } from '../dist/google.js'

const SA_EMAIL = 'svc@project.iam.gserviceaccount.com'
const SA_SCOPES = ['https://www.googleapis.com/auth/drive.file']
const saNowSeconds = Math.floor(NOW / 1000)

function verifyJwt(jwt, keyPem = publicKey) {
  const parts = jwt.split('.')
  const verifier = createVerify('RSA-SHA256')
  verifier.update(`${parts[0]}.${parts[1]}`)
  verifier.end()
  return verifier.verify(keyPem, Buffer.from(parts[2], 'base64url'))
}

// 7. Service-account JWT
{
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
}

// 8. Service-account token exchange
{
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

  await assert.rejects(
    driver.refreshTokens({ accessToken: 'sa-at' }),
    (err) => err instanceof ConnectorError && err.code === 'connector.refresh_failed'
  )
}
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: FAIL — `createGoogleServiceAccountJwt` is not exported.

- [ ] **Step 3: Implement the JWT and exchange**

- `createGoogleServiceAccountJwt`: validate non-empty `serviceAccountEmail`, `privateKeyPem`, and `scopes` (`connector.invalid_request`); build header `{ alg: 'RS256', typ: 'JWT', ...(privateKeyId ? { kid: privateKeyId } : {}) }`; claims `{ iss, scope: scopes.join(' '), aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600, ...(subject ? { sub: subject } : {}) }` with `iat = nowSeconds ?? Math.floor(Date.now() / 1000)`; return `` `${header}.${payload}.${await signRs256(privateKeyPem, signingInput)}` `` with base64url JSON parts.
- `exchangeServiceAccount`: validate scopes and `serviceAccountEmail`/`privateKeyPem` options; sign a JWT; call `requestOAuthToken` with `url: GOOGLE_TOKEN_URL`, `clientAuth: 'none'`, form `{ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }`; return `tokens` with `scopes` falling back to the input scopes when the response omits `scope`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/tm-connectors/src/google.ts packages/tm-connectors/tests/google.test.mjs
git commit -m "feat(connectors): add google service account auth"
```

---

### Task 6: OIDC verification and Google webhooks

**Files:**
- Modify: `packages/tm-connectors/src/google.ts`
- Test: `packages/tm-connectors/tests/google.test.mjs`

**Interfaces:**
- Consumes: `verifyRs256Jwk`, `base64UrlToBytes`, `constantTimeEqualText`, `createConnectorHttpClient`.
- Produces:

```ts
export const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'

export interface GoogleIdTokenClaims {
  sub: string
  iss: string
  aud: string | string[]
  exp: number
  iat: number
  email?: string
  emailVerified?: boolean
  name?: string
  picture?: string
  hd?: string
  nonce?: string
}

export interface GoogleIdTokenVerifyInput {
  idToken: string
  audience: string
  nonce?: string
  hd?: string
  fetch?: ConnectorFetch
  now?: () => number
}

export interface GooglePubSubPushInput {
  authorization?: string
  audience?: string
  serviceAccountEmail?: string
}

export function verifyGoogleIdToken(
  input: GoogleIdTokenVerifyInput
): Promise<GoogleIdTokenClaims>
```

- [ ] **Step 1: Write the failing tests**

Append to `tests/google.test.mjs`:

```js
import { verifyGoogleIdToken } from '../dist/google.js'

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

  const rejectCases = [
    [{ ...baseClaims, aud: 'other-client' }, {}],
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

  const unknownKid = createIdToken({ ...baseClaims, sub: 'sub-2' }, { kid: 'missing-kid' })
  const refetchMock = createFetchMock(() => jsonResponse(jwks))
  await assert.rejects(
    verifyGoogleIdToken({ idToken: unknownKid, audience: CLIENT_ID, fetch: refetchMock.fetch, now: () => NOW }),
    (err) => err instanceof ConnectorError && err.code === 'connector.auth_failed'
  )
  assert.equal(refetchMock.calls.length, 2)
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: FAIL — `verifyGoogleIdToken` is not exported.

- [ ] **Step 3: Implement OIDC and webhook verification**

- Parse the JWT into three base64url parts; a wrong part count or unparsable JSON throws `connector.invalid_response`.
- Require `header.alg === 'RS256'` and a string `header.kid`; otherwise `connector.auth_failed`.
- Fetch `GOOGLE_JWKS_URL` through `createConnectorHttpClient`; a non-object `keys` array or missing JWK throws `connector.invalid_response`. Select the key by `kid`. On no match, refetch once (bypass the driver cache), then `connector.auth_failed` if still missing.
- Verify the signature with `verifyRs256Jwk(jwk, `${parts[0]}.${parts[1]}`, base64UrlToBytes(parts[2]))`; a false result is `connector.auth_failed`. A JWK import error is `connector.invalid_response`.
- Validate with 60 seconds of skew: `iss` is `https://accounts.google.com` or `accounts.google.com`; `aud` equals `audience` or is an array containing it; `azp`, when present, equals `audience`; `exp > nowSeconds - 60`; `iat`/`nbf` are not later than `nowSeconds + 60`; `nonce` matches with `constantTimeEqualText` when requested; `hd` equals the requested value when requested; `sub` is a non-empty string. Any failure is `connector.auth_failed`.
- Return `{ sub, iss, aud, exp, iat, email?, emailVerified?, name?, picture?, hd?, nonce? }` mapping `email_verified` to `emailVerified`.
- `verifyGoogleIdToken` requires a non-empty `audience` (`connector.invalid_request`) and fetches fresh keys on every call.
- Driver `verifyIdToken`: audience defaults to `options.clientId`; requires one of them; caches JWKS until `Cache-Control: max-age` (fallback 3600s), capped by `options.jwksCacheTtlMs`.
- Driver `verifyWebhook`: compare `getHeader(input.headers, 'x-goog-channel-token')` to `input.secret` with `constantTimeEqualText`; false when either is missing/empty.
- Driver `verifyPubSubPush`: strip a case-insensitive `Bearer ` prefix; require audience from the call or `options.webhookAudience` (`connector.invalid_request` when neither); verify the token; require `emailVerified === true`; when `input.serviceAccountEmail` or `options.pushServiceAccountEmail` is set, require `email` to equal it; return `false` for a missing/malformed header or any `connector.auth_failed`, and let `invalid_response`/network errors throw.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm --dir packages/tm-connectors build && node --test tests/google.test.mjs`
Expected: PASS, `google: all assertions passed`.

- [ ] **Step 5: Commit**

```bash
git add packages/tm-connectors/src/google.ts packages/tm-connectors/tests/google.test.mjs
git commit -m "feat(connectors): add google OIDC and webhook verification"
```

---

### Task 7: Package wiring, docs, and full gates

**Files:**
- Modify: `packages/tm-connectors/package.json`
- Modify: `packages/tm-connectors/tsup.config.ts`
- Modify: `packages/tm-connectors/scripts/prepare-dist.mjs`
- Modify: `packages/tm-connectors/README.md`
- Modify: `.changeset/tm-connectors-0-1-0.md`

**Interfaces:**
- Consumes: `dist/google.js`, `dist/google.cjs`, `dist/google.d.ts`.
- Produces: `@tuanmjnh/tm-connectors/google` subpath.

- [ ] **Step 1: Add the build entry**

In `tsup.config.ts` add `google: 'src/google.ts'` after `github`. In `scripts/prepare-dist.mjs` add `'google'` to the `entries` array. In `package.json` add the `./google` export block after `./github`, mirroring the others.

- [ ] **Step 2: Verify the subpath packs**

Run: `pnpm --dir packages/tm-connectors build && pnpm --dir packages/tm-connectors exec npm pack --dry-run`
Expected: the file list includes `dist/google.js`, `dist/google.cjs`, `dist/google.d.ts`, and the packed `package.json` has the `./google` export.

- [ ] **Step 3: Update the README**

Add `Google` to the description line, the entry-point table row `| @tuanmjnh/tm-connectors/google | Google OAuth2/PKCE, service-account JWT, OIDC ID token, and Gmail/Drive/Calendar/People/YouTube requests |`, and a driver table row `| google | oauth2, oauth2_pkce, service_account, oidc | X-Goog-Channel-Token constant-time compare; Gmail Pub/Sub OIDC via verifyPubSubPush |`.

Add a short section listing `GOOGLE_API_BASES` keys, the recommended minimal scopes (`gmail.readonly`, `drive.file`, `calendar.readonly`, `contacts.readonly`, `youtube.readonly`), a service-account example using `createGoogleServiceAccountJwt`/`exchangeServiceAccount`, and a note that `refreshTokens` does not apply to service-account tokens.

- [ ] **Step 4: Update the changeset**

In `.changeset/tm-connectors-0-1-0.md`, add Google to the summary: one multi-host driver with OAuth2 web/PKCE, service-account JWT, OIDC ID token verification, and Gmail/Drive/Calendar/People/YouTube request bases.

- [ ] **Step 5: Run the package gates**

Run:
```bash
pnpm --dir packages/tm-connectors test
pnpm --dir packages/tm-connectors typecheck
```
Expected: all test files pass, including `google.test.mjs`; typecheck exits 0.

- [ ] **Step 6: Run the repo gates**

Run:
```bash
pnpm check:boundaries
pnpm pack:verify
pnpm test
pnpm build
```
Expected: boundaries report the standalone package clean and secret scan passes; `pack:verify` reports 16 packages with `tm-connectors@0.1.0`; repo tests and build pass.

- [ ] **Step 7: Commit**

```bash
git add packages/tm-connectors/package.json packages/tm-connectors/tsup.config.ts packages/tm-connectors/scripts/prepare-dist.mjs packages/tm-connectors/README.md .changeset/tm-connectors-0-1-0.md
git commit -m "feat(connectors): publish google subpath and docs"
```
