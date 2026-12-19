# Google Connector Driver Design

**Status:** draft, awaiting approval
**Date:** 2026-12-19
**Package:** `@tuanmjnh/tm-connectors`
**Approach:** A - one multi-host `google` driver (selected)

## 1. Intent

Add Google as a first-class connector provider so TM apps can connect a Google
account or a Google service account once, then call Gmail, Drive, Calendar,
People, YouTube, and Google identity endpoints through the same contracts,
OAuth engine, SSRF guard, and error model already used by the other drivers.

The driver must cover the four auth forms the user selected:

- OAuth 2.0 web/server (`oauth2`)
- OAuth 2.0 authorization code + PKCE (`oauth2_pkce`)
- Service account JWT bearer (`service_account`)
- OpenID Connect ID token (`oidc`)

## 2. Goals

- One `google` driver with a controlled set of Google API hosts.
- Full authorize, code exchange, refresh, revoke, profile, and request flow.
- Service account access-token exchange with optional domain-wide delegation.
- OIDC ID token verification using Google JWKS, with issuer, audience,
  expiry, nonce, and hosted-domain checks.
- Drive/Calendar channel-token webhook verification and Gmail Pub/Sub push
  verification.
- Minimal read-oriented default scope sets; broader scopes are explicit.
- No runtime dependencies. Browser-safe shared code, server-only secrets.

## 3. Non-goals

- Device authorization flow.
- YouTube upload/publish, Gmail send, or Admin SDK directory management.
- Google Ads, Maps, Firebase, Cloud APIs, or arbitrary Google hosts.
- Token storage, encryption, refresh scheduling, or `./hub` integration.
- `tm-admin` routes or UI.
- Live provider integration tests; tests use mocked `fetch`.

## 4. Anti-goals

- A generic "call any Google URL" escape hatch that bypasses the host allowlist.
- Storing the client secret, service-account key, or ID token in browser code.
- Silently requesting broad restricted scopes such as full `drive` or `gmail.modify`.
- Trusting an ID token without signature, issuer, audience, and expiry checks.
- Treating Google's `tokeninfo` debug endpoint as production verification.

## 5. Constraints

- Follow the existing package rules: zero runtime dependencies, injected
  `fetch`, WebCrypto, `ConnectorError` codes, `redirect: 'manual'`, HTTPS and
  default-port only, private/loopback hosts rejected.
- Every outbound request goes through `createConnectorHttpClient`.
- Client secrets and service-account keys are server-only; they are accepted at
  driver construction time and never returned.
- Tests use plain `node:assert/strict` files under `tests/*.test.mjs` against
  `dist/*.js`.
- The package build, exports map, `prepare-dist` entry list, README, and
  changeset must be updated with the new `./google` subpath.

## 6. Approaches considered

### A. One multi-host `google` driver (chosen)

A single driver owns Google OAuth, service-account, OIDC, profile, and request
logic. A fixed base-URL map selects the API host:

| Key | Base URL | Main use |
|---|---|---|
| `gmail` | `https://gmail.googleapis.com/gmail/v1` | Gmail messages, labels, threads |
| `drive` | `https://www.googleapis.com/drive/v3` | Drive files, changes, permissions |
| `calendar` | `https://www.googleapis.com/calendar/v3` | Calendars and events |
| `people` | `https://people.googleapis.com/v1` | People and contacts |
| `youtube` | `https://youtube.googleapis.com/youtube/v3` | YouTube search, videos, channels |
| `userinfo` | `https://openidconnect.googleapis.com/v1` | OIDC UserInfo |

Allowed hosts: `accounts.google.com`, `oauth2.googleapis.com`,
`www.googleapis.com`, `gmail.googleapis.com`, `people.googleapis.com`,
`youtube.googleapis.com`, `openidconnect.googleapis.com`.

Why it wins: one connection and one token lifecycle for all Google APIs, no
duplicated OAuth code, and the host allowlist stays closed.

### B. One driver per Google API

`google-gmail`, `google-drive`, `google-calendar`, `google-people`,
`google-youtube`. Rejected: five copies of authorize/exchange/refresh/revoke,
five capability entries, five connection records for the same Google account,
and five times the test surface.

### C. Generic Google API driver with a caller-supplied base URL

Rejected: a caller-supplied URL is an SSRF hole and breaks the package's
allowlist invariant. The base-URL key map gives the same flexibility with a
closed set of hosts.

## 7. Type and contract changes

### 7.1 Provider and auth kinds

```ts
export type ConnectorProviderId =
  | 'facebook' | 'zalo' | 'tiktok' | 'telegram' | 'notion' | 'github' | 'google'

export type ConnectorAuthKind =
  | 'oauth2' | 'oauth2_pkce' | 'static_token' | 'app_installation'
  | 'service_account' | 'oidc'
```

`CONNECTOR_PROVIDER_IDS` and `CONNECTOR_CAPABILITIES` gain `google`:

```ts
google: {
  publishPost: false,
  publishMedia: false,
  sendMessage: false,
  readProfile: true,
  readContent: true,
  readWorkspace: true,
  webhooks: true,
  refreshable: true
}
```

### 7.2 Tokens

`ConnectorTokens` gains `idToken?: string`. OAuth exchanges store the ID token
when Google returns one; refreshes preserve the previous ID token when the
refresh response omits it.

### 7.3 Authorize input

`ConnectorAuthorizeInput` gains optional Google-compatible fields. Other
drivers ignore them.

```ts
export interface ConnectorAuthorizeInput {
  redirectUri: string
  state: string
  authKind?: ConnectorAuthKind
  codeVerifier?: string
  codeChallenge?: string
  scopes?: string[]
  accessType?: 'offline' | 'online'
  prompt?: string
  loginHint?: string
  hd?: string
  nonce?: string
  includeGrantedScopes?: boolean
  extraParams?: Record<string, string | undefined>
}
```

### 7.4 Request input

`ConnectorRequestInput` gains `baseUrl?: string`. Google treats it as a key in
the fixed map above and rejects unknown keys with
`connector.invalid_request`. Other drivers ignore it.

## 8. Driver surface

`src/google.ts` exports:

- `GOOGLE_ALLOWED_HOSTS`
- `GOOGLE_API_BASES`
- `GOOGLE_SCOPES`
- `GOOGLE_AUTH_KINDS`
- `createGoogleDriver(options)`
- `createGoogleServiceAccountJwt(input)`
- `verifyGoogleIdToken(input)`
- `verifyGooglePubSubPush(input)`
- types `GoogleDriver`, `GoogleDriverOptions`, `GoogleAuthorizeInput`,
  `GoogleApiBase`, `GoogleIdTokenClaims`, `GoogleServiceAccountJwtInput`,
  `GooglePubSubPushInput`

```ts
export type GoogleApiBase = 'gmail' | 'drive' | 'calendar' | 'people' | 'youtube' | 'userinfo'
export type GoogleAuthorizeInput = ConnectorAuthorizeInput

export interface GoogleDriver extends ConnectorDriver {
  exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens>
  verifyIdToken(input: {
    idToken: string
    audience?: string
    nonce?: string
    hd?: string
  }): Promise<GoogleIdTokenClaims>
  verifyPubSubPush(input: {
    authorization?: string
    audience?: string
    serviceAccountEmail?: string
  }): Promise<boolean>
}
```

### 8.1 Driver options

```ts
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
```

- `clientId` / `clientSecret`: OAuth web, PKCE, and OIDC.
- `serviceAccountEmail` / `privateKeyPem` / `privateKeyId`: service-account JWT.
- `webhookAudience`: expected `aud` for Gmail Pub/Sub push OIDC tokens.
- `pushServiceAccountEmail`: expected `email` claim on Pub/Sub push tokens.
- `now`: injected clock for tests and deterministic expiry.
- `jwksCacheTtlMs`: optional cap for the per-driver JWKS cache; default follows
  the JWKS `Cache-Control` max-age with a 1-hour fallback.

### 8.2 `buildAuthorizeUrl`

Uses `buildOAuthAuthorizeUrl` against
`https://accounts.google.com/o/oauth2/v2/auth`.

- Requires `clientId`, `redirectUri`, `state`, and non-empty `scopes`.
- `authKind: 'oidc'` defaults scopes to `openid email profile` when omitted.
  When `nonce` is used, the caller stores it with the OAuth state record and
  passes it to `verifyIdToken` on the callback; the driver does not persist it.
- `authKind: 'service_account'`, `static_token`, or `app_installation` throws
  `connector.unsupported`.
- `authKind: 'oauth2_pkce'` requires a verifier or challenge through
  `resolveOAuthCodeChallenge(..., { required: true })`.
- Defaults `access_type=offline` and `include_granted_scopes=true` for OAuth
  kinds. `prompt` is only sent when provided.
- Sends `login_hint`, `hd`, `nonce`, and `extraParams` when provided.
- PKCE uses S256 only.

### 8.3 `exchangeCode`

POSTs to `https://oauth2.googleapis.com/token` with
`clientAuth: 'body'` and form fields `client_id`, `client_secret`, `code`,
`redirect_uri`, `grant_type=authorization_code`, and `code_verifier` when
present. Stores `id_token` in `ConnectorTokens.idToken` when returned.

### 8.4 `refreshTokens`

POSTs `grant_type=refresh_token` with `client_id`, `client_secret`, and the
current refresh token. Preserves the previous refresh token and ID token when
the response omits them. Wraps non-network failures as
`connector.refresh_failed`.

Service-account tokens have no refresh token. Calling `refreshTokens` for one
throws `connector.refresh_failed` with a message telling the caller to re-run
`exchangeServiceAccount`; the driver does not store or re-mint service-account
scopes or delegation subjects behind the caller's back.

### 8.5 `revoke`

POSTs to `https://oauth2.googleapis.com/revoke` with the refresh token when
present, otherwise the access token. Google revokes all scopes granted to the
client for that user when a refresh token is revoked.

### 8.6 `getProfile`

Calls `GET https://openidconnect.googleapis.com/v1/userinfo` with the bearer
token. Returns:

```ts
{ id: sub, name: name ?? email, ...(email ? { username: email } : {}) }
```

Missing `sub` throws `connector.invalid_response`. Service-account tokens are
for API calls, not UserInfo; calling `getProfile` with one is expected to fail
with the provider's auth error.

### 8.7 `exchangeServiceAccount`

Signs an RS256 JWT and exchanges it for an access token:

```ts
exchangeServiceAccount(input: { scopes: string[]; subject?: string }): Promise<ConnectorTokens>
```

JWT claims: `iss` = service account email, `scope` = space-joined scopes,
`aud` = `https://oauth2.googleapis.com/token`, `iat` = now, `exp` = now + 3600,
and optional `sub` for domain-wide delegation. Header includes `kid` when
`privateKeyId` is configured. Token request form:
`grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer` and `assertion`.

```ts
export interface GoogleServiceAccountJwtInput {
  serviceAccountEmail: string
  privateKeyPem: string
  privateKeyId?: string
  scopes: string[]
  subject?: string
  nowSeconds?: number
}
```

Empty scopes, missing credentials, or invalid keys throw
`connector.invalid_request`. Token endpoint failures map to
`connector.auth_failed` (invalid grant/client) or `connector.invalid_response`.

The returned tokens have no refresh token, carry the requested scopes (from the
response when present, otherwise from the input), and expire after about one
hour. Callers re-call `exchangeServiceAccount` before expiry; `refreshable`
reflects OAuth refresh support, not service-account re-minting.

### 8.8 `verifyIdToken`

Verifies an ID token against `https://www.googleapis.com/oauth2/v3/certs`.

Audience source: the call's `audience` overrides `options.clientId`; if neither
is set, verification throws `connector.invalid_request`. The audience check is
never skipped. `hd` is a per-call input only; there is no driver-level default.
The standalone `verifyGoogleIdToken` requires `audience` for the same reason.

Failure contract: any signature or claim failure throws
`ConnectorError('connector.auth_failed')` with a short message and no token
contents. A structurally malformed JWT or JWKS response throws
`connector.invalid_response`; fetch failures use the shared network/provider
mapping. It never returns `null` or `false`.

Checks:

- JWT structure and `alg=RS256`; reject `none`, HS256, and missing `kid`.
- Signature with the matching JWK; refetch once on unknown `kid`.
- `iss` is `https://accounts.google.com` or `accounts.google.com`.
- `aud` equals the configured/input audience, or contains it when an array.
- When `azp` is present, it equals the configured audience.
- `exp` is in the future and `iat`/`nbf` are not in the future, with 60 seconds
  of clock skew.
- `nonce` matches when supplied.
- `hd` matches when supplied; a token without `hd` fails a requested domain.
- `sub` is present.

Returns typed claims:

```ts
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
```

The driver method uses a per-driver JWKS cache. The standalone
`verifyGoogleIdToken` fetches fresh keys through the shared allowlist client and
accepts `fetch`/`now` overrides.

### 8.9 `verifyWebhook`

Compares the `X-Goog-Channel-Token` header to `secret` with
`constantTimeEqualText`. Missing or empty values return `false`. This covers
Drive and Calendar push channels.

### 8.10 `verifyPubSubPush`

Verifies the `Authorization: Bearer <JWT>` header used by Gmail Pub/Sub push:

```ts
export interface GooglePubSubPushInput {
  authorization?: string
  audience?: string
  serviceAccountEmail?: string
}
```

- Audience: the call's `audience` overrides `options.webhookAudience`; if
  neither is set, throws `connector.invalid_request` rather than skipping the
  check.
- Calls the ID-token verifier, then requires `email_verified === true`.
- Requires the `email` claim to equal `serviceAccountEmail` (call input) or
  `pushServiceAccountEmail` (driver option) when either is configured; the
  email check is defense-in-depth and is skipped only when neither is set.
- Returns `false` for a missing/malformed header or any `connector.auth_failed`;
  `connector.invalid_response`, JWKS, and network failures still throw so
  outages are visible.

### 8.11 `request`

```ts
request<T>({
  connection,
  baseUrl: 'gmail' | 'drive' | 'calendar' | 'people' | 'youtube' | 'userinfo',
  path: '/users/me/messages',
  method: 'GET',
  query,
  body
}): Promise<T>
```

- Requires a known `baseUrl` key.
- Uses `joinConnectorPath` to reject `..`, backslashes, query strings, and
  hashes in `path`.
- Sends `authorization: Bearer <accessToken>` and JSON bodies.
- All requests still pass through the shared allowlist/SSRF client.

## 9. Scope map

`GOOGLE_SCOPES` exposes the common scopes so callers do not hand-type URLs:

```ts
{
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
}
```

The driver does not add scopes silently. Callers pass the minimal set they
need; `drive.file` and `gmail.readonly` are the recommended starting points for
file access and mailbox reads.

## 10. Crypto additions

`src/crypto.ts` gains one verification helper:

```ts
verifyRs256Jwk(jwk: JsonWebKey, signingInput: string, signature: Uint8Array): Promise<boolean>
```

It imports the JWK with `RSASSA-PKCS1-v1_5` / SHA-256 and verifies with
WebCrypto. The existing `signRs256`, base64url, and constant-time helpers stay
unchanged.

## 11. Error mapping

- Missing credentials, unknown `baseUrl`, invalid path, invalid scopes: `connector.invalid_request`.
- Service account or OAuth grant rejection: `connector.auth_failed`.
- 401: `connector.auth_failed`.
- 403: `connector.scope_missing`.
- 404: `connector.not_found`.
- 429: `connector.rate_limited`, retryable, with `Retry-After`.
- 5xx: `connector.provider_unavailable`, retryable.
- Malformed token/JWKS/profile responses: `connector.invalid_response`.
- ID-token signature/claim failures: `connector.auth_failed`.
- Missing OIDC audience: `connector.invalid_request`.
- Service-account `refreshTokens` call: `connector.refresh_failed`.
- Redirects and blocked hosts: `connector.host_blocked`.
- Network failures before a response: `connector.network`, retryable.

No automatic retries.

## 12. Tests

`tests/google.test.mjs` covers:

1. Authorize URL: OAuth defaults, PKCE S256, OIDC default scopes, nonce, `hd`,
   `login_hint`, `prompt`, `extraParams`, and service-account rejection.
2. Code exchange: form fields, body client auth, `id_token` capture, refresh
   token expiry, and invalid grant mapping.
3. Refresh: preserves refresh token and ID token when omitted.
4. Revoke: uses refresh token first, access token otherwise.
5. Service account JWT: header/claims, `kid`, optional `sub`, RS256 signature
   verified with a generated key, token exchange form, returned scopes, and
   `refreshTokens` rejecting a service-account token with
   `connector.refresh_failed`.
6. OIDC verification: valid token, wrong audience, wrong issuer, expired token,
   nonce mismatch, `hd` mismatch, missing audience, unknown `kid` refetch,
   `alg=none` rejection, and the `auth_failed` versus `invalid_response` split,
   using a mocked JWKS response and a generated RSA key.
7. Request: base URL selection, bearer header, query/body, unknown base URL,
   path traversal, host rejection, and 429/5xx mapping.
8. Profile: `sub`/name/email mapping and missing `sub`.
9. Webhooks: channel-token match/mismatch and Pub/Sub push accept/reject.
10. Cross-subpath `instanceof ConnectorError` from `dist/google.js` against
    `dist/index.js`.
11. Capabilities and provider registry include `google`.

## 13. Package wiring

- `src/google.ts` added.
- `src/index.ts` keeps shared exports; Google-specific exports stay in
  `./google`.
- `tsup.config.ts` adds `google: 'src/google.ts'`.
- `package.json` adds the `./google` export.
- `scripts/prepare-dist.mjs` adds `google` to the entry list.
- `README.md` adds the driver row, auth kinds, API base table, scope guidance,
  service-account example, and OIDC verification note.
- `.changeset/tm-connectors-0-1-0.md` mentions Google.

## 14. Decisions left to the builder

- Exact wording of README examples and JSDoc.
- Whether to expose additional scope aliases beyond the listed common set.
- Whether the JWKS cache should be keyed by URL or shared per driver; the
  design assumes per driver, one cert URL.
- Test fixture layout for generated RSA keys.

## 15. Verification

Run, in order:

```bash
pnpm --dir packages/tm-connectors test
pnpm --dir packages/tm-connectors typecheck
pnpm check:boundaries
pnpm pack:verify
pnpm test
pnpm build
```

The change is complete when the Google test file passes, the package packs with
the `./google` subpath, boundaries pass, and the repo-wide test/build gates
still pass.
