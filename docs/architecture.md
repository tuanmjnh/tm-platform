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

| Package | Browser | Node / Nitro | Electron renderer | Electron main |
|---|---|---|---|---|
| `tm-types`, `tm-utils`, `tm-validators` | yes | yes | yes | yes |
| `tm-core` | yes | yes | yes | yes |
| `tm-ai-client` | yes (fetch) | yes (fetch) | yes | yes |
| `tm-chrome-ai` | yes (Chrome Built-in AI) | SSR-safe import (`UNSUPPORTED` outside Chrome) | yes (Chromium renderer) | no |
| `tm-hub-client` | yes (fetch) | yes (fetch) | yes | yes |
| `tm-mongo` | no — Node only | yes | no | yes |
| `tm-cut-core` | yes (pure) | yes | yes | yes |
| `tm-ui` | yes — Nuxt UI 4 and Vue 3 required | SSR only via Nuxt | yes | no |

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

Implemented:

- the packages above, at the versions in [`../README.md`](../README.md)
- the RBAC evaluator and the route/menu tree builders in `tm-core`
- `tm-ui`'s menu composable and component set

**Planned, not implemented** — do not treat these as available:

- `tm-nuxt` — a Nuxt module (auto-imports, plugins, middleware). Today each app
  wires the packages by hand; see [`nuxt-integration.md`](./nuxt-integration.md).
- `tm-auth` — an authentication provider adapter with more than one backend.
- `tm-db-*` — database adapters. `tm-mongo` is a connection pool, not an
  adapter; there is no Supabase package.
- a shared admin UI. Each app owns its pages.

Historical plans live in `docs/plans/`, `docs/superpowers/` and
`docs/phase-0-audit.md`. Where a plan disagrees with this page, this page is
what the code does.
