# Authentication and identity

The token model every app in this platform shares, and what is **not** built yet.

## Identity is central, sessions are per app

`tm-hub` is the identity provider. A satellite app does not own a user table; it
accepts a hub-issued JWT and checks that the token was minted for it.

```
user -> tm-hub  POST /api/v1/auth/login
              <- accessToken (short-lived JWT) + refresh token (rotating)
satellite app -> verifies the JWT with the hub's key material
             -> reads sub, appId, roles, permissions, allowedRoutes
```

A satellite never calls the hub on each request. It verifies the signature and
acts on the claims it already has.

## Token claims

```ts
interface AuthPayload {
  sub: string              // user id
  appId: string            // the app this token was issued for
  email: string
  name: string
  roles: string[]          // role ids, e.g. ['admin', 'root']
  permissions: string[]    // flat capability codes; '*' = full access
  allowedRoutes: string[]  // derived, '*'-able
}
```

Two shapes exist and both must grant root: hub tokens carry `roles: string[]`;
older locally-issued tokens carry `role: string`. `isRootClaims` in `tm-core`
reads both plus the `*` wildcard. A satellite that reads only one silently
demotes the other's root sessions — this was a real bug in `tm-tools` and
`tm-studio` before consolidation.

`appId` is the app-scoping claim. A token for app A is rejected by app B unless
it is root or carries `platform.crossapp.read` / `.write`.

## Session lifecycle

- **Access token**: short-lived JWT, signed by the hub, verified offline by each
  app.
- **Refresh token**: rotating. `AUTH_REFRESH_TOKEN_EXPIRY` (default `7d`) sets
  both the stored `refresh_tokens.expires_at` and the browser cookie's `maxAge`,
  so server state and cookie cannot disagree. Every issuer reports
  `refreshExpiresIn` so the client knows the real lifetime.
- **Reuse detection**: presenting an already-rotated refresh token is treated as
  theft and revokes every session for that user. This is why
  `pickRefreshToken()` reads the **cookie first** — a per-tab `useState` goes
  stale after another tab rotates, and a stale token would look like reuse.
- **2FA**: TOTP and Passkey/WebAuthn are hub features. A satellite only sees the
  result: a token or no token.

Refresh rotation and the cookie/state ordering are in `docs/ARCHITECTURE.md`
§20.2 of `tm-hub`; the code is `shared/utils/session.ts` there.

## Server-to-server identity

Two surfaces authenticate the **app**, not a user:

| Surface | Credentials | Used by |
|---|---|---|
| AI relay | `X-App-Id` + `X-App-Secret` | a satellite's server calling the hub's AI relay |
| Storage gateway | `X-App-Id` + `X-App-Secret` | a satellite issuing upload/download grants |

Both compare the secret in constant time and scope every read to that app's own
rows. There is no user in this path and no capability list — the app itself is
the identity, so an endpoint behind it must never accept an `appId` from the
request body.

## Secrets

- Hub secrets (connection credentials, encrypted config rows) are sealed with
  AES-256-GCM under `AUTH_JWT_SECRET`.
- An app's AI config keys are sealed with that app's `AI_CONFIG_SECRET`; the
  store exposes `apiKeyCipher` only.
- JWT signing material (`AUTH_JWT_SECRET`, `AUTH_JWT_PUBLIC_KEYS`) is checked at
  startup. A production process with neither refuses to issue or accept tokens.

## Where the provider contract lives

`@tuanmjnh/tm-auth` ships the multi-backend `AuthProvider` contract and
standalone adapters:

- `createCustomTokenAuthProvider` + `createHmacJwtVerifier` for app-owned JWTs
- `createSupabaseAuthProvider` + `verifySupabaseServerUser` for Supabase Auth
- `createHubAuthProvider` (`@tuanmjnh/tm-auth/hub`) for `tm-hub`
- 2FA (TOTP) & Passkey (WebAuthn) methods plus `@tuanmjnh/tm-auth/totp` helpers

A satellite still accepts only its own hub-issued JWT and keeps the `appId`
constraint; `tm-auth` does not let a token minted for another app through.
An app that needs an identity source not covered by an adapter still adds it
in its own `server/`, next to the hub check.

See [TM-Platform — tm-auth TOTP & Passkey Upgrade](./TM-PLATFORM-TM-AUTH-TOTP-UPGRADE.md)
and [External Connectors Plan](./TM-PLATFORM-SOCIAL-CONNECTORS-PLAN.md).
