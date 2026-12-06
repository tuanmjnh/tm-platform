# Admin–Site Shared Contracts & Utility Decisions (ADR-0011 to ADR-0013)

> Context baseline: `tm-admin` `33071c406b1f1c672da8e96b20c3b568cd1aa7fb` (`2026-12-06`) and `tm-platform` `75659861ff1033d0e4df70790766be595c67af37` (`2026-12-06`).  
> Scope: Non-UI shared libraries only. UI, Tailwind, theme tokens, and React components remain app-owned inside `tm-admin` and `tm-site`.  
> Unresolved owner gates respected: `D3` (TM-Site customer auth), `D4` (module registry tenancy), `D5` (commerce authority), `R-06` (mixed money representations), and `S-08` (4-digit phone order lookup enumeration).

---

## ADR-0011: Location of TM-Admin Public API Contracts

- **Date**: 2026-12-06
- **Status**: Accepted (technical structure; pending owner approval on unresolved `D3`/`D4`/`D5`/`R-06`/`S-08` business scopes)
- **Context**: `tm-admin` exposes versioned `/api/v1/public/*` endpoints (`bootstrap`, `branding`, `products`, `pages`, `posts`, `redirects`, `inquiries`, `push-config`, plus gated `orders/lookup` and `supplier/orders`) for the standalone Next.js storefront `tm-site`. Existing `@tuanmjnh/tm-types` (`0.2.0`) and `@tuanmjnh/tm-validators` (`0.3.0`) serve general multi-app primitives (`ApiResponse`, AI providers, Hub docs) across `tm-hub`, `tm-tools`, `tm-studio`, and `tm-trading`.
- **Alternatives**:
  - **Option A — Extend `tm-types` and `tm-validators`:** Add ecommerce/CMS DTO interfaces to `tm-types` and Zod schemas to `tm-validators`. Couples all existing platform apps to TM-Admin/TM-Site release cadences and forces maintaining each contract shape across two packages.
  - **Option B — Dedicated `@tuanmjnh/tm-admin-contracts` package:** Isolate TM-Admin ↔ TM-Site wire contracts and safe DTO normalizers into a cohesive, version-namespaced package (`./public/v1`, `./public`, `./common`, `./types`) with explicit public-field whitelisting and zero Mongoose/MongoDB dependencies.
- **Decision**: Adopt **Option B (`@tuanmjnh/tm-admin-contracts`)**. Keep `tm-types` and `tm-validators` focused on cross-ecosystem primitives; place Admin/Site wire contracts under `packages/tm-admin-contracts` with strict subpaths (`./public/v1`, `./public`, `./common`, `./types`).
- **Consequences**:
  - Producer (`tm-admin`) and consumer (`tm-site`) depend on one package for public API schemas so field updates happen in one place.
  - Unrelated consumers (`tm-studio`, `tm-trading`, `tm-tools`) never pull ecommerce/CMS schemas.
  - Contracts contain wire schemas and pure field-whitelisting mappers only — never Mongoose models, Mongo indexes, connection code, or internal fields (`costPrice`, `lowStockThreshold`, `slugIndex`, `internalNote`, private keys).
  - Blocked domains (`D3` customer auth, `D5` checkout/orders, `orders/lookup` & `supplier/orders` under `S-08`/`R-06`) remain excluded from settled v1 exports until owner approval.
- **Compatibility risk**: Low additive risk; existing packages remain untouched. Consumers switching from ad-hoc local interfaces in `tm-admin` migrate incrementally.
- **Evidence**:
  - `tm-admin/app/api/v1/public/{bootstrap,branding,products,pages,posts,redirects,inquiries,push-config}/route.ts`
  - `tm-admin/lib/brandKit.ts`, `tm-admin/server/validation/schemas.ts`, `tm-admin/docs/audit/API_INVENTORY.md`
  - `tm-platform/packages/tm-types/src/api.ts`, `tm-platform/packages/tm-validators/src/api.ts`
- **Owner approval needed**: None for package structure; owner sign-off required before unlocking `D3`, `D4`, `D5`, `S-08`, or unified `R-06` `MoneyDto` semantics.

---

## ADR-0012: TypeScript / Zod Single-Source-of-Truth Strategy and Version Compatibility

- **Date**: 2026-12-06
- **Status**: Accepted
- **Context**: Duplicating TypeScript DTO types and Zod validation schemas across `tm-types`, `tm-validators`, `tm-admin`, and `tm-site` leads to silent field drift and missed privacy redactions. Meanwhile, browser client components importing TypeScript types must not unnecessarily pull runtime Zod code into client bundles.
- **Alternatives**:
  - **Option A — Parallel TypeScript interfaces + separate Zod schemas:** Matches legacy `tm-types`/`tm-validators` split but duplicates every public DTO definition and risks drift.
  - **Option B — Canonical Zod schema + `z.infer` + pure `./types` subpath:** Every DTO schema is authored once in Zod v4 (`^4.6.7`) inside `@tuanmjnh/tm-admin-contracts`, its TypeScript DTO type is derived directly via `export type Foo = z.infer<typeof FooSchema>`, and `@tuanmjnh/tm-admin-contracts/types` re-exports `export type *` only for zero-runtime client imports.
- **Decision**: Adopt **Option B**.
  1. One canonical Zod v4 schema per wire DTO (`zod: "^4.6.7"`), paired with `z.infer<typeof ...>` in the same module.
  2. API wire contract versioning lives in the subpath namespace (`/public/v1`), independent from npm SemVer (`0.x` additive releases). Breaking v1 removals or narrowing require a `/public/v2` namespace rather than silent mutation.
  3. Additive optional response fields remain v1-compatible. Response schemas validate/parse unknown untrusted wire JSON on `tm-site` and validate serialized producer payloads in `tm-admin` tests/routes.
  4. Provide `./types` type-only export surface (empty runtime JS bundle) alongside `./public/v1` runtime schemas.
- **Consequences**:
  - Editing a contract field in one file updates validation and TypeScript types across both `tm-admin` and `tm-site` simultaneously.
  - Type parity is structural by construction (`z.infer`) and enforced by runtime + `tsc` tests.
  - Client components importing `import type { ... } from '@tuanmjnh/tm-admin-contracts/types'` emit zero Zod runtime bytes.
- **Compatibility risk**: Requires Zod v4 (`^4.6.7`), which both `tm-validators` (`0.3.0`) and `tm-admin` (`^4.6.7`) already standardize on.
- **Evidence**:
  - `tm-platform/packages/tm-validators/package.json` (`"zod": "^4.6.7"`)
  - `tm-admin/package.json` (`"zod": "^4.6.7"`)
- **Owner approval needed**: None (aligns with existing Zod v4 baseline).

---

## ADR-0013: Shared Non-UI Utility Boundaries (`tm-core` vs `tm-utils` vs `tm-admin-contracts`)

- **Date**: 2026-12-06
- **Status**: Accepted
- **Context**: Both `tm-admin` and `tm-site` duplicate pure non-UI helper logic (locale fallback resolution `resolveLocalized`, localized record normalization, SEO title template formatting `%s | Site`, bounded pagination clamping, public URL sanitization, currency display formatting) while owning their React/Tailwind/shadcn UI independently (`TM-PLATFORM-SHARED-LIBRARIES-ADMIN-SITE.md` Section 6).
- **Alternatives**:
  - **Option A — Put all utilities inside `tm-admin-contracts`:** Mixes generic pure helpers with Admin v1 wire schemas and forces non-Admin apps to install contract schemas just for formatting/locale utilities.
  - **Option B — Place generic pure helpers in `@tuanmjnh/tm-core` and wire-contract/sanitizer primitives in `@tuanmjnh/tm-admin-contracts`:** Keep `tm-core` zero-dependency and domain-agnostic (`localization`, `seo`, `currency`, `pagination`, `href`), keep `tm-utils` limited to its existing minimal pure exports (`aiError`, `deviceCredentialScope`), and keep `@tuanmjnh/tm-ui` Vue-only (never imported by React/Next).
- **Decision**: Adopt **Option B**.
  1. `@tuanmjnh/tm-core` adds zero-dependency, SSR/browser/Node-safe helpers for:
     - Localization resolution (`resolveLocalized`, `normalizeLocalizedRecord`) matching `tm-admin`'s deterministic chain (`locale -> defaultLocale -> first non-empty -> fallback`) and blocking prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
     - SEO title templating (`formatSeoTitle`, `clampPagination`).
     - Explicit currency formatting (`formatCurrencyValue`, `CurrencyFormatOptions`) taking `decimalPlaces`, `currencySymbol`/`currencyCode`, `position`, and `space` explicitly with **zero automatic unit conversion** (respecting `tm-admin` `R-06` until persisted minor-unit semantics are standardized).
     - Public link sanitization (`sanitizePublicHref`) rejecting `javascript:`, `data:`, `vbscript:`, and protocol-relative `//` URLs.
  2. `@tuanmjnh/tm-admin-contracts` remains strictly decoupled from `@tuanmjnh/tm-core` at runtime (depending only on `zod`) and exports `/v1` DTO schemas plus pure public projection helpers (`toPublicProductCard`, `toPublicProductDetail`, etc.).
  3. UI components and design tokens (`tm-design-tokens`, `tm-ui-react`) are explicitly **out of scope**; `tm-admin` and `tm-site` own their React UIs separately, while `@tuanmjnh/tm-ui` remains Vue 3 / Nuxt UI 4 only.
- **Consequences**:
  - Zero circular dependencies (`tm-core` stays 0-dep; `tm-admin-contracts` depends only on `zod`).
  - Shared behavioral fixes (e.g., XSS href sanitization or locale fallback edge cases) happen in one place (`tm-platform`) cleanly for both `tm-admin` and `tm-site`.
  - No mixed-money-unit conversion bugs are introduced silently (`R-06` safe).
- **Compatibility risk**: Low additive change to `tm-core`; existing `tm-core` exports (`formatDate`, `formatNumber`, `toSlug`, `cleanImageUrl`, RBAC, trees) remain backward-compatible.
- **Evidence**:
  - `tm-admin/lib/i18n/messages.ts` (`resolveLocalized`), `tm-admin/server/db/legacyCompat.ts` (`normalizeLocalizedRecord`), `tm-admin/app/api/v1/public/bootstrap/route.ts` (`sanitizePublicHref`, currency config), `tm-admin/docs/audit/DATABASE_AUDIT.md` (`R-06`).
  - `tm-platform/packages/tm-core/src/index.ts`, `tm-platform/packages/tm-core/src/format/date.ts`.
- **Owner approval needed**: Required later only if owner approves a unified cross-collection `MoneyDto` minor-unit standard (`R-06`).
