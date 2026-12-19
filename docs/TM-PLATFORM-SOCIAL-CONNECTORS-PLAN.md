# TM-Platform — External Connectors Plan (Facebook / Zalo / TikTok / Telegram / Notion / GitHub)

**Status:** `planned` — no code exists yet. This document is the design plan for a future
`@tuanmjnh/tm-connectors` package and its consumption by `tm-admin` / `tm-hub`.
**Date:** 2026-12-19

## 1. Goal

One standalone-first package that lets any TM app authorize, store, and call external
platform accounts for the owner's own connected accounts (publishing, messaging, reading
workspace data, receiving webhooks), without each app re-implementing OAuth, token
refresh, webhook verification, or SSRF guards.

**In scope:** Facebook (Pages / Instagram Graph), Zalo (Login + Zalo OA), TikTok (Login Kit
+ Content Posting), Telegram (Bot API + Login Widget), Notion (public OAuth integration),
GitHub (OAuth App + GitHub App / webhooks).

**Out of scope:** scraping, unofficial private endpoints, paid ad management, and
user-to-user inbox sync beyond official APIs.

## 2. Architecture principles (per `AGENTS.md`)

1. **Standalone-first, Hub-optional.** Core contracts and adapters work with zero
   `@tuanmjnh/tm-hub-client` imports. Hub-relayed credentials live behind `./hub`.
2. **Protocol-first grouping.** Shared engines are grouped by wire protocol; platforms
   are thin drivers on top:
   - `./oauth` — OAuth 2.0 authorization-code (+ PKCE), state/nonce, token exchange, refresh, revoke
   - `./webhooks` — raw-body signature verification helpers
   - `./facebook`, `./zalo`, `./tiktok`, `./telegram`, `./notion`, `./github` — per-platform drivers
3. **Zero runtime dependencies.** Use `fetch` (injected `ConnectorHttpClient`) and WebCrypto.
   No platform SDKs in the package. Node-only APIs stay out of browser-safe entries.
4. **Server/client separation.** Client secrets, bot tokens, signing secrets, and token
   storage helpers live only in server entrypoints; the browser entry exposes types,
   capability metadata, and redirect-URL builders only.
5. **No secrets in `runtimeConfig.public`.** Same redaction rules as `tm-core`.

## 3. Planned package layout

```text
packages/tm-connectors/
  src/
    index.ts            # contracts, registry, capability model, guard exports (browser-safe)
    oauth.ts            # generic OAuth2 + PKCE + state engine (./oauth)
    webhooks.ts         # signature verification primitives (./webhooks)
    facebook.ts         # ./facebook
    zalo.ts             # ./zalo
    tiktok.ts           # ./tiktok
    telegram.ts         # ./telegram
    notion.ts           # ./notion
    github.ts           # ./github
    hub.ts              # ./hub — optional adapter using tm-hub as credential relay
  tests/*.test.mjs
```

`package.json` exports mirror `tm-auth` / `tm-storage` subpath style (`import`/`require`/`types`).

## 4. Core contracts (sketch)

```ts
export type ConnectorProviderId =
  | 'facebook' | 'zalo' | 'tiktok' | 'telegram' | 'notion' | 'github'

export type ConnectorAuthKind = 'oauth2' | 'oauth2_pkce' | 'static_token' | 'app_installation'

export interface ConnectorCapabilities {
  publishPost: boolean
  publishMedia: boolean
  sendMessage: boolean
  readProfile: boolean
  readContent: boolean
  readWorkspace: boolean
  webhooks: boolean
  refreshable: boolean
}

export interface ConnectorTokens {
  accessToken: string
  refreshToken?: string
  tokenType?: string
  scopes?: string[]
  expiresAt?: string
  refreshExpiresAt?: string
}

export interface ConnectorConnection {
  provider: ConnectorProviderId
  externalAccountId: string
  displayName?: string
  tokens: ConnectorTokens          // always encrypted at rest by caller's cipher
  metadata?: Record<string, unknown>
  connectedAt: string
}

export interface ConnectorDriver {
  readonly id: ConnectorProviderId
  getCapabilities(): ConnectorCapabilities
  /** Fixed outbound hostnames; every request must match or be rejected (anti-SSRF). */
  readonly allowedHosts: readonly string[]
  buildAuthorizeUrl?(input: {
    redirectUri: string
    state: string
    codeVerifier?: string
    scopes?: string[]
  }): string
  exchangeCode?(input: { code: string; redirectUri: string; codeVerifier?: string }): Promise<ConnectorTokens>
  refreshTokens?(current: ConnectorTokens): Promise<ConnectorTokens>
  revoke?(connection: ConnectorConnection): Promise<void>
  getProfile?(accessToken: string): Promise<{ id: string; name?: string; username?: string }>
  verifyWebhook?(input: {
    headers: Record<string, string | undefined>
    rawBody: string | Uint8Array
    secret: string
  }): boolean
  request?<T>(input: {
    connection: ConnectorConnection
    path: string
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    query?: Record<string, string | number | undefined>
    body?: unknown
  }): Promise<T>
}
```

Optional `./hub` driver wraps `tm-hub-client` connector endpoints the same way
`tm-auth/hub` wraps hub auth: capability flags only report `true` when the backing hub
method exists, otherwise methods throw `ConnectorError('connector.unsupported')`.

## 5. Per-platform driver scope

| Provider | Auth kind | First-version actions | Webhook verification |
|---|---|---|---|
| **Facebook / Instagram Graph** | OAuth2 (long-lived user→page token exchange) | Page list, publish Page post, publish IG media (container + publish), read insights (basic) | `X-Hub-Signature-256` HMAC-SHA256 of raw body with app secret; `hub.verify_token` handshake for `GET` |
| **Zalo** | OAuth2 (Zalo Login v4) + Zalo OA token (refresh-token flow) | OA profile, send OA message (within policy window), receive OA events | Zalo `mac` sha256 check over sorted params, constant-time compare |
| **TikTok** | OAuth2 + PKCE | Login Kit profile (`user.info.basic`), Display API list videos, Content Posting API (direct post gated behind app audit flag) | No general webhook; response polling only |
| **Telegram** | Static bot token (`static_token`) + Login Widget hash check | `getMe`, `sendMessage`, `sendPhoto`, `sendDocument`, `setWebhook` with `secret_token` | `X-Telegram-Bot-Api-Secret-Token` constant-time compare; Login Widget HMAC-SHA256 (`SHA256(bot_token)` key) |
| **Notion** | OAuth2 public integration (no refresh token) | Search, retrieve database/page, query database, create/update page, append blocks | Verification handshake token; `X-Notion-Signature` HMAC-SHA256 |
| **GitHub** | OAuth App (`oauth2`) and GitHub App (`app_installation`: RS256 JWT → installation token, 1h TTL) | Profile, repositories, issues, pull requests, comments, releases | `X-Hub-Signature-256` HMAC-SHA256; delivery ID dedupe |

Each driver pins an explicit API base URL + version string in config, never interpolating
user input into the host.

## 6. Security requirements (non-negotiable)

- **Outbound allowlist:** the shared HTTP layer rejects any URL whose host is not in the
  driver's `allowedHosts`; redirects are refused or re-validated per hop. Private/link-local
  IPs and non-HTTPS schemes are rejected (same policy as `tm-ai-client` SSRF guard).
- **OAuth state & PKCE:** random `state` bound to a single-use server-side record with TTL;
  PKCE (`S256`) mandatory for TikTok and default-on for all OAuth2 drivers.
- **Token storage:** this package never persists plaintext tokens. Callers inject an
  encrypt/decrypt cipher (AES-256-GCM, same pattern as hub's `apiKeyCipher`); stored
  connections keep only ciphertext + metadata. Refresh writes rotate the ciphertext.
- **Webhook verification:** must verify against the exact raw request body before JSON
  parsing; constant-time comparison; timestamp/replay window where the provider supplies one.
- **Least privilege:** default scope sets are minimal; broader scopes must be requested
  explicitly at connect time.
- **Secret handling:** app secrets / bot tokens / webhook secrets are server-only, never
  returned in API responses, and redacted from errors/logs.
- **Revocation:** disconnect calls provider revoke where supported and deletes the stored
  connection even if remote revoke fails.

## 7. Storage & Hub integration

- Connection records are persisted by the consuming app (or `tm-hub`) using a new
  `tm-data-contracts` collection contract (`connectors`): `ownerId`, `provider`,
  `externalAccountId`, `encryptedTokens`, `scopes`, `metadata`, timestamps, unique index on
  `(ownerId, provider, externalAccountId)`.
- `@tuanmjnh/tm-connectors/hub` mirrors the auth adapter: apps can either hold provider
  app credentials themselves (standalone) or delegate token exchange/refresh to Hub.
- `tm-admin` exposes `/api/connectors/:provider/{start,callback,list,disconnect}` routes and
  a **Connections** settings UI per role; tokens never reach the browser.

## 8. Phased delivery

| Phase | Deliverable | Exit gate |
|---|---|---|
| 0 | Package scaffold, contracts, capability model, outbound allowlist guard, error codes (`connector.*`) | `pnpm --dir packages/tm-connectors build && typecheck` + guard tests |
| 1 | `./oauth` engine (state, PKCE, exchange, refresh, revoke) and `./webhooks` signature primitives | unit tests for state single-use, PKCE, signature constant-time compare |
| 2 | Platform drivers: `./telegram`, `./github`, `./notion`, `./facebook`, `./zalo`, `./tiktok` (independent, parallelizable) | per-driver tests against mocked fetch; allowlist rejection tests; webhook vector tests |
| 3 | `./hub` adapter + `tm-data-contracts` `connectors` collection + encryption seam | boundary check, contract tests, pack verify |
| 4 | `tm-admin` API routes + Connections UI; docs and catalog updates | `verify-core` + manual connect/disconnect smoke per provider |

## 9. Verification gates

```bash
pnpm build
pnpm typecheck
pnpm test
pnpm check:boundaries
pnpm pack:verify
```

## 10. Risks & open questions

- **Meta app review / permissions:** Page publish and IG content publishing require
  approved permissions; driver must surface `connector.scope_missing` clearly.
- **TikTok Content Posting audit:** direct-post endpoints are unavailable until the app
  passes TikTok's audit; keep the driver feature-flagged until then.
- **Zalo OA token lifetimes and policy window:** message sending is restricted by Zalo OA
  policy; document the limits and do not promise inbox sync.
- **API version drift:** pin per-driver API version config; add a release-note watch item.
- **Notion webhook verification details:** confirm current signature header format before
  implementing `./notion` webhooks (design can ship without webhooks first).
- **Rate limits:** each driver maps provider 429/retry-after into structured retry hints;
  no automatic retry storms.

## 11. Decision log follow-up

Once Phase 0 lands, add an ADR under `docs/decisions/` recording the protocol-first driver
split, the allowlist SSRF policy, and the injected-cipher token storage boundary.
