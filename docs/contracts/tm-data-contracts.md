# Persisted MongoDB Collection Contracts (`@tuanmjnh/tm-data-contracts`)

> **Schema version:** `1.0.0` (package `@tuanmjnh/tm-data-contracts@0.1.0`)  
> **Verified against:**
> - `tm-admin` @ `a53960ecfd9c2df56bcec2b8c25311bfbc2e0f22` (`server/models/*.ts`, `server/db/legacyCompat.ts`, `app/api/menus/*.ts`)
> - `tm-site` @ `8e08be0e719136970fef1e3146831857db10e78e` (`server/db/tm-admin-repository.ts`)
> - `tm-platform` @ `c7589fa3b315c16e284cc57e1fb24cce0fdeaf7b`
>
> **3-Layer Separation Rule (ADR-0014):**  
> 1. **Persisted Document Contracts (`@tuanmjnh/tm-data-contracts`)** model stored MongoDB records accurately.  
> 2. **Domain Logic (`@tuanmjnh/tm-core`)** holds pure, deterministic helpers and non-opinionated primitives.  
> 3. **HTTP API DTO Contracts (`@tuanmjnh/tm-admin-contracts`)** project and sanitize public/service wire responses.

---

## 1. Authoritative Ownership, Access & Index Matrix

| Collection | Aliases Probed | Canonical Schema | Owner / Canonical Writer | Readers | Writers | Sensitivity | Soft Delete | Key Indexes |
|---|---|---|---|---|---|---|---|---|
| `system_configs` | `settings`, `sitesettings`, `site_settings`, `systemsettings`, `configs` | `SystemConfigDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `internal-mixed` | None | `{ key: 1 }` (unique) |
| `companies` | `companyinfos`, `company_info`, `company` | `CompanyDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `internal-mixed` | None | `{ key: 1 }` (unique) |
| `languages` | `locales` | `LanguageDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `public-safe` | None | `{ code: 1 }` (unique) |
| `menus` | — | `MenuGroupDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `public-safe` | `isDeleted` + `deletedAt` | `{ sort: 1 }` |
| `menu_items` | — | `MenuItemDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `public-safe` | `isDeleted` | `{ location: 1, sortOrder: 1 }` |
| `site_menus` | — | `SiteMenuDocSchema` | `tm-admin` | `tm-site` | `tm-admin` | `public-safe` | `isDeleted` + `deletedAt` | None declared in `tm-admin` |
| `categories` | — | `CategoryDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `public-safe` | `isDeleted` | `{ type: 1, 'slugIndex.locale': 1, 'slugIndex.value': 1 }` (unique, sparse) |
| `products` | — | `ProductDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `sensitive-restricted` | `isDeleted` | `{ sku: 1 }` (u), `{ 'slugIndex.locale': 1, 'slugIndex.value': 1 }` (u, s), `{ status: 1, updatedAt: -1 }`, `{ categoryId: 1, status: 1, updatedAt: -1 }`, `{ status: 1, stock: 1 }`, `{ barcode: 1 }` (s) |
| `posts` | `articles` | `PostDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `internal-mixed` | `isDeleted` | `{ status: 1, updatedAt: -1 }`, `{ 'slugIndex.locale': 1, 'slugIndex.value': 1 }` |
| `static_pages` | `staticpages`, `pages` | `StaticPageDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `internal-mixed` | `isDeleted` | `{ 'slugIndex.locale': 1, 'slugIndex.value': 1 }` |
| `content_redirects` | `redirects`, `urlredirects`, `url_redirects` | `ContentRedirectDocSchema` | `tm-admin` | `tm-admin`, `tm-site` | `tm-admin` | `internal-mixed` | `isDeleted` | `{ fromPath: 1 }`, `{ active: 1 }` |
| `inquiries` | `contacts`, `leads` | `InquiryDocSchema` | `tm-admin` | `tm-admin` | `tm-admin`, `tm-site` (new tickets only) | `sensitive-restricted` | None | `{ ticketCode: 1 }` (unique), `{ createdAt: -1 }` |
| `promotions` | — | `PromotionDocSchema` | `tm-admin` | `tm-admin` | `tm-admin` | `internal-mixed` | None | `{ code: 1 }` (unique), `{ status: 1 }` |
| `orders` | — | `OrderAdminDocSchema` / `OrderSiteCompatDocSchema` | Pending **D5** | `tm-admin`, `tm-site` (masked lookup) | `tm-admin`, `tm-site` (checkout pending D5) | `sensitive-restricted` | None | `{ orderCode: 1 }` (u), `{ status: 1, createdAt: -1 }`, `{ channel: 1, createdAt: -1 }`, `{ paymentStatus: 1, createdAt: -1 }`, `{ customerPhone: 1 }` (s), `{ idempotencyKey: 1 }` (u, s) |

---

## 2. Boundary, Localization & Compatibility Rules Across All Collections

1. **ObjectId & String Serialization:**
   - MongoDB stores `_id` as `ObjectId` (or legacy string IDs). Across service/API boundaries, `_id` MUST be serialized via `.toString()` (`PersistedObjectIdSchema`).
   - References (`menu_items.menuId`, `menu_items.parentId`, `categories.parentId`, `products.categoryId`, `orders.items[].productId`) are stored in `tm-admin` as **stringified ObjectIds**. Because legacy/seeded documents may contain `ObjectId` instances, readers in `tm-site` match `$in: [idString, new ObjectId(idString)]`.
2. **Timestamps & Soft Delete:**
   - Standard collections carry Mongoose `timestamps: true` (`createdAt`, `updatedAt`), except `menus` (`conn.db.collection('menus').insertOne`) which writes epoch numbers (`Date.now()`). `PersistedTimestampSchema` accepts `Date`, ISO string, and numeric epoch values cleanly.
   - Public storefront queries MUST exclude `isDeleted: true` and `deletedAt != null`.
3. **Localized Field Resolution:**
   - Canonical collections store `Map<string, string>` (or plain `{ vi, en }` JSON via `.lean()`). Legacy rows may hold strings, arrays `[vi, en]`, or `{ "0": "vi" }`.
   - Use `normalizeLocalizedRecord` + `resolveLocalized` from `@tuanmjnh/tm-core` (deterministic chain: `locale -> defaultLocale -> first non-empty -> fallback`).
4. **Private / Restricted Fields Never Allowed in Public Storefront Outputs:**
   - `products`: `costPrice`, `variants[].costPrice`, `lastImportPrice`, `lowStockThreshold`, `slugIndex`, `editorPreference`, `status: 'draft'`
   - `companies`: `taxCode`, `bankAccounts`
   - `system_configs`: `allowEditorSwitch`, `defaultEditor`, `fiscalYearStartMonth`, `orderPrefix`, `purchasePrefix`, `financePrefix`
   - `posts` / `static_pages`: unpublished states (`draft`, `scheduled`), `slugIndex`, `editorPreference`, `views`
   - `content_redirects`: `hits`, `hitCount`, `note`, `legacySource`
   - `inquiries`: `priority`, `assignee`, `internalNote`
   - `orders`: `note`, `idempotencyKey`, `customerPhone`, `customerEmail` (never publicly enumerable without matching lookup gate)

---

## 3. Verified Schema Divergences Requiring Owner Decisions

| Divergence | What Exists Today | Recommendation / Owner Decision |
|---|---|---|
| `orders` dual-write divergence (`D5`) | `tm-admin` writes `{ channel, discount, paidAmount, items[].productName, items[].lineTotal }`. `tm-site` writes `{ discountAmount, shippingFee, promoCode, paymentMethod, shippingAddress, grandTotal, items[].name }` and hardcodes `TMSITE10`/`TMSTUDIO10` & `3_000_000`/`45_000`. | **Owner decision `D5` needed:** converge canonical `orders` schema, require `channel: 'website'`, populate `lineTotal`/`productName`, and decide whether `tm-site` validates against `promotions` collection or calls `tm-admin` checkout API. |
| `system_configs` vs `settings` | `tm-admin` `SystemConfigModel` uses `system_configs` (`key: 'primary'`). `tm-site` checks legacy `settings`/`sitesettings`/`site_settings` key-value docs. | Keep compatibility probe in `tm-site` OR standardize reader to probe `system_configs` first before `settings`. |
| `menus` + `menu_items` vs `site_menus` | `tm-admin` stores `menus` + flat `menu_items` (linked by `menuId` + `parentId`). `tm-site` prefers nested `site_menus` before falling back to `menus`. | Both schemas exist in `@tuanmjnh/tm-data-contracts/navigation`; normalize all outputs through `@tuanmjnh/tm-admin-contracts`'s cycle-safe `buildPublicMenuTree`. |
| Mixed money units (`R-06`) | `products.price` stores integer VND, while some finance/payroll models document mixed conventions. | Preserve exact numeric values without automatic minor-unit conversion (`@tuanmjnh/tm-core#formatCurrencyAmount`). |
| Customer Portal Auth (`D3`) | `Account.ts` / `Customer.ts` + Firebase / OAuth drafts in `tm-site`. | Blocked pending `D3` approval; no customer auth/session persistence schema added yet. |

---

## 4. Compatibility & Migration Policy (Local App Models)

1. Both `tm-admin` (Mongoose) and `tm-site` (native MongoDB driver via `@tuanmjnh/tm-mongo`) **own their local database implementations**.
2. Each app declares explicit MongoDB collection names matching Section 1 (do not rely on Mongoose implicit pluralization).
3. Each app runs tests parsing sample documents created by its local model/mapper through the corresponding `@tuanmjnh/tm-data-contracts` schema (plus `@tuanmjnh/tm-admin-contracts` for HTTP projections).
4. SemVer rules: new optional/alias fields = `minor`; validator/mapper bug fixes = `patch`; breaking persisted shape renames = `major` with compatibility shims and migration notes.
