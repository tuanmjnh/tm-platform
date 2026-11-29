# Nuxt integration

How an app wires these packages today, by hand. **Planned:** `tm-nuxt`, a module
that would do it for you — it does not exist, and nothing here depends on it.

## What an app does today

There is no module, no plugin auto-import, no middleware generator. Integration is
ordinary Nuxt code:

| Need | Where it goes | Package |
|---|---|---|
| Hub calls, IAM, configs, media, storage, AI relay | `app/composables/useHub.ts` | `@tuanmjnh/tm-hub-client` |
| Permission evaluation | `shared/rbac.ts` (re-exports the evaluator) | `@tuanmjnh/tm-core` |
| Menu filtering in the sidebar | `app/composables/useNavMenu.ts` | `@tuanmjnh/tm-ui` (`useMenuTree`) |
| Server authorization | `server/utils/authz.ts` | `@tuanmjnh/tm-core` |
| UI components | `app/**/*.vue`, imported from the package | `@tuanmjnh/tm-ui` |
| AI calls | `server/utils/aiGateway.ts` or the client | `@tuanmjnh/tm-ai-client` |
| Mongo pool | `server/modules/database/mongo.ts` | `@tuanmjnh/tm-mongo` |

That list is the module `tm-nuxt` would generate. Writing it by hand costs about
forty lines per app and buys full visibility into what is loaded where — which is
why it has not been raced into a module.

## `tm-ui` needs its CSS

`tm-ui` exports `./style.css` and depends on Tailwind v4 being present. A Nuxt app
imports it once:

```ts
// nuxt.config.ts
css: ['@tuanmjnh/tm-ui/style.css']
```

Skipping this yields components that render but have no spacing — a bug that
looks like broken markup.

## Peers, not dependencies

`tm-ui` declares `vue`, `@nuxt/ui`, `@vueuse/core`, `@he-tree/vue`, `sortablejs`
and `@tuanmjnh/tm-core` as peers. That is intentional: the app must own the Vue
instance. Two Vue copies in one bundle manifest as "component rendered no DOM"
and are painful to diagnose.

One real gap: the peer range for `tm-core` is `^0.2.0` while `tm-core` is
`0.4.0`. A caret range on a `0.x` version does not include `0.4.x`. Pinned-commit
installs work today; a registry install would warn. Treat "peer range narrower
than the installed version" as a release-checklist item, not a runtime fact you
can ignore forever.

## SSR and the client/server split

Every app here is Nuxt with Nitro, so a shared helper runs on both sides.

- **Shared code (`#shared/*`)** must not read a platform global that only one side
  has. `tm-core`'s `filterMenuTree` and `buildRouteTree` are pure and safe; its
  `downloadFile` is browser-only and guards itself.
- **A policy that needs a secret** lives in `server/` and is reached over an API
  route. `tm-hub-client` takes the token as a parameter instead of reading storage,
  which is what makes it usable from both sides.
- **Public runtime config** (`NUXT_PUBLIC_*`) is compiled at build time. A value
  that must change per deploy belongs in a hub config row, not in `.env`.

## Path aliases

The conventions every app follows (and the module would have enforced):

| Alias | Resolves to |
|---|---|
| `~/`, `@/` | `app/` (`srcDir`) |
| `~~/`, `@@/` | project root — never `~~/app/...` |
| `#shared/` | `shared/`, for code both sides use |
| `#server/` | `server/`, inside `server/` only |

Cross-boundary imports are bugs even when they compile: `app/` must never import
`server/`, and `server/` must never import `app/`. A shared type belongs in
`shared/types/`.

## Verification

There is no integration test harness for the wiring. The checks that exist:

```bash
pnpm typecheck     # catches a wrong import path or a drifted public type
pnpm dev           # the only way to see that the sidebar actually renders
pnpm build         # catches a package that needs a server-only API in the client bundle
```

Do not add a package to `dependencies` and assume it works in both runtimes; run
`pnpm build` and open a page that uses it.

## Runnable example

[`examples/nuxt4-app`](../examples/nuxt4-app) is a minimal Nuxt 4 app that calls
`tm-ai-client` from a server route and runs one test. It installs from the npm
registry (`^0.4.2`) rather than a pinned commit, so it is **not** kept in lockstep
with the packages in this repository — read it as a shape, not as a version
reference. CI builds it, which is what catches a published tarball that resolves
but does not run.
