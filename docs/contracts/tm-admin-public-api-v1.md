# TM-Admin Public API v1 Contract (`@tuanmjnh/tm-admin-contracts`)

> Status: **Implemented & tested** (`0.1.0`, workspace & GitHub-pinned ready — not yet published to npm).  
> Authoritative source verified against: `tm-admin` `33071c406b1f1c672da8e96b20c3b568cd1aa7fb` (`2026-12-06`).

This document maps the approved v1 wire contracts exported from `@tuanmjnh/tm-admin-contracts/public/v1` (and type-only `@tuanmjnh/tm-admin-contracts/types`) directly to their source handlers in `tm-admin`.

---

## 1. Settled v1 Public Endpoints

| Endpoint | Method | Zod Schemas | Source Evidence (`tm-admin`) | Status |
|---|---|---|---|---|
| `/api/v1/public/branding` | `GET` | `PublicBrandingResponseSchema` | `app/api/v1/public/branding/route.ts`, `lib/brandKit.ts` | Verified (types & fields) |
| `/api/v1/public/push-config` | `GET` | `PublicPushConfigResponseSchema` | `app/api/v1/public/push-config/route.ts` | Verified (privateKey never exposed) |
| `/api/v1/public/bootstrap` | `GET` | `PublicBootstrapQuerySchema`, `PublicBootstrapResponseSchema` | `app/api/v1/public/bootstrap/route.ts`, `lib/systemConfig.ts` | Verified (`company` nullable; sanitized menu `href`) |
| `/api/v1/public/products` | `GET` | `PublicProductsQuerySchema`, `PublicProductSchema`, `PublicProductsResponseSchema` | `app/api/v1/public/products/route.ts`, `server/models/Product.ts` | Verified (`draft` & `costPrice` excluded; see R-06 note below) |
| `/api/v1/public/pages` | `GET` | `PublicPagesQuerySchema`, `PublicStaticPageSchema`, `PublicPagesResponseSchema` | `app/api/v1/public/pages/route.ts`, `server/models/StaticPage.ts` | Verified (`status: 'published'` only) |
| `/api/v1/public/posts` | `GET` | `PublicPostsQuerySchema`, `PublicPostSchema`, `PublicPostsResponseSchema` | `app/api/v1/public/posts/route.ts`, `server/models/Post.ts` | Verified (`status: 'published'` only) |
| `/api/v1/public/redirects` | `GET` | `PublicRedirectsQuerySchema`, `PublicRedirectLookupResponseSchema`, `PublicRedirectListResponseSchema` | `app/api/v1/public/redirects/route.ts`, `server/models/ContentRedirect.ts` | Verified (internal `hits`/`note` excluded) |
| `/api/v1/public/inquiries` | `POST` | `PublicCreateInquiryRequestSchema`, `PublicCreateInquiryResponseSchema` | `app/api/v1/public/inquiries/route.ts`, `server/validation/schemas.ts` | Verified (internal `status`/`assignee`/`internalNote` stripped) |

## 1b. Authenticated Service v1 Endpoints (`@tuanmjnh/tm-admin-contracts/service/v1`)

| Endpoint | Method | Zod Schemas | Source Evidence (`tm-admin`) | Status |
|---|---|---|---|---|
| `/api/v1/service/catalog` | `GET` | `ServiceCatalogQuerySchema`, `ServiceCatalogResponseSchema` | `app/api/v1/service/catalog/route.ts` | Verified (multi-locale SSR/ERP feed; `costPrice` excluded) |
| `/api/v1/service/summary` | `GET` | `ServiceSummaryResponseSchema` | `app/api/v1/service/summary/route.ts` | Verified (ops counts & config summary) |
| `/api/v1/service/orders` | `GET` | `ServiceOrdersQuerySchema`, `ServiceOrdersResponseSchema` | `app/api/v1/service/orders/route.ts` | Verified (read-only ERP sync; checkout mutations still blocked by `D5`) |

---

## 2. Explicit Privacy Exclusions

The following fields from TM-Admin persistence models are deliberately omitted from public schemas and checked by `assertNoPrivatePublicFields()` in tests:

- `costPrice`, `lastImportPrice`, `unitCost`
- `lowStockThreshold`
- `passwordHash`, `privateKey`
- `internalNote`, `assignee`
- `slugIndex`, `editorPreference`, `isDeleted`, `__v`
- Unpublished product/content states (`draft`, `scheduled`)

---

## 3. Blocked & Deferred Domains (Owner Gates)

1. **TM-Site Customer Authentication** — Blocked by `D3` (auth flow, audience, cookie protocol not yet selected).
2. **Checkout / Order Mutations & Cart Authority** — Blocked by `D5` (commerce authority decision open).
3. **Module Enablement Tenancy (`ModuleSetting`)** — Blocked by `D4`.
4. **Public Order Lookup & Supplier PO Lookup (`/api/v1/public/orders/lookup`, `/api/v1/public/supplier/orders`)** — Deferred pending:
   - `S-08` security resolution (4-digit phone suffix lookup enumeration at 20 req/min).
   - `supplier/orders` `unitCost` exposure audit against explicit exclusion of supplier cost fields.
   - `R-06` unified `Money` minor-unit contract.

---

## 4. Money (`R-06`) Rule

`TM-Admin` currently mixes unscaled integer VND values in `products.price` with plain numeric values elsewhere (`R-06` in `tm-admin/docs/audit/DATABASE_AUDIT.md`).  
Accordingly:

- `PublicProductSchema.price` and `compareAtPrice` transmit TM-Admin's exact numeric values without hidden minor-unit division or FX multiplication.
- `@tuanmjnh/tm-core`'s `formatCurrencyAmount(amount, options)` formats numbers purely according to explicit `decimalPlaces` / `symbol` / `numberFormat` parameters without unit conversion.
- A unified structured `MoneyDto` will only be introduced after owner sign-off on `R-06`.

---

## 5. Single-Source-of-Truth Adoption Pattern

- **In TM-Admin**: Validate incoming `POST /api/v1/public/inquiries` inputs and serialized GET responses against `@tuanmjnh/tm-admin-contracts/public/v1` (or in route tests) instead of duplicating local public DTOs. Use `resolveLocalized`, `normalizeLocalizedRecord`, `sanitizePublicHref`, `clampPagination`, and redirect normalizers from `@tuanmjnh/tm-core`.
- **In TM-Site**: Use `createPublicAdminClient` (or `Public*ResponseSchema.parse(...)`) in Next.js Server Components / BFF handlers and `import type { ... } from '@tuanmjnh/tm-admin-contracts/types'` in Client Components. UI components, styling, and Tailwind tokens remain owned independently by each app.
