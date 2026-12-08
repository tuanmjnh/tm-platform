# Platform package boundaries

What each `@tuanmjnh` package owns, what it may import, and where the boundary is
enforced. (Originally audited at `tm-core@0.4.0`; reconciled `2026-12-08` to include `tm-auth`, `tm-storage`, `tm-nuxt`, `tm-data-contracts@0.1.0`, `tm-admin-contracts@0.2.0`, `tm-core@0.6.0`, and `tm-ui@0.4.0`.)

## Dependency graph

Edges are real imports, read from each package's `src/`. A package with no
outgoing edge has none (`—`), which is what makes it safe to load anywhere.

```
tm-types            —                     (contracts only)
tm-utils            —                     (pure functions)
tm-validators       zod                   (validation only)
tm-data-contracts   zod                   (persisted MongoDB collection contracts + ./registry; 0 mongoose)
tm-admin-contracts  zod                   (TM-Admin <-> TM-Site public/service v1 wire DTOs; 0 mongoose)
tm-core             —                     (zero runtime dependency)
tm-mongo            —                     (mongoose injected by the app)
tm-cut-core         —                     (zero runtime dependency)
tm-auth             —                     (standalone JWT/Supabase auth; optional ./hub)
tm-storage          —                     (memory/S3/local/Supabase/UploadThing; optional ./hub)
tm-ai-client        —                     (fetch only; optional ./hub)
tm-chrome-ai        —                     (Chrome Built-in AI globals only; SSR-safe)
tm-nuxt             tm-auth, tm-core      (optional Nuxt 4 guards)
tm-hub-client       —                     (fetch only)
tm-ui               tm-core, vue, @nuxt/ui, @vueuse/core,
                    @he-tree/vue, sortablejs
```

Nothing imports `tm-ui` except an app. `tm-core` is the only package `tm-ui`
depends on, and `tm-core` depends on nothing — so the layering is one edge deep
and cannot form a cycle.

## Responsibilities

| Package | Owns | Deliberately does not |
|---|---|---|
| `tm-types` | Shared TypeScript contracts and DTO shapes | Validation, runtime code |
| `tm-utils` | Pure helpers with no browser, Node or Electron import | Anything that needs a platform API |
| `tm-validators` | Zod schemas, parsing, inferred types | Domain rules that need a database |
| `tm-data-contracts` | Canonical persisted MongoDB document Zod schemas, collection metadata registry, pure `./types` | Mongoose models, DB connections, public HTTP client DTOs |
| `tm-admin-contracts` | TM-Admin ↔ TM-Site versioned v1 Zod contracts, inferred DTOs, privacy checks, typed public/service clients | Mongoose models, DB connections, app UI |
| `tm-core` | Format/slug/text/IO/codec/image/random helpers, route-tree and menu-tree builders, the RBAC **evaluator** | Capability catalogs (app data), a DB layer, Nuxt or Vue |
| `tm-ai-client` | Chat, streaming, OpenAI-compatible and Anthropic adapters, `chrome_local` runner hook, error normalization, model discovery, app-local AI config drivers | Provider credentials, a relay server, hub policy |
| `tm-chrome-ai` | Chrome Built-in AI (`LanguageModel` + `Translator`) status check, model downloader, `vi <-> en` translation pipeline, session pooling, MV3 Extension helpers | UI components, server secrets, HTTP API calls |
| `tm-hub-client` | Control-plane SDK: IAM, routes, configs, media, storage, notifications, audit, AI relay | The hub's authorization decisions |
| `tm-cut-core` | Pure TMCut editing engine | Any host API (`vue`, `node:*`, DOM) |
| `tm-mongo` | Fail-fast connection pooling, mongoose injected | Owning a driver or a schema |
| `tm-ui` | Nuxt UI components, AI connection editor, list/grid primitives, `useMenuTree` | Data fetching, permission **policy** |

## The boundary that keeps moving: capability catalogs

A capability list is **app data**, not platform code. The hub grants 53 codes,
the satellites 43, and the 10-code difference is real: `tenants.*`,
`content.read`/`content.write`, `ai.providers.*`, `ai.connections.write` and
`ai.discover` exist only where the feature exists. Publishing one list would
either invent permissions for features an app does not have, or drop the ones it
does.

So the split is:

- **Catalog** — stays in each app's `shared/rbac.ts`. A satellite's file is
  shorter than the hub's on purpose.
- **Evaluation** — in `tm-core`: `grantsCapability`, `LEGACY_PERMISSION_ALIASES`,
  `isRootClaims`, `hasCapability`, `hasAnyCapability`, `hasAllCapabilities`,
  `canAccessApp`, `computeAccessibleRouteIds`, `flattenPermissions`,
  `groupFlatPermissions`, `isFullAccessRole`, `hasAllRoutes`.

Before this split the evaluator existed in four copies and they disagreed: the
hub's alias table had 12 entries, `tm-trading`'s server copy had 3, and three
satellites skipped the wildcard and alias paths entirely. The same role could
reach a page on one app and be refused on another.

Apps keep their `shared/rbac.ts` path and re-export the evaluator from
`tm-core`, so the roughly 60 import sites (`#shared/rbac`) did not change.

## `tm-ui` and the permission-free rule

`tm-ui` filters menus but never decides policy: `useMenuTree` takes a
`hasPermission` callback and hands it to `filterMenuTree`. Resolving a capability
— wildcard, legacy alias, root — belongs to the app that owns the grant table.
This is why `tm-ui` needs only `filterMenuTree` from `tm-core` and no catalog.

## Where the boundary is checked

| Check | Where | Fails when |
|---|---|---|
| Build of every package | `.github/workflows/ci.yml` → `pnpm build` | A package imports something it cannot resolve |
| Typecheck of every package | `.github/workflows/ci.yml` → `pnpm typecheck` | A public type drifts from its implementation |
| Unit tests | `.github/workflows/ci.yml` → `pnpm test` | Behaviour regresses |
| Tarball contents | `.github/workflows/ci.yml` → `pnpm pack:verify` | A packed tarball lacks its `main`/`module`/`types` or an export subpath |
| Packed entry imports | `.github/workflows/ci.yml` → `pnpm pack:verify` | The built output cannot be imported after extraction |
| App-alias import in a package | `.github/workflows/ci.yml` → `pnpm pack:verify` | A package's `src/` imports `#shared`, `~/`, `@/` or `~~/` |
| Example app build | `.github/workflows/ci.yml` → `pnpm --dir examples/nuxt4-app run build` | The one registry consumer stops building |
| Engine host-API ban | `.github/workflows/ci.yml` → `pnpm --dir packages/tm-cut-core run check` | `tm-cut-core` imports `vue`, `nuxt`, `electron`, a Node builtin or a browser global |

`pnpm pack:verify` packs each package from `dist/`, extracts the tarball under
`packages/<pkg>/.pack-smoke/` (so node finds the peers without installing),
imports the packed entry point and asserts the declared exports are present. It
also fails on a package whose `src/` names an app alias.

## Known gaps

- `@tuanmjnh/tm-ui@0.4.0` peer dependency on `@tuanmjnh/tm-core` now spans `^0.2.0 || ^0.3.0 || ^0.4.0 || ^0.5.0` (resolving the earlier `^0.2.0` drift).
- `@tuanmjnh/tm-admin-contracts@0.1.0` is workspace & GitHub-pinned ready, not yet published to npm; `orders/lookup`, `supplier/orders`, `D3` customer auth, `D4` module tenancy, and `D5` checkout remain deferred/blocked until owner sign-off.
- `@tuanmjnh/tm-hub-client@1.2.3`'s published README still describes the app-owned menu with the alias wording reversed. Correcting it needs a republish.
