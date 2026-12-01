# Standalone Provider Foundation — Baseline Audit (Phase 0)

- **Audit date**: 2026-12-01
- **Repository**: `tm-platform` (`d:\Applications\tm-platform`)
- **Branch / Commit**: `main` @ `d32c83b` (`docs: record the tm-hub credential fix and settle D8`)
- **Reference repository (read-only)**: `tm-hub` (`d:\Applications\tm-hub`)
- **Package manager**: `pnpm` (workspace `packages/*`, `examples/*`)

---

## 1. Baseline Verification Results

Executed on 2026-12-01 against commit `d32c83b`:

| Command | Result | Scope / Notes |
|---|---|---|
| `pnpm typecheck` | PASS | All 9 packages (`tsc --noEmit`) |
| `pnpm test` | PASS | `tm-types` (1), `tm-utils` (2), `tm-validators` (2), `tm-core` (12), `tm-ai-client` (16), `tm-hub-client` (32), `tm-mongo` (12), `tm-ui` (9), `tm-cut-core` (935), `examples/nuxt4-app` (1) |
| `.github/workflows/ci.yml` | INSPECTED | Runs `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm build`, `pnpm test`, `pnpm pack:verify`, `tm-cut-core check`, `examples/nuxt4-app run build`. **Missing**: `lint` gate and secret-scanning gate. |

---

## 2. Current Package Inventory & Capability Matrix

| Package | Version | Runtime / Deps | Current Responsibilities | Reuse / Evolution Plan |
|---|---|---|---|---|
| `@tuanmjnh/tm-types` | `0.1.1` | Zero runtime deps | Shared DTOs (`api.ts`, `docs.ts`, `ai.ts`) | Extend with provider descriptor, auth, storage, and AI management DTOs. |
| `@tuanmjnh/tm-validators` | `0.2.1` | `zod ^4.6.7` | Zod schemas for API & AI (`api.ts`, `ai.ts`) | Add schemas for provider registry configs, storage inputs, auth config, AI management queries. |
| `@tuanmjnh/tm-utils` | `0.1.1` | Zero runtime deps | `aiError.ts`, `deviceCredentialScope.ts` | Keep pure; avoid duplicating `tm-core` or `tm-ai-client` error normalization. |
| `@tuanmjnh/tm-core` | `0.4.0` | Zero runtime deps | RBAC evaluator (`rbac/index.ts`), menu/route tree (`tree/menu.ts`), async pools, codecs, formatters, `aiProviderTransfer.ts` | Preserve RBAC & menu helpers; add `tm-core/rbac` or authz context helpers; add shared provider registry/config/secret-boundary primitives (or dedicated `tm-provider` / `tm-core/providers` subpath). |
| `@tuanmjnh/tm-ai-client` | `0.4.2` | `fetch` + WebCrypto | `AIClient` (chat/stream/listModels), `openai` & `anthropic` adapters, 18+ provider presets (`config/providers.ts`), `config/connections.ts`, `config/secretBox.ts`, `config/stores/{localStorage,mongo,supabase}.ts` | **Evolve in place**: separate browser-safe catalog/types from server-only stores/crypto; add `AIProviderManagementService` ports, cursor pagination, paginated discovery, `AIUsageProvider`, and remote endpoint SSRF/health checks. |
| `@tuanmjnh/tm-hub-client` | `1.2.3` | `fetch` | Unified Hub SDK: `auth`, `apps`, `tenants`, `configs`, `media`, `notifications`, `users`, `roles`, `routes`, `logs`, `ai`, `connections`, `storage`, `imports`, `export`, `mail`, `capabilities` | Keep optional; do not make it a transitive dependency of standalone packages. Reconcile duplicated `LEGACY_PERMISSION_ALIASES` with `tm-core`. |
| `@tuanmjnh/tm-mongo` | `0.1.1` | Zero deps (injects `mongoose`) | Fail-fast MongoDB connection pooling (`createMongoConnectionManager`) | Preserve as-is; reuse in standalone Mongo stores. |
| `@tuanmjnh/tm-ui` | `0.3.0` | Peers: `vue ^3.5.0`, `@nuxt/ui ^4.0.0`, `@vueuse/core`, `@he-tree/vue`, `sortablejs`, `@tuanmjnh/tm-core ^0.2.0` | Base UI primitives, `GridList`, `useMenuTree`, `ai/{AIConnectionsEditor,ModelSelect,StatusBadge,ListFooter}` | Fix `@tuanmjnh/tm-core` peer range (`^0.2.0` -> `^0.4.0`); add transport-agnostic AI provider management components (§26.11). |
| `@tuanmjnh/tm-cut-core` | `0.1.3` | Zero deps | Pure TMCut video editing engine | Out of general foundation scope; keep isolated and passing `check-boundaries.mjs`. |

### Candidate Packages Not Yet Present
The following packages discussed in the specification do **not** exist yet in `packages/`:
- `tm-auth` (standalone auth contracts & adapters)
- `tm-storage` (+ protocol adapters `tm-storage-s3`, `tm-storage-supabase`, `tm-storage-local`, etc.)
- `tm-nuxt` (optional Nuxt 4 module/composables/SSR helpers)
- `tm-db` (minimal DB contracts only if justified)

---

## 3. Reused Existing Functionality (Evidence)

1. **RBAC Evaluator** (`packages/tm-core/src/rbac/index.ts`): `grantsCapability`, `LEGACY_PERMISSION_ALIASES`, `isRootClaims`, `hasCapability`, `hasAnyCapability`, `hasAllCapabilities`, `canAccessApp`, `computeAccessibleRouteIds`, `flattenPermissions`, `groupFlatPermissions`, `isFullAccessRole`, `hasAllRoutes` — covered by 20 assertions in `tests/rbac.test.mjs` and 24 in `tests/authorization.test.mjs`.
2. **Menu Tree Filtering** (`packages/tm-core/src/tree/menu.ts` & `packages/tm-ui/src/useMenuTree.ts`): non-mutating permission-filtered menu tree with `buildRouteTree` and `filterMenuTree`.
3. **AI Client & Catalog** (`packages/tm-ai-client/src/`): `AIClient` (chat, SSE stream, AbortSignal, timeout), `openAICompatibleAdapter`, `anthropicAdapter`, `AI_PROVIDERS` catalog, `parseAppConnections`, `sealSecret`/`openSecret`, and `mongo`/`supabase`/`localStorage` config stores.
4. **AI UI Primitives** (`packages/tm-ui/src/ai/`): `ModelSelect.vue` (searchable dropdown with `INITIAL_LIMIT`/`PAGE_SIZE` incremental rendering), `AIConnectionsEditor.vue`, `StatusBadge.vue`, `ListFooter.vue`.
5. **Mongo Pooling** (`packages/tm-mongo/src/connection.ts`): injected-factory connection manager with cooldown and generation guard.

---

## 4. Proposed Package & API Plan (Phases 1–8) & Compatibility Risks

| Phase | Target Packages | Key Deliverables | Compatibility Risks & Mitigations |
|---|---|---|---|
| **Phase 1** | `tm-core`, `tm-types`, `tm-validators`, `tm-ui`, CI | Provider registry/descriptor/lifecycle/secret-boundary contracts; fix `tm-ui` peer range for `tm-core`; add ESLint + secret scan to CI | `tm-ui` peer bump is semver-compatible; keep all existing `tm-core` exports intact. |
| **Phase 2** | `tm-auth` (new), `tm-core`, `tm-hub-client` | Standalone auth contracts + custom JWT/session & Supabase Auth adapters + optional Hub adapter; server authz helpers; reconcile `tm-hub-client` RBAC aliases | Keep `tm-hub-client` public API unchanged; mark deprecated aliases rather than removing. |
| **Phase 3** | `tm-storage` (new), `tm-storage-s3`, `tm-storage-local`, `tm-storage-supabase` | Storage contracts, capability model, SSRF/path-traversal guards, S3-compatible driver + presets, local & Supabase adapters, Hub adapter | New packages — zero breaking change to `tm-hub-client.storage` or `/media/*`. |
| **Phase 4** | `tm-ai-client`, `tm-types`, `tm-validators` | Evolve `tm-ai-client` with subpath exports (browser vs server), management service ports, paginated discovery, cursor-paginated models, `AIUsageProvider` | Preserve root `.` exports (`AIClient`, `AI_PROVIDERS`, etc.); deprecate browser-unsafe root store exports gradually. |
| **Phase 5** | `tm-ai-client`, docs, `examples/` | Remote endpoint config, SSRF validation, health states (`connected`/`degraded`/`offline`/`auth_failed`/`rate_limited`), Vercel + tunnel/VPS guide & sample | Additive endpoint options; existing `isLocalEndpoint` behavior preserved. |
| **Phase 6** | `tm-nuxt` (new), `tm-mongo` | Optional Nuxt 4 module, SSR-isolated auth/RBAC/menu composables, server guards, Node/Electron boundary guides | Optional package; existing manual imports continue to work. |
| **Phase 7** | `tm-ui` | `AIProviderConnectionsPage`, `AIProviderPicker`, `AIConnectionCard`, `AIConnectionActionsMenu`, `AIConnectionModelsModal` (true cursor pagination), `AIUsageQuotaModal` | Keep `ModelSelect.vue` and `AIConnectionsEditor.vue` props/events backward-compatible. |
| **Phase 8** | All packages, `docs/`, `examples/` | 16-section READMEs, `AGENTS.md` per package, standalone & Hub-managed Nuxt examples, `npm pack` consumer verification, release | Full CI release gate verification before publishing. |
