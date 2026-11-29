# Configuration

What "configuration" means in this platform, where a value comes from, and who
is allowed to read it.

## Three kinds of configuration

Mixing them is the usual source of a leaked secret or a stale deploy, so they are
separated by location and by read path.

| Kind | Where it lives | Read by | Rotates |
|---|---|---|---|
| **App-local settings** | each app's `.env` / `runtimeConfig` | that app's own process | redeploy |
| **Hub-stored config rows** | `app_configs` in the hub's PostgreSQL | hub API, scoped per `app_id` | admin edit, no redeploy |
| **Secrets** | hub`connections` (AES-256-GCM) or a process env var | the server process only | admin edit |

A value belongs to the first kind unless an admin must change it without a
redeploy. It belongs to the third kind the moment it authenticates something.

## Hub-stored configs

`app_configs` rows are categorised by module (`general`, `auth.*`, `mail`,
`cloudinary`, `firebase`, `webpush`, `features`) and typed `text`, `textarea`,
`json`, `secret` or `boolean`.

- **`is_secret: true`** values are encrypted with AES-256-GCM using
  `AUTH_JWT_SECRET` before write, decrypted only on an authorized read. There is
  no API path that returns the plaintext to a browser.
- **Public** values are served unauthenticated from
  `GET /api/v1/apps/:appId/configs/public`. Only values that are safe in a page
  source belong here — a Firebase web API key or a VAPID public key. A secret
  added to the public list is a leak, not a config change.

## Precedence

For a hub-stored value, the first that exists wins:

1. the app's own row (`scope` = app) — explicit per-app override
2. the **tenant** row (`scope_type = 'tenant'`), when the app belongs to a tenant
3. the default written by `seedDefaultConfigs` at provision time

Public reads apply exactly this order: tenant rows are loaded first, then
app-specific rows overwrite them. Secrets have no tenant fallback — a secret is
read by `(app_id, key)` only.

An **empty string is a value**, not an absence. It is a deliberate "unset this",
and treating it as missing is how a tenant override reappears after an app set it
to empty.

For an app-local setting, the first that exists wins:

1. an environment variable at runtime
2. the `.env` file shipped with the app
3. the default in `runtimeConfig`

Nuxt reads `.env` at build time for `NUXT_PUBLIC_*`, which is why a public value
that must change per deploy belongs in the hub row instead.

## Validation

There is no shared schema package wired into config loading. What exists:

- `tm-validators` provides Zod schemas for request payloads.
- A config row's `type` is enforced where it is read (a `json` row is parsed; a
  `boolean` row is compared against `'true'`).
- `AUTH_JWT_SECRET` and the JWT key material are checked at startup by each app;
  a production process with neither refuses to issue or accept tokens.

**Planned, not implemented:** a single schema that validates every config row at
boot, and a config-diff command. Until then, a malformed `json` row surfaces at
first read, not at deploy.

## What must never be in a shipped package

The packages in this repository carry no secrets, no credentials and no
environment reads. A value that authenticates something is passed *into* a
package by its caller:

- `tm-ai-client` receives a provider key and seals it with a host-supplied
  `AI_CONFIG_SECRET`.
- `tm-hub-client` receives a hub token.
- `tm-mongo` receives a URI and a `createConnection` function.

`docs/security-review.md` holds the tarball inspection that verifies this.

## Related

- Secrets and session keys: [`authentication.md`](./authentication.md)
- Connection rows and grants: [`database/README.md`](./database/README.md)
