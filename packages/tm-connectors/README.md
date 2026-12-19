# @tuanmjnh/tm-connectors

Standalone-first external connector contracts, shared OAuth 2.0 / webhook engines,
and thin platform drivers for Facebook, Zalo, TikTok, Telegram, Notion, GitHub, and Google.

Zero runtime dependencies. Uses injected `fetch` and WebCrypto. The root entry and
shared protocol helpers are browser-safe; platform drivers accept credentials and
tokens at call time and belong on the server.

## Install

```bash
pnpm add @tuanmjnh/tm-connectors
```

## Entry points

| Subpath | Contents |
|---|---|
| `@tuanmjnh/tm-connectors` | Contracts, `ConnectorError`, provider ids, capabilities, URL/SSRF guards, pure crypto and webhook helpers |
| `@tuanmjnh/tm-connectors/oauth` | State store, PKCE, authorize URL builder, token exchange/refresh/revoke engine |
| `@tuanmjnh/tm-connectors/webhooks` | Raw-body signature verification, timestamp window, delivery deduplication |
| `@tuanmjnh/tm-connectors/facebook` | Facebook Pages / Instagram Graph OAuth2 driver |
| `@tuanmjnh/tm-connectors/zalo` | Zalo Login v4 + Zalo OA driver |
| `@tuanmjnh/tm-connectors/tiktok` | TikTok Login Kit + Display API driver (Content Posting gated) |
| `@tuanmjnh/tm-connectors/telegram` | Telegram Bot API driver + Login Widget verification |
| `@tuanmjnh/tm-connectors/notion` | Notion public OAuth driver + verification handshake parser |
| `@tuanmjnh/tm-connectors/github` | GitHub OAuth App + GitHub App JWT/installation token driver |
| `@tuanmjnh/tm-connectors/google` | Google OAuth2/PKCE, service-account JWT, OIDC ID token, and Gmail/Drive/Calendar/People/YouTube requests |

## Drivers

Each driver exposes `id`, `authKinds`, `allowedHosts`, `getCapabilities()`, and the
supported methods from `ConnectorDriver`. Generated requests pin the provider base
URL, reject non-HTTPS/private/non-allowlisted hosts, refuse redirects, and map
provider HTTP errors (including 429 `Retry-After`) to `ConnectorError` with
structured retry hints. No automatic retries are performed.

| Driver | Auth kinds | Webhook verification |
|---|---|---|
| `facebook` | `oauth2`, `oauth2_pkce` | `X-Hub-Signature-256` HMAC-SHA256 (hex) |
| `zalo` | `oauth2_pkce` (required) | `X-ZEvent-Signature` + `app_id`/timestamp binding |
| `tiktok` | `oauth2_pkce` (required) | Not supported (response polling only) |
| `telegram` | `static_token` | `X-Telegram-Bot-Api-Secret-Token` constant-time compare; Login Widget via `verifyTelegramLoginWidget` |
| `notion` | `oauth2` | `X-Notion-Signature` (`sha256=` HMAC-SHA256 hex); handshake via `parseNotionVerificationHandshake` |
| `github` | `oauth2`, `oauth2_pkce`, `app_installation` | `X-Hub-Signature-256` HMAC-SHA256 (hex) |
| `google` | `oauth2`, `oauth2_pkce`, `service_account`, `oidc` | X-Goog-Channel-Token constant-time compare; Gmail Pub/Sub OIDC via verifyPubSubPush |

TikTok Content Posting paths (`/post/publish...`) throw `connector.unsupported`
unless the driver is created with `enableContentPosting: true`; the capability flags
follow the same flag.

## Usage

```ts
import { ConnectorError, assertAllowedConnectorUrl } from '@tuanmjnh/tm-connectors'
import { createOAuthStateStore, createPkcePair } from '@tuanmjnh/tm-connectors/oauth'
import { createGitHubDriver } from '@tuanmjnh/tm-connectors/github'

const states = createOAuthStateStore()
const { state } = states.issue()
const { codeVerifier, codeChallenge } = await createPkcePair()

const github = createGitHubDriver({
  clientId: process.env.GITHUB_CLIENT_ID!,
  clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  fetch // optional; defaults to globalThis.fetch
})

const authorizeUrl = await github.buildAuthorizeUrl!({
  redirectUri: 'https://app.example.com/api/connectors/github/callback',
  state,
  codeVerifier
})

const tokens = await github.exchangeCode!({
  code: 'returned-code',
  redirectUri: 'https://app.example.com/api/connectors/github/callback',
  codeVerifier
})

// Verify against the exact raw request body before parsing JSON.
const valid = await github.verifyWebhook!({
  headers: request.headers,
  rawBody,
  secret: process.env.GITHUB_WEBHOOK_SECRET!
})

// On disconnect, attempt remote revocation; callers should delete local records
// even when the provider revoke call fails.
await github.revoke!({ provider: 'github', externalAccountId: '1', tokens, connectedAt: new Date().toISOString() })
```

### GitHub App installation tokens

```ts
import { createGitHubDriver } from '@tuanmjnh/tm-connectors/github'

const githubApp = createGitHubDriver({
  appId: process.env.GITHUB_APP_ID!,
  privateKeyPem: process.env.GITHUB_APP_PRIVATE_KEY!,
  fetch
})

const installation = await githubApp.createInstallationToken('12345')
```

`createGitHubAppJwt` / `createAppJwt` sign RS256 JWTs with WebCrypto. Accepts PKCS#8
(`PRIVATE KEY`) and PKCS#1 (`RSA PRIVATE KEY`) RSA keys.

### Google APIs

`createGoogleDriver` exposes one multi-host driver. `driver.request` only targets keys of `GOOGLE_API_BASES`:
`gmail`, `drive`, `calendar`, `people`, `youtube`, and `userinfo` (additional arbitrary URLs are rejected).

Recommended minimal scopes: `gmail.readonly`, `drive.file`, `calendar.readonly`,
`contacts.readonly`, and `youtube.readonly` (see `GOOGLE_SCOPES`).

```ts
import {
  createGoogleServiceAccountJwt,
  createGoogleDriver,
  GOOGLE_SCOPES
} from '@tuanmjnh/tm-connectors/google'

const google = createGoogleDriver({
  clientId: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
  privateKeyPem: process.env.GOOGLE_PRIVATE_KEY!,
  fetch
})

// Service-account JWT bearer flow (optional subject for domain-wide delegation).
const assertion = await createGoogleServiceAccountJwt({
  serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
  privateKeyPem: process.env.GOOGLE_PRIVATE_KEY!,
  scopes: [GOOGLE_SCOPES.driveFile]
})
const tokens = await google.exchangeServiceAccount({ scopes: [GOOGLE_SCOPES.driveFile] })

const messages = await google.request({
  connection: {
    provider: 'google',
    externalAccountId: 'sub-1',
    tokens: { accessToken: tokens.accessToken },
    connectedAt: new Date().toISOString()
  },
  baseUrl: 'gmail',
  path: '/users/me/messages'
})
```

Service-account access tokens have no refresh token; `refreshTokens` does not apply to
them (call `exchangeServiceAccount` again before expiry). OAuth2 web/PKCE tokens and OIDC
ID tokens use `buildAuthorizeUrl`, `exchangeCode`, `refreshTokens`, `revoke`,
`verifyIdToken`, `verifyWebhook` (Drive/Calendar `X-Goog-Channel-Token`), and
`verifyPubSubPush` (Gmail Pub/Sub OIDC ID token).

### Server-only secrets and token storage

- Keep `appSecret`, `clientSecret`, `appSecret`, bot tokens, private keys, and webhook
  secrets on the server. Do not expose them through browser bundles,
  `runtimeConfig.public`, API responses, or error messages.
- This package never persists tokens. Callers must encrypt `ConnectorConnection.tokens`
  (for example with AES-256-GCM) before storage, rotate ciphertext on refresh, and
  store only ciphertext plus metadata.
- Request minimal scopes; pass broader scopes explicitly at connect time.
- `ConnectorError` redacts by carrying only structured fields (`code`, `providerId`,
  `status`, `retryable`, `retryAfterMs`, sanitized `message`).

## Development

```bash
pnpm --dir packages/tm-connectors typecheck
pnpm --dir packages/tm-connectors test
```
