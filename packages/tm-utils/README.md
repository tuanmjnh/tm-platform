# @tuanmjnh/tm-utils

Pure helpers with no browser, Node or Electron import — safe everywhere, including
an Electron main process and a browser bundle.

## Install

```bash
pnpm add @tuanmjnh/tm-utils
```

## What is in it

| Export | Purpose |
|---|---|
| `parseUpstreamAiError(raw, status?)` | Turn a provider's error body into a stable `{ code, status, message }` shape instead of surfacing raw upstream JSON |
| `credentialBelongsTo(ref, { origin, appId })` | Is a stored device credential issued by *this* hub |
| `shouldClearCredential(errorCode)` | Only a definitive rejection clears a credential — never a network error, a 5xx, or a permission refusal |

## The device-credential rule

A device credential is a row in the issuing hub's database. Point an app at a
different hub and the credential is not corrupt — it simply was never that hub's.
Sending it produces a 401 on every call, which a UI then reports as "session
expired", and the user re-authenticates for no reason.

So:

- a credential is offered only to the origin and app id it was issued for
- a mismatched credential is reported as mismatched instead of sent
- clearing happens **only** on `error.deviceUnauthorized` / `error.deviceExpired`
  from the matching hub

## Rules

- **Nothing here reads `process`, `window`, `document` or a filesystem path.**
  The moment one does, the package can no longer be used by the other runtime.
- If a helper needs a platform API, it takes it as a parameter (the pattern
  `tm-mongo` uses for `createConnection`).
