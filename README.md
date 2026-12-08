# tm-platform

Shared, versioned libraries for the TM ecosystem (`tm-hub`, `tm-tools`,
`tm-studio`, `tm-trading`, future apps).

Public packages under the `@tuanmjnh` scope, versioned and published independently.
Nothing in these packages contains secrets, internal endpoints, or app-specific
business logic.

## Package map

| Package | Responsibility | Runtime |
|---|---|---|
| `@tuanmjnh/tm-types` | Shared TypeScript contracts, DTOs, primitive types | Runtime-agnostic |
| `@tuanmjnh/tm-validators` | Zod v4 schemas, validation/parsing, type inference | Runtime-agnostic |
| `@tuanmjnh/tm-admin-contracts` | Versioned TM-Admin ↔ TM-Site HTTP v1 Zod contracts, DTOs, `./types` (0 runtime), typed fetch clients | Browser/SSR/Node |
| `@tuanmjnh/tm-data-contracts` | Canonical persisted MongoDB collection contracts, Zod schemas, `./registry`, pure `./types` | Browser/SSR/Node (0 Mongoose deps) |
| `@tuanmjnh/tm-utils` | Pure utility functions (no browser/Node/Electron imports) | Runtime-agnostic |
| `@tuanmjnh/tm-core` | Framework-free helpers: format/currency/localization/SEO/pagination, slug, text, IO/codec, image, route/menu trees, RBAC evaluator | Runtime-agnostic |
| `@tuanmjnh/tm-auth` | Standalone auth contracts, SSR session manager, HS256 JWT verifier, Supabase Auth, optional `./hub` | Browser/server/Electron |
| `@tuanmjnh/tm-storage` | Storage contracts, SSRF/path guards, memory, `./s3`, `./local`, `./supabase`, `./uploadthing`, optional `./hub` | Browser/Node/SSR |
| `@tuanmjnh/tm-ai-client` | Chat, streaming, adapters (OpenAI-compatible + Anthropic + `chrome_local` runner hook), error normalization, model discovery, app-local AI config drivers | Browser/server/Electron |
| `@tuanmjnh/tm-chrome-ai` | Chrome Built-in AI (`LanguageModel` / Gemini Nano + Small Expert Models) health check, downloader, `vi <-> en` pipeline, session pooling, fallback & MV3 Extension helpers | Browser (Chrome / Extension MV3), SSR-safe import |
| `@tuanmjnh/tm-hub-client` | Control Plane SDK (IAM, configs, media, storage, notifications, audit, AI relay) | Browser/server/Electron |
| `@tuanmjnh/tm-cut-core` | TMCut pure editing engine (zero dependencies) | Node / pure JS |
| `@tuanmjnh/tm-mongo` | Fail-fast MongoDB connection pooling, mongoose injected by the app | Node |
| `@tuanmjnh/tm-nuxt` | Optional Nuxt 4 `runtimeConfig` guard, route guard, SSR `./server` auth/RBAC guard | Nuxt 4 / Nitro |
| `@tuanmjnh/tm-ui` | Shared Vue 3 / Nuxt UI 4 components, AI connections editor, modals, list primitives, `useMenuTree` (**Vue/Nuxt only**) | Nuxt UI 4 (Vue 3) |

For the exact current manifest versions and status labels of all 15 packages, see [`docs/package-catalog.md`](./docs/package-catalog.md) (check npm publish state via `pnpm release:list`). UI components/tokens for React/Next (`tm-admin`, `tm-site`) are app-owned and deliberately not packaged here.

## Documentation

| Page | Covers |
|---|---|
| [`docs/architecture.md`](./docs/architecture.md) | layers, dependency rules, runtime boundaries |
| [`docs/configuration.md`](./docs/configuration.md) | config kinds, precedence, secrets |
| [`docs/authentication.md`](./docs/authentication.md) | hub-issued JWT, claims, session rotation |
| [`docs/rbac.md`](./docs/rbac.md) | permission model, evaluator, server authorization |
| [`docs/navigation.md`](./docs/navigation.md) | app-owned menus, `filterMenuTree`, `buildRouteTree` |
| [`docs/database/README.md`](./docs/database/README.md) | store choices, capability matrix |
| [`docs/database/supabase.md`](./docs/database/supabase.md) | hub Postgres setup and access rules |
| [`docs/database/mongoose.md`](./docs/database/mongoose.md) | `tm-mongo` pooling contract |
| [`docs/admin-ui.md`](./docs/admin-ui.md) | what `tm-ui` provides, what each app owns |
| [`docs/nuxt-integration.md`](./docs/nuxt-integration.md) | wiring an app by hand |
| [`docs/testing.md`](./docs/testing.md) | test layers and commands |
| [`docs/migration.md`](./docs/migration.md) | compatibility, semver, re-pin procedure |
| [`docs/audits/platform-package-boundaries.md`](./docs/audits/platform-package-boundaries.md) | package responsibilities and dependency graph |
| [`docs/installing-packages.md`](./docs/installing-packages.md) | registry vs pinned commit |
| [`docs/security-review.md`](./docs/security-review.md) | tarball secret inspection |

## Quick start

Library use, from any app:

```bash
pnpm add @tuanmjnh/tm-core @tuanmjnh/tm-types
```

```ts
import { filterMenuTree, grantsCapability } from '@tuanmjnh/tm-core'

const visible = filterMenuTree(nav, c => grantsCapability(permissions, c))
```

Working in this repository:

```bash
pnpm install
pnpm typecheck    # every package
pnpm build        # every package (tsup + dist/package.json)
pnpm test         # every package
pnpm pack:verify  # pack, extract and import every tarball (runs in CI)
```

One package at a time:

```bash
pnpm --filter @tuanmjnh/tm-core build
pnpm --filter @tuanmjnh/tm-core test
pnpm --filter @tuanmjnh/tm-core pack:dry
```

## How apps consume these packages

Two supported paths — see [`docs/installing-packages.md`](./docs/installing-packages.md)
for the full comparison and the update procedure.

| Path | Manifest | Refresh |
|---|---|---|
| npm registry | `"^0.4.2"` | `pnpm update` |
| GitHub, pinned commit (current) | `git+https://github.com/tuanmjnh/tm-platform.git#<sha>&path:/packages/<pkg>` | change the SHA |
| GitHub, branch | `...#main&path:/packages/<pkg>` | `pnpm update <pkg>` |

`dist/` is committed so a GitHub install needs no build step. Without it pnpm
runs the package's `publish` script during install, which tries to publish and
fails. `node scripts/bump.mjs` rebuilds `dist/` with the version bump;
`node scripts/pin-apps.mjs` writes the pinned specifiers for every app.

## Monorepo layout

```
packages/
  tm-types/
  tm-validators/
  tm-data-contracts/  -> @tuanmjnh/tm-data-contracts
  tm-admin-contracts/ -> @tuanmjnh/tm-admin-contracts
  tm-utils/
  tm-core/
  tm-auth/
  tm-storage/
  tm-ai-client/
  tm-chrome-ai/       -> @tuanmjnh/tm-chrome-ai
  tm-hub-client/      -> @tuanmjnh/tm-hub-client
  tm-cut-core/        -> @tuanmjnh/tm-cut-core
  tm-mongo/           -> @tuanmjnh/tm-mongo
  tm-nuxt/            -> @tuanmjnh/tm-nuxt
  tm-ui/              -> @tuanmjnh/tm-ui
examples/
  nuxt4-app/          # minimal Nuxt 4 consumer
  standalone-node/    # cross-package Node & contract e2e consumer
docs/                 # architecture, contracts, rbac, navigation, database, audits, ADRs
```

## Build pipeline

Each package follows the same pattern:

- `tsup` dual output: `dist/index.js` (ESM) + `dist/index.cjs` (CJS) + `dist/index.d.ts`
- `scripts/prepare-dist.mjs` writes a publish-ready `dist/package.json`
- `npm pack --dry-run` verifies the tarball

## Publishing

Every package is public under the `@tuanmjnh` scope. All of it goes
through one script: `scripts/release.mjs`.

```bash
pnpm release:login                    # npm login, no-op when already signed in
pnpm release:list                     # version / dist / registry state per package
pnpm release:build                    # build every package (sequential)
pnpm release:build tm-ai-client       # build one package
```

Publishing one package at a time:

```bash
pnpm release:publish:ai-client          # @tuanmjnh/tm-ai-client
pnpm release:publish:chrome-ai          # @tuanmjnh/tm-chrome-ai
pnpm release:publish:types              # @tuanmjnh/tm-types
pnpm release:publish:utils              # @tuanmjnh/tm-utils
pnpm release:publish:validators         # @tuanmjnh/tm-validators
pnpm release:publish:cut-core           # @tuanmjnh/tm-cut-core
pnpm release:publish:hub-client         # @tuanmjnh/tm-hub-client

pnpm release:publish:ai-client --dry-run   # preview only, nothing is published
pnpm release:publish:one                   # pick from a numbered list, then publish
```

Or pass the package name directly, and/or several at once:

```bash
pnpm release:publish tm-ai-client
pnpm release:publish @tuanmjnh/tm-cut-core @tuanmjnh/tm-utils
```

Or everything not already on the registry:

```bash
pnpm release:publish                  # publish every package whose version is new
pnpm release:publish --dry-run        # preview only
```

Behaviour worth knowing:

- publishing is the default: it needs `pnpm release:login` and a clean working tree
- packages publish from `dist/`, never from the package root
- a stale or missing `dist/` is rebuilt automatically before publishing
- `--verify` runs `typecheck` + `test` for the selected packages first
- `--build` forces a rebuild even when `dist/` looks current
- a version already on the registry is skipped, so re-running is safe
- a real publish refuses a dirty working tree unless `--force-tree` is passed

npm publishing and GitHub installs coexist: apps that pin a commit do not care
whether the version is on the registry, and an app can move back to a version
range at any time.

### GitHub releases

```bash
node scripts/bump.mjs              # version bump + dist rebuild for changed packages
node scripts/bump.mjs --force X Y  # bump named packages with no source change
node scripts/pin-apps.mjs          # print the pinned `pnpm add` line per app
```

The release order is bump → commit → **push** → pin. The push is not optional:
a pin names a commit, and a commit that only exists locally cannot be installed
by anyone else. `pin-apps.mjs` warns when the target is not on `origin/main`.


## Status

Measured against the tree, not against the plan.

- Phase 0 audit: [`docs/phase-0-audit.md`](./docs/phase-0-audit.md) (read-only historical baseline)
- Foundation: pnpm workspace, CI (`typecheck`, `build`, `test`, `check:boundaries`, `pack:verify`), dual ESM/CJS build pipeline, committed `dist/`
- Contracts & Primitives: `tm-types`, `tm-validators`, `tm-data-contracts`, `tm-admin-contracts`, `tm-utils`
- Core & Runtime: `tm-core`, `tm-auth`, `tm-storage`, `tm-nuxt`, `tm-mongo`
- AI & Verticals: `tm-ai-client`, `tm-chrome-ai`, `tm-hub-client`, `tm-cut-core`, `tm-ui` (Vue/Nuxt only)
- AI routing in `tm-tools`: `server/utils/aiGateway.ts` chooses hub vs explicit local connection; see `tm-tools/docs/ai-local-mode.md`

Planned / intentionally omitted: `tm-db-*` generic database adapters, shared React UI or design tokens (`tm-admin` and `tm-site` own their React/Tailwind UIs independently). See [`docs/architecture.md`](./docs/architecture.md#compatibility-and-gaps) and [`docs/decisions/0011-0013-admin-site-contracts.md`](./docs/decisions/0011-0013-admin-site-contracts.md).

### Known release notes

- `tm-admin-contracts@0.1.0` is verified in workspace and GitHub-pinned ready (`not yet published to npm`).
- `tm-ui@0.4.0` peer dependency on `@tuanmjnh/tm-core` now spans `^0.2.0 || ^0.3.0 || ^0.4.0 || ^0.5.0`.
- `examples/nuxt4-app` pins `tm-ai-client` at `^0.4.2` as a standalone shape reference.

CI enforces `pnpm pack:verify`, so a tarball that loses its entry point fails
before a publish rather than after one.
