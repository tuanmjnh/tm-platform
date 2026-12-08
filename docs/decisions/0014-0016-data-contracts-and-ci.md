# Data Contracts, Persistence Boundaries & CI Reproducibility Decisions (ADR-0014 to ADR-0016)

> **Date**: 2026-12-08  
> **Baseline SHAs verified**:
> - `tm-platform`: `c7589fa3b315c16e284cc57e1fb24cce0fdeaf7b`
> - `tm-admin`: `a53960ecfd9c2df56bcec2b8c25311bfbc2e0f22`
> - `tm-site`: `8e08be0e719136970fef1e3146831857db10e78e`
> **Precedes/Preserves**: ADR-0011..0013 (Zod v4 single-source-of-truth contracts, zero shared React/Tailwind UI in `tm-platform`, non-UI pure helpers in `tm-core`).

---

## ADR-0014: Persisted MongoDB Collection Contracts Package (`@tuanmjnh/tm-data-contracts`)

- **Date**: 2026-12-08
- **Status**: Accepted (technical structure; unresolved `D3`/`D5`/`R-06` owner decisions documented explicitly)
- **Context**: Both `tm-admin` (Mongoose models) and `tm-site` (`server/db/mongo.ts` + `server/db/tm-admin-repository.ts` using native MongoDB `Db` over `@tuanmjnh/tm-mongo`) now read and write shared MongoDB collections (`products`, `categories`, `companies`, `languages`, `posts`, `static_pages`, `content_redirects`, `inquiries`, `orders`, `menus`/`site_menus`, `system_configs`/`settings`). Currently `tm-site` maintains 2,000+ lines of ad-hoc legacy/canonical field mapping locally because `@tuanmjnh/tm-admin-contracts` covers HTTP wire DTOs (`/public/v1`, `/service/v1`), not persisted MongoDB documents.
- **Alternatives**:
  - **Option A — Add MongoDB document schemas inside `@tuanmjnh/tm-admin-contracts`:** Risks conflating HTTP public DTOs (strictly stripped of `costPrice`, `internalNote`, `slugIndex`, `hits`, `passwordHash`) with persisted DB shapes and couples pure HTTP/Next client consumers to internal collection structures.
  - **Option B — Dedicated `@tuanmjnh/tm-data-contracts` package:** Separate the three layers cleanly:
    1. **Persisted document contracts (`@tuanmjnh/tm-data-contracts`)**: Canonical MongoDB document Zod v4 schemas, inferred TS types, `ObjectId`/date boundary helpers, collection metadata registry (`COLLECTION_REGISTRY` with canonical names, legacy aliases, readers/writers, sensitivity, soft-delete, and indexes).
    2. **Domain contracts (`@tuanmjnh/tm-core` + `@tuanmjnh/tm-data-contracts/registry`)**: Pure normalization, fallback, line/cart primitives, and documented domain invariants.
    3. **HTTP API DTO contracts (`@tuanmjnh/tm-admin-contracts`)**: Public & authenticated service HTTP schemas with strict privacy projection.
- **Decision**: Adopt **Option B (`@tuanmjnh/tm-data-contracts`)** with domain subpaths: `.`, `./common`, `./registry`, `./config`, `./navigation`, `./catalog`, `./content`, `./commerce`, and pure type-only `./types`.
- **Consequences**:
  - Zero Mongoose runtime models or MongoDB drivers are exported from `@tuanmjnh/tm-data-contracts` (zero circular dependencies; depends only on `zod@^4.6.7`).
  - Persisted document shapes never replace or relax `@tuanmjnh/tm-admin-contracts` public privacy filters.
  - Documented mismatches between `tm-admin` and `tm-site` (`orders`, `system_configs` vs `settings`, `menus`/`menu_items` vs `site_menus`) are explicitly cataloged rather than silently hidden.
- **Evidence**:
  - `tm-admin/server/models/{Company,SystemConfig,Language,Category,MenuItem,Product,Post,StaticPage,ContentRedirect,Inquiry,Order,Promotion}.ts`
  - `tm-site/server/db/tm-admin-repository.ts`
- **Owner approval / UNKNOWNs flagged**:
  - **D5 (`orders` write convergence):** `tm-admin` writes `{ channel, discount, paidAmount, items[].productName, items[].lineTotal }`, whereas `tm-site` (`createPublicOrderInMongo`) writes `{ discountAmount, shippingFee, promoCode, paymentMethod, shippingAddress, grandTotal, source: 'tm-site', items[].name }` and hardcodes `TMSITE10`/`TMSTUDIO10` and `3_000_000`/`45_000` thresholds instead of reading `promotions`. Both schemas are modeled faithfully; unifying writes awaits owner sign-off on `D5`.
  - **R-06 (`Money` representation):** Raw numeric VND units remain unchanged pending owner standardization.
  - **Config & Navigation dual formats:** Canonical `system_configs` (`tm-admin`) vs key-value `settings` (`tm-site` legacy), and `menus` + `menu_items` (`tm-admin`) vs `site_menus` (`tm-site` preferred) are both represented with explicit compatibility notes until owner schedules migration.

---

## ADR-0015: Local Model Compatibility & `@tuanmjnh/tm-mongo` Isolation

- **Date**: 2026-12-08
- **Status**: Accepted
- **Context**: `tm-admin` (Next.js) and `tm-site` (Next.js) run in independent runtimes/deployments and both consume `@tuanmjnh/tm-mongo@0.1.1` with app-injected `mongoose.createConnection`. Each app owns its own Mongoose model registration or native `Db` repository logic, hot-reload guards, and explicit collection names.
- **Decision**:
  1. Never bundle `mongoose` or a global multi-app DB singleton inside `@tuanmjnh/tm-platform`. `@tuanmjnh/tm-mongo` remains runtime-injected (`createConnection`), zero-dependency, serverless-pooled (`globalThis`), cooldown-protected, and testable with fakes.
  2. Strengthen `@tuanmjnh/tm-mongo` log safety so driver error messages are scrubbed of `mongodb://user:pass@` / `mongodb+srv://user:pass@` credentials by default before invoking `log()` or `console.warn`, while keeping its public API (`createMongoConnectionManager`, `get`, `close`) backward-compatible.
  3. Consumers validate DB documents/projections against `@tuanmjnh/tm-data-contracts` Zod schemas in unit/integration tests and declare explicit MongoDB collection names (never relying on Mongoose auto-pluralization).
- **Evidence**:
  - `tm-platform/packages/tm-mongo/src/connection.ts`
  - `tm-admin/server/db/mongodb.ts`
  - `tm-site/server/db/mongo.ts` (`sanitizeMongoLogMessage` wrapper had to compensate downstream)

---

## ADR-0016: CI Reproducibility, Lockfile Tracking & Package Manager Pinning

- **Date**: 2026-12-08
- **Status**: Accepted
- **Context**: `.github/workflows/ci.yml` sets `cache: pnpm` and runs `pnpm install --frozen-lockfile`, while root `.gitignore` line 8 ignored `pnpm-lock.yaml`, causing CI to fail before tests. Root `package.json` also lacked `"packageManager"` pinning and a root `lint` script.
- **Decision**:
  1. Remove `pnpm-lock.yaml` from `.gitignore` and commit the synchronized `pnpm-lock.yaml` for reproducible `--frozen-lockfile` CI installs.
  2. Pin `"packageManager": "pnpm@12.25.1"` in root `package.json` (matching the workspace CLI and CI `pnpm/action-setup@v4` `version: 12`).
  3. Add a root `"lint"` script verifying boundaries, secret scanning, and package lint hooks where present, and wire `pnpm lint` into `.github/workflows/ci.yml`.
- **Evidence**:
  - `tm-platform/.gitignore:8` (`pnpm-lock.yaml`)
  - `tm-platform/.github/workflows/ci.yml:14-40`
  - `tm-platform/package.json`
