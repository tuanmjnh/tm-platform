# Package Boundary Map & Security/Runtime Audit

- **Historical baseline audit date**: 2026-12-01 (`main` @ `d32c83b`)
- **Reconciled**: 2026-12-08 (added `@tuanmjnh/tm-data-contracts@0.1.0`, `@tuanmjnh/tm-admin-contracts@0.2.0`, `@tuanmjnh/tm-core@0.6.0`, tracked `pnpm-lock.yaml`, verified `check-boundaries.mjs` + `pack-verify.mjs` CI gates)

---

## 1. Current Dependency Graph

```text
tm-types            ──▶ (zero runtime deps)
tm-utils            ──▶ (zero runtime deps)
tm-validators       ──▶ zod (^4.6.7)
tm-data-contracts   ──▶ zod (^4.6.7; persisted collection schemas + 0-dep ./registry + 0-runtime ./types)
tm-admin-contracts  ──▶ zod (^4.6.7; zero mongoose/mongodb; ./types has 0 runtime JS)
tm-core             ──▶ (zero runtime deps)
tm-mongo            ──▶ (zero runtime deps; mongoose injected; scrubs URI credentials in logs)
tm-cut-core         ──▶ (zero runtime deps)
tm-ai-client        ──▶ (zero runtime deps; fetch + WebCrypto)
tm-chrome-ai        ──▶ (Chrome Built-in AI globals; SSR-safe)
tm-auth             ──▶ (zero runtime deps; optional ./hub at runtime)
tm-storage          ──▶ (zero runtime deps; optional ./hub at runtime)
tm-nuxt             ──▶ @tuanmjnh/tm-auth, @tuanmjnh/tm-core (peers)
tm-hub-client       ──▶ (zero runtime deps; fetch)
tm-ui               ──▶ @tuanmjnh/tm-core (peer ^0.2.0 || ^0.3.0 || ^0.4.0 || ^0.5.0), vue, @nuxt/ui, @vueuse/core, @he-tree/vue, sortablejs
```

No circular dependencies exist today. `tm-hub-client` is not imported by any of the 13 standalone packages checked by `scripts/check-boundaries.mjs`.

---

## 2. Duplicated Code & Manifest Overlaps

1. **RBAC Legacy Aliases & Evaluator (`tm-core` vs `tm-hub-client`)**:
   - `packages/tm-core/src/rbac/index.ts` exports `LEGACY_PERMISSION_ALIASES` and `grantsCapability`.
   - `packages/tm-hub-client/src/client.ts` (lines 150–172) maintains a private copy of `LEGACY_PERMISSION_ALIASES` and `grantsCapability` ("Mirror of tm-hub `shared/rbac.ts` — keep in sync").
   - **Action (Phase 2)**: Reconcile semantics with regression tests; either share via `tm-core` or add a CI parity test so they cannot drift.
2. **Peer Dependency Mismatch (`tm-ui` -> `tm-core`)**:
   - `packages/tm-ui/package.json` declares `"@tuanmjnh/tm-core": "^0.2.0"` in `peerDependencies`, while `tm-core` is at `0.4.0`.
   - **Action (Phase 1)**: Update `tm-ui` peer range to `"^0.4.0"` (or `"^0.2.0 || ^0.3.0 || ^0.4.0"` if backward-compatible).

---

## 3. Security & Runtime Boundary Findings

1. **`tm-ai-client` Single Entrypoint Exports Server/Storage Modules**:
   - `packages/tm-ai-client/src/index.ts` re-exports `config/stores/mongo`, `config/stores/supabase`, `config/stores/localStorage`, and `config/secretBox` from the root `.` entrypoint.
   - Risk: Consumers importing `AI_PROVIDERS` or `AIClient` types in browser bundles may pull in store adapters or `secretBox` (AES-GCM with client-side key) if tree-shaking is incomplete.
   - **Action (Phase 1 & 4)**: Introduce explicit subpath exports (`./server`, `./browser`, `./catalog`, `./stores/*`) while keeping root exports backward-compatible during deprecation window, and explicitly document that `localStorage` + `secretBox` is not a server secret vault.
2. **`tm-hub-client` Isolation**:
   - Verified: `tm-hub-client` is completely absent from `tm-core`, `tm-ai-client`, `tm-ui`, `tm-types`, `tm-utils`, `tm-validators`, `tm-mongo`. Standalone mode can operate with zero Hub imports.
3. **CI Gates Missing**:
   - `.github/workflows/ci.yml` does not run ESLint, dependency-cycle checks, docs link validation, or secret scanning.
   - **Action (Phase 1 & 8)**: Add lint, boundary/cycle check, and secret scan steps to CI.
