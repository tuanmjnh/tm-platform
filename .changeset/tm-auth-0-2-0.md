---
"@tuanmjnh/tm-auth": minor
---

Add full 2FA (TOTP) and Passkey (WebAuthn) contracts: `verifyMfa`, `getMfaStatus`, `setupMfa`, `confirmMfa`, `disableMfa`, passkey login/registration/list/delete methods on `AuthProvider`, `mfaMode` on `AuthSignInResult`, new `auth.mfa_*` / `auth.passkey_failed` error codes, hub and custom-token adapter wiring, and a zero-dependency `@tuanmjnh/tm-auth/totp` subpath (RFC 6238 codes, base32, otpauth URI, recovery codes).
