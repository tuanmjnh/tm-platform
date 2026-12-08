# Architecture

How the shared packages fit together and where the runtime boundaries sit.

Status: this documents what exists. Anything not implemented is labelled
**planned** — see [Compatibility and gaps](#compatibility-and-gaps).

## Layers

```
 consumer apps        tm-hub    tm-tools    tm-studio    tm-trading
                      (Nuxt 3/4 + Nitro, Electron for the desktop apps)
                              |
                +-------------+-------------+
                |                           |
           tm-hub-client                 tm-ui
        (control plane SDK)        (Nuxt UI components)
                |                           |
                +-------------+-------------+
                              |
                          tm-core
             (format, slug, text, codec, image,
              route tree, menu tree, RBAC evaluator)
                              |
                +-------------+-------------+
                |                           |
           tm-types, tm-utils         tm-validators
                |                           |
              (no dependencies)          zod
```

`tm-ai-client`, `tm-cut-core` and `tm-mongo` hang off the side of that spine:
they are consumed by whichever app needs them, and none of them imports another
package.

## Dependency rules

1. **A package never imports an app.** No `@/`, `~/`, `#shared` or relative path
   that leaves the package directory.
2. **`tm-core` has no runtime dependency.** That is what lets `tm-ui` (browser),
   a Nitro server and an Electron main process all load it.
3. **`tm-ui` may import `tm-core`, never the reverse.** The layering is one edge
   deep, so a cycle is not expressible.
4. **Integrations stay optional.** `tm-mongo` takes `mongoose.createConnection`
   as a parameter instead of depending on mongoose; `tm-ui` declares Vue and
   Nuxt UI as peers.
5. **Data-plane clients carry no credentials.** `tm-ai-client` calls a provider
   with a key its caller supplies; `tm-hub-client` sends a hub token its caller
   supplies. Neither reads an environment variable.

The full table of who owns what, and which of these rules CI enforces, is in
[`audits/platform-package-boundaries.md`](./audits/platform-package-boundaries.md).

## Runtime boundaries

| Package | Browser | Node / Next SSR / Nitro | Electron renderer | Electron main |
|---|---|---|---|---|
| `tm-types`, `tm-utils`, `tm-validators` | yes | yes | yes | yes |
| `tm-data-contracts` | yes (`./types`, `./registry` 0-dep) | yes | yes | yes |
| `tm-admin-contracts` | yes (`./types` has 0 runtime JS) | yes | yes | yes |
| `tm-core` | yes | yes | yes | yes |
| `tm-auth` | yes | yes (SSR session manager isolated per request) | yes | yes |
| `tm-storage` | memory / S3 / `./hub` | yes (`./local` Node-only) | yes | yes |
| `tm-ai-client` | yes (fetch) | yes (fetch) | yes | yes |
| `tm-chrome-ai` | yes (Chrome Built-in AI) | SSR-safe import (`UNSUPPORTED` outside Chrome) | yes (Chromium renderer) | no |
| `tm-hub-client` | yes (fetch) | yes (fetch) | yes | yes |
| `tm-mongo` | no — Node only | yes | no | yes |
| `tm-nuxt` | yes (Nuxt 4) | Nuxt / Nitro only | yes | no |
| `tm-cut-core` | yes (pure) | yes | yes | yes |
| `tm-ui` | yes — Nuxt UI 4 and Vue 3 required | SSR only via Nuxt (**never React/Next**) | yes | no |

`tm-core`'s `downloadFile` is the one browser-only export; everything else in
the package is safe to call on either side.

`tm-core` is *almost* platform-free: the format, slug, text, codec, tree and RBAC
helpers touch no ambient API at all. The one exception is `downloadFile` in
`src/io/index.ts`, which drives `document` and `URL` to save a blob — it guards
with `typeof document !== 'undefined'` and returns early on a server, so calling
it from Nitro is a no-op rather than a crash. Treat it as browser-only anyway.

## SSR and the client/server split

Every app in this platform is a Nuxt app with a Nitro server. The shared
packages are loaded on both sides, which forces one rule that is easy to break:

- A **shared** helper may be reached from `app/` and `server/`; it must not read
  a platform global that only one side has.
- A **policy** that needs a secret (a hub app secret, a provider key) belongs to
  the server, and the client must call it over an API route. `tm-hub-client`
  supports this: it takes the token as a parameter rather than reading storage.

`tm-ui`'s `useMenuTree` is the reference example — filtering happens on the
client (so the sidebar can react), but it is given a `hasPermission` callback
instead of resolving grants itself.

## Compatibility and gaps

Implemented (reconciled `2026-12-08` against `packages/*/package.json` — see [`docs/package-catalog.md`](./package-catalog.md)):

- All 15 packages in `packages/*`: `tm-types` (`0.2.0`), `tm-validators` (`0.3.0`), `tm-data-contracts` (`0.1.0`), `tm-admin-contracts` (`0.2.0`), `tm-utils` (`0.1.1`), `tm-core` (`0.6.0`), `tm-auth` (`0.1.0`), `tm-storage` (`0.2.0`), `tm-ai-client` (`0.7.0`), `tm-chrome-ai` (`0.3.0`), `tm-mongo` (`0.1.1`), `tm-nuxt` (`0.1.0`), `tm-ui` (`0.4.0`), `tm-hub-client` (`1.2.3`), `tm-cut-core` (`0.1.3`)

**Planned or intentionally out of scope** — do not treat these as available:

- `tm-db-*` — unified database adapters (`tm-mongo` stays an injected-driver connection pool, owning no app schemas or Mongoose models).
- A shared React UI or design-token library (`tm-admin` and `tm-site` own their React/Tailwind/shadcn UI independently; `tm-ui` remains Vue 3 / Nuxt UI 4 only).
- Customer auth (`D3`) and checkout/order mutation contracts (`D5`) remain blocked in `tm-admin-contracts` pending owner approval.

Historical plans live in `docs/plans/`, `docs/superpowers/` and
`docs/phase-0-audit.md`. Where a plan disagrees with this page, this page is
what the code does.
