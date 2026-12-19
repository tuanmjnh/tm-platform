# @tuanmjnh/tm-auth

Standalone-first authentication contracts, SSR-isolated session manager, and
adapters for app-owned JWTs, Supabase Auth, and optional TM Hub (`./hub`).
Includes 2FA (TOTP / recovery codes) and Passkey (WebAuthn) contracts plus a
zero-dependency TOTP helper subpath (`./totp`).

Zero runtime dependencies. Does not import `@tuanmjnh/tm-hub-client` in the
standalone entrypoint.

## Install

```bash
pnpm add @tuanmjnh/tm-auth
```

## Adapters

- `createCustomTokenAuthProvider` + `createHmacJwtVerifier` + `verifyBearerToken` (standalone app-owned JWT/session).
  Accepts optional MFA handlers (`verifyMfaHandler`, `getMfaStatusHandler`, `setupMfaHandler`,
  `confirmMfaHandler`, `disableMfaHandler`) and Passkey handlers (`startPasskeyLoginHandler`,
  `finishPasskeyLoginHandler`, `startPasskeyRegistrationHandler`, `finishPasskeyRegistrationHandler`,
  `listPasskeysHandler`, `deletePasskeyHandler`). Missing handlers throw `AuthError('auth.unsupported')`
  and keep `capabilities.mfa` / `capabilities.passkey` false.
- `createSupabaseAuthProvider` + `verifySupabaseServerUser` (injected Supabase client; keep service-role server-only).
- `createHubAuthProvider` via `@tuanmjnh/tm-auth/hub` (optional Hub adapter). Wires
  `verifyTotp`, MFA management, and Passkey methods when present on `hubClient.auth`;
  capabilities only report `mfa` / `passkey` when the backing methods exist.

## 2FA & Passkey contract

`AuthSignInResult` carries `mfaRequired`, `mfaMode: 'verify' | 'setup'`, and
`pendingChallengeToken`. `AuthProvider` exposes optional `verifyMfa`, `getMfaStatus`,
`setupMfa`, `confirmMfa`, `disableMfa` and passkey `startPasskeyLogin`,
`finishPasskeyLogin`, `startPasskeyRegistration`, `finishPasskeyRegistration`,
`listPasskeys`, `deletePasskey`.

Error codes added in `0.2.0`: `auth.mfa_required`, `auth.mfa_invalid`,
`auth.account_locked`, `auth.passkey_failed`.

## `@tuanmjnh/tm-auth/totp`

Pure WebCrypto helpers (no Node-only APIs, works in Node 18+ and browsers):

- `encodeBase32` / `decodeBase32` / `generateTotpSecret`
- `buildOtpAuthUri({ secret, accountName, issuer, digits?, periodSeconds? })`
- `computeTotpCode(secret, { nowMs?, counter?, periodSeconds?, digits? })` (RFC 6238, HMAC-SHA-1)
- `verifyTotpCode({ secret, code, nowMs?, windowSteps?, lastUsedStep? })` — constant-time compare
  across the window, returns `{ valid, reason?, step?, delta? }` and rejects replay via `lastUsedStep`
- `generateRecoveryCodes` (`XXXXX-XXXXX`), `hashRecoveryCode` (SHA-256 hex),
  `consumeRecoveryCode(code, hashes)` (constant-time, single-use removal)
