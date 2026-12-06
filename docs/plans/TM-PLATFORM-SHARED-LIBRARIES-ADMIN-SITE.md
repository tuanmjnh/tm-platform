# TM-Platform — Shared Libraries for TM-Admin and TM-Site
## AI Implementation Brief and Required Source-of-Truth Audit

> **Document type:** Single execution brief for an AI coding agent  
> **Target repository:** https://github.com/tuanmjnh/tm-platform  
> **Authoritative business reference:** https://github.com/tuanmjnh/tm-admin  
> **Prepared:** 2026-12-06  
> **Goal:** Make tm-platform the maintainable shared-library source for TM-Admin and TM-Site without coupling the Site to Admin's database or duplicating existing packages.  
> **Important:** This is a work specification. It does not assert that proposed packages or API contracts already exist.

---

# 1. Mission

Update and complete the reusable library foundation in tm-platform so that TM-Admin and the separately deployed TM-Site can share stable, versioned contracts and framework-compatible utilities.

Required shared capabilities:

1. Shared TypeScript contracts and public DTOs.
2. Shared Zod runtime schemas for API request/response validation.
3. Generic primitives for API responses/errors, pagination, locale, currency, public media and SEO where supported by source evidence.
4. A strict boundary between MongoDB/Mongoose persistence models and API contracts.
5. Shared design tokens for Linear Flat Glassmorphism + Bento UI and Light/Dark themes.
6. A reusable React UI package based on shadcn/ui patterns for Next.js/React consumers.
7. Accurate package documentation, dependency boundaries, test coverage and release instructions.
8. A documented adoption path for both TM-Admin and TM-Site.

This is not a request to merge both applications into tm-platform. The apps remain independent consumers of shared packages.

## 1.1 Target ownership

| Repository | Owns | Must not own |
|---|---|---|
| tm-admin | MongoDB/Mongoose persistence, business rules, identity/RBAC, products, content, prices, inventory, order authority and Admin APIs | Generic presentation for every application |
| tm-site | Public storefront, SSR, SEO, customer experience, Site BFF and public presentation | Admin MongoDB access, internal Admin models, duplicate master business records |
| tm-platform | Reusable libraries, shared API contracts, validators, generic utilities, design tokens and framework-compatible UI packages | App-specific business records, secrets, production database data or unapproved business decisions |

Guiding rule: **share the contract at the application boundary, not the private persistence model behind it.**

---

# 2. Mandatory source-of-truth rule: read TM-Admin first

This requirement is mandatory. Before editing package code or designing domain schemas, the agent must read the current TM-Admin documents listed below from the repository itself.

Do not rely only on this brief, an old local copy, chat summaries, an older architecture proposal or a guessed schema. Read the current default branch, record its commit SHA and date, and compare documented behavior with source files when a document makes an implementation claim.

## 2.1 Required TM-Admin documents

Read all of these before making design decisions:

1. AGENTS.md  
   https://github.com/tuanmjnh/tm-admin/blob/main/AGENTS.md

2. Documentation index  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/README.md

3. Audit master  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/MASTER.md

4. Owner decisions  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/OWNER_DECISIONS.md

5. Architecture decisions  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/ARCHITECTURE_DECISIONS.md

6. Upgrade roadmap  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/UPGRADE_ROADMAP.md

7. API inventory  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/API_INVENTORY.md

8. API security audit  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/API_SECURITY_AUDIT.md

9. Database audit  
   https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/DATABASE_AUDIT.md

10. AI implementation rules  
    https://github.com/tuanmjnh/tm-admin/blob/main/docs/audit/AI_IMPLEMENTATION_RULES.md

11. Authentication and RBAC architecture  
    https://github.com/tuanmjnh/tm-admin/blob/main/docs/architecture/AUTH_AND_RBAC.md

12. Module specifications  
    https://github.com/tuanmjnh/tm-admin/blob/main/docs/architecture/MODULE_SPECS.md

13. UI architecture guide  
    https://github.com/tuanmjnh/tm-admin/blob/main/docs/architecture/UI_ARCHITECTURE_GUIDE.md

14. Company and brand contract  
    https://github.com/tuanmjnh/tm-admin/blob/main/docs/data/company-brand-contract.md

15. Content and multi-language contract  
    https://github.com/tuanmjnh/tm-admin/blob/main/docs/data/content-contract.md

Read additional module specifications and actual source files when a proposed shared contract depends on them. In particular, inspect actual TM-Admin Mongoose model definitions, API route handlers, serializers and validators before defining public product, category, media, navigation or content DTO fields.

## 2.2 TM-Admin source evidence requirements

Create an audit table in the final handoff:

| Topic | TM-Admin document/source | What is implemented | Shared-library implication | Evidence |
|---|---|---|---|---|

Use only these evidence labels:

- **Verified** — directly confirmed in current source or an executable test.
- **Partially verified** — some fields/paths confirmed; other parts remain untested.
- **Inferred** — suggested by documentation or surrounding implementation, not verified end-to-end.
- **Planned** — present only as a proposal or roadmap item.
- **Not tested** — not exercised in a running app/database/API.

Do not turn a planned API into an implemented contract merely because it appears in an architecture proposal.

## 2.3 TM-Admin decisions that must remain respected

Re-read the current decision file at execution time. The baseline reviewed when preparing this brief records:

- **D0 = B:** tm-admin is the Next.js working repository; nuxt4-cms is a read-only reference source.
- **D1 = A:** Customer business records may exist without a login account. Do not introduce mandatory login or a second guest/lead customer model without a new owner decision.
- **D2 = B:** Multiple supplier Accounts may refer to the same supplier through the existing linked-entity contract. The decision does not introduce a separate SupplierContact collection.
- **D3 = Open:** TM-Site customer authentication has not been selected.
- **D4 = Open:** Module enablement scope has not been selected.
- **D5 = Open:** The owner has not formally closed the commerce-authority decision.
- **D6 = A:** nuxt4-cms is read-only; use it only as a reference and do not modify it.
- **D7 = A:** The quality-gate decision is recorded; the working TM-Admin gate is governed by its current documentation.

Consequences for tm-platform:

1. Do not hard-code TM-Site authentication flow, token audience, cookie name or refresh protocol while D3 remains open.
2. Do not publish checkout/order schemas as settled business contracts while D5 remains open. A clearly labelled draft may be prepared, but must not be treated as an approved Admin API.
3. Do not make Customer login mandatory.
4. Do not invent supplier contact collections or associations.
5. Do not add tenant/module scope assumptions from D4 to generic contracts.
6. Do not copy legacy Nuxt models or APIs wholesale into a shared package.
7. Shared packages must remain usable without TM-Hub.

## 2.4 Historical TM-Admin documents

The TM-Admin documentation index marks parts of docs/api as historical. Do not treat old public-api-contract.md or service-api-contract.md as authoritative solely because their names sound official.

Use the current API inventory, current source handlers, current serializers and the latest approved A3 contract when it exists. The document docs/reference/nuxt4-cms/ARCHITECTURE_CONSOLIDATION_TM_ADMIN_SITE.md is a useful boundary proposal, but current owner decisions and current TM-Admin source take precedence.

---

# 3. Mandatory tm-platform repository audit

Before adding packages, inspect the current tm-platform source and document what exists.

Required reading:

- AGENTS.md
- README.md
- docs/README.md
- docs/architecture.md
- docs/package-catalog.md
- docs/decisions/README.md and relevant ADR files
- docs/audits/package-boundary-map.md
- docs/installing-packages.md
- docs/testing.md
- docs/security-review.md
- docs/database/mongoose.md
- Each candidate package README, package.json, exports, source, tests and build configuration
- Root package.json, pnpm-workspace.yaml, TypeScript/tsup configuration, CI workflows and release scripts
- scripts/release.mjs, scripts/bump.mjs, scripts/pin-apps.mjs, boundary checks and pack verification scripts

Inspect actual package directories and manifests. Do not rely on README or package-catalog descriptions alone.

## 3.1 Reconcile current documentation drift first

The repository documents reviewed on 2026-12-06 showed possible drift:

- Root README package list/status did not fully match AGENTS.md and package-catalog.md.
- docs/architecture.md described some packages as Planned even though AGENTS.md and the package catalog listed them as present.
- Some package versions in the catalog did not match the corresponding package.json versions.
- Boundary-audit findings may refer to older commits or dependency versions.

Re-check all of these against current source and produce one consistent package inventory. Source manifests and real export maps are the starting evidence for package existence; published registry state and Git-pinned artifacts must be verified separately.

Do not blindly change versions in documentation from an old table. Do not bump package versions simply to make the catalog look tidy.

## 3.2 Existing packages to inspect before adding anything

The current platform docs/AGENTS identify packages such as:

| Package | Current documented purpose | Initial decision |
|---|---|---|
| @tuanmjnh/tm-types | Shared TypeScript contracts and DTO primitives | Reuse; inspect coverage and avoid duplicate DTO definitions |
| @tuanmjnh/tm-validators | Zod schemas and validation | Reuse; add versioned namespaces only if boundaries remain clear |
| @tuanmjnh/tm-utils | Pure runtime-agnostic helpers | Reuse |
| @tuanmjnh/tm-core | Core helpers, RBAC evaluator and shared logic | Reuse only for truly generic logic |
| @tuanmjnh/tm-auth | Standalone authentication abstractions | Audit carefully; do not assume it solves D3 |
| @tuanmjnh/tm-storage | Storage contracts and provider drivers | Reuse where needed; keep optional Hub adapters isolated |
| @tuanmjnh/tm-mongo | Injected-driver MongoDB connection pool | Reuse only for generic connection handling; it does not own Admin models |
| @tuanmjnh/tm-ui | Vue 3 / Nuxt UI 4 components | Do not import into React/Next applications |
| @tuanmjnh/tm-nuxt | Nuxt-specific helpers | Not a Next.js dependency |
| @tuanmjnh/tm-hub-client | TM-Hub control-plane SDK | Optional integration only; never a base dependency for contracts |
| @tuanmjnh/tm-ai-client | AI integration client | Unrelated to base Admin/Site API contracts unless a verified consumer requires it |
| @tuanmjnh/tm-chrome-ai | Browser Chrome AI | Unrelated to base Admin/Site contracts |
| @tuanmjnh/tm-cut-core | TMCut editing engine | Unrelated to base Admin/Site contracts |

This is a pre-audit list, not a guarantee of current implementation or version. Verify every package before editing.

---

# 4. Target package architecture

Preserve the platform's existing principles:

- Standalone-first and Hub-optional.
- Explicit framework and runtime boundaries.
- No package imports application code.
- Browser-safe and Node-only code have separate entrypoints.
- Dependencies remain one-directional; no circular package graph.
- Contracts describe wire data, not persistence rows.
- App-specific business rules remain in their owning application.
- Public packages are independently testable, versionable and documented.

## 4.1 Shared API contract package — preferred design to evaluate

Evaluate a dedicated package named:

**@tuanmjnh/tm-admin-contracts**

Purpose: define the approved, versioned API contracts TM-Admin exposes to external consumers such as TM-Site.

Proposed conceptual exports:

~~~text
@tuanmjnh/tm-admin-contracts
  /public
  /public/v1
  /common
  /schemas
~~~

Example import shape (final names must follow repo conventions):

~~~ts
import {
  PublicProductCardSchema,
  PublicProductDetailSchema,
} from "@tuanmjnh/tm-admin-contracts/public/v1";

import type {
  PublicProductCardDto,
  PublicProductDetailDto,
} from "@tuanmjnh/tm-admin-contracts/public/v1";
~~~

The package contains approved wire contracts only. It must not contain Mongoose models, MongoDB connection code, Admin service classes, database queries, secrets, UI components or application-specific runtime configuration.

Before creating this package, compare these alternatives and record an ADR:

**Option A — Extend current packages:** add Admin/Site contract namespaces to tm-types and tm-validators.

**Option B — Dedicated contract package:** use tm-types and tm-validators as generic foundations, and place the cohesive, versioned Admin public API contract in tm-admin-contracts.

Choose the smallest design with a clear release boundary, no duplicated type definitions and compatibility with current package conventions. Option B is the preferred starting hypothesis because public API contracts have a distinct producer/consumer lifecycle, but validate it against the real repository before implementation.

Do not create an umbrella package or package-per-domain structure without evidence that it solves a real boundary problem.

## 4.2 TypeScript and Zod ownership

The platform currently separates type-only contracts and runtime Zod validation. Preserve that rationale unless an ADR approves a different approach.

Required rules:

1. One source definition for each public DTO. Do not independently maintain a TypeScript interface and a Zod schema with subtly different fields.
2. Where Zod is the canonical definition, derive the TypeScript type with z.infer.
3. Where a type-only contract is deliberately stored in tm-types, document how the corresponding Zod schema stays aligned and enforce parity with tests.
4. Type-only imports must not create runtime Zod imports in browser bundles.
5. Shared API schemas must be safe for Next.js Server Components, Client Components where needed, Node and supported existing consumers.
6. Use the Zod major already supported by the platform unless an approved upgrade is necessary.
7. Do not create per-app copies of shared DTO schemas after the package is adopted.

TypeScript compilation does not validate runtime JSON. Untrusted API responses still require parsing.

## 4.3 Contract versioning

- Keep API path/version semantics distinct from npm package semver.
- Put API v1 schemas under a stable v1 export path.
- Adding an optional public field may be backward-compatible if semantics remain unchanged.
- Removing a field, changing its meaning, narrowing accepted input or making an optional response field required is potentially breaking.
- Do not silently mutate v1 semantics. Introduce a later contract version when a breaking change is approved.
- Document compatibility expectations between TM-Admin API deployment and package revision installed by TM-Site.
- Keep unrelated app consumers insulated from contract updates they do not use.

## 4.4 Public contract candidate domains

Only implement fields confirmed against current TM-Admin source and approved A3 decisions. This list defines areas to audit, not permission to invent fields.

| Domain | Candidate public contracts |
|---|---|
| Common | API response/error envelope, request IDs, pagination, sorting and locale |
| Site bootstrap | Public brand/company configuration, supported locale/currency and public feature availability |
| Media | Public image/file URL, dimensions, alt text and responsive variants if present |
| SEO | Title, description, canonical URL, social metadata, breadcrumbs and alternate locales |
| Navigation | Public menu node, URL, label and safe presentation metadata |
| Product | Product card, product detail, public variant and public attribute |
| Category | Published category, parent/child relationship and public SEO |
| Search | Query, filters, facets, sort, cursor/page and result metadata |
| Content | Published page/post, localized fields and safe content blocks |
| Sitemap | Canonical public URL and last-modified metadata |

Do not include hidden Admin fields merely because a Mongoose model contains them. Public schemas must be deliberately smaller than internal records.

## 4.5 Explicit exclusions

Do not add these to shared public contracts without a new approved decision and verified source evidence:

- Cost price, supplier purchase price, margin, profit and internal discount details.
- Warehouse-level counts, stock reservation internals, stock adjustment history and serial/IMEI records.
- Staff data, internal account IDs, admin roles, workspace permissions or audit history.
- Private customer notes, supplier terms, internal tags or operational statuses.
- Draft, unpublished, archived or deleted content.
- Password hashes, session secrets, TOTP/recovery secrets, access tokens or provider keys.
- Full Mongoose model types.
- Raw MongoDB documents or arbitrary populated objects.
- Internal service configuration and private company settings.

---

# 5. MongoDB and Mongoose boundary — critical rule

**Do not move TM-Admin Mongoose models into tm-platform as a way to share data with TM-Site.**

TM-Site must not connect directly to TM-Admin MongoDB. It receives public DTOs over the API. Sharing persistence schemas would create unwanted database coupling and increase the risk of private fields leaking into the public application.

## 5.1 Ownership matrix

| Schema/data type | Owner |
|---|---|
| TM-Admin Mongoose models | TM-Admin |
| TM-Admin MongoDB indexes | TM-Admin |
| TM-Admin migrations/backfills | TM-Admin |
| TM-Admin business validation | TM-Admin |
| Shared generic API response/pagination schemas | tm-platform |
| Public Admin API request/response DTO schemas | tm-platform contract package after A3 approval |
| Site-only cache schema, if required | TM-Site |
| Site-only analytics/anonymous interaction data, if approved | TM-Site |

## 5.2 tm-mongo

@tuanmjnh/tm-mongo is documented as a generic injected-driver connection manager, not a Mongoose schema library.

- Preserve its injected-driver design.
- Do not add an unconditional mongoose dependency just to share models.
- Do not silently change its fail-fast, cooldown or null behavior; review existing callers and tests first.
- A required database in TM-Admin must remain required and fail according to the Admin runtime contract. Do not turn a required Admin database into an optional one because tm-mongo has an optional/blank-URI path for another app.
- Keep model factories, collection names, indexes and migrations in TM-Admin.
- Add a generic Mongo helper only when it benefits at least two real consumers and does not impose Admin semantics on them.

## 5.3 Data mapping

~~~text
Mongoose document
   -> Admin serializer / DTO mapper
   -> shared public contract validation
   -> versioned Admin API response
   -> TM-Site server API client
   -> shared public contract validation
   -> Site presentation model / React component
~~~

A public API must select fields explicitly before serialization. Do not serialize an entire document and rely on browser-side filtering.

---

# 6. Shared React design tokens and UI package

TM-Admin is React-based and TM-Site is planned on Next.js + React + shadcn/ui. A React-compatible shared UI foundation may reduce duplication, but the existing Vue package must remain separate.

## 6.1 Design tokens package — evaluate @tuanmjnh/tm-design-tokens

Purpose:

- Shared semantic color tokens.
- Light and Dark theme token sets.
- Typography roles and scale.
- Spacing, radius, border, elevation, focus and motion tokens.
- Linear Flat Glassmorphism + Bento-compatible surface tokens.
- CSS entrypoint compatible with Tailwind CSS v4 consumers.

Potential export concepts:

~~~text
@tuanmjnh/tm-design-tokens
  /css
  /themes/light.css
  /themes/dark.css
  /tailwind
  /tokens
~~~

Requirements:

- Framework-neutral; no React, Vue, Nuxt or Next dependency.
- Use semantic tokens such as background, surface, foreground, muted, border, primary, destructive, ring and glass surfaces.
- Allow each app to override brand/accent tokens without forking the package.
- Both Light and Dark values must be complete.
- Avoid forcing one app's typography sizes, page dimensions or density on another.
- Do not import TM-Admin compact admin-only UI rules wholesale into TM-Site.
- Verify Tailwind CSS v4 consumption and generated production CSS in a real consumer.
- Avoid duplicate token values in application globals.css after adoption.

Share design foundations, not identical page composition between Admin and Site.

## 6.2 React component package — evaluate @tuanmjnh/tm-ui-react

The existing @tuanmjnh/tm-ui package is for Vue 3 / Nuxt UI 4. It is not compatible with Next.js/React and must not be imported into React apps.

Evaluate a separate React package:

**@tuanmjnh/tm-ui-react**

Purpose: accessible, reusable React components and composite patterns built from shadcn/ui conventions and Radix primitives.

Potential component groups:

- Primitives: Button, Input, Textarea, Label, Checkbox, RadioGroup, Switch, Badge, Card, Separator and Skeleton.
- Overlays: Dialog, Sheet, Drawer, Popover, Tooltip and DropdownMenu.
- Navigation: Tabs, Breadcrumb, Pagination and NavigationMenu.
- Feedback: Alert, EmptyState, LoadingState, ErrorState and an optional Sonner adapter.
- Layout: Container, Section, BentoGrid, BentoCard and GlassPanel.
- Theme: token integration and optional ThemeToggle.
- Form patterns only when reusable and independent from one app's validation/business flow.

Rules:

1. Do not replace or break the existing Vue tm-ui.
2. Do not import Vue, Nuxt UI, useI18n, useNuxtApp or Next.js server modules.
3. Keep the React package framework-neutral; Next.js applications are consumers, not package dependencies.
4. Use React and React DOM as peer dependencies, not duplicate embedded runtimes.
5. Evaluate Radix/CVA/clsx/tailwind-merge ownership from current repo conventions.
6. Use lucide-react only if it is an intentional peer/dependency choice.
7. Components must be accessible and keyboard operable.
8. Allow className/slot composition where appropriate without making every component a bag of arbitrary flags.
9. Components must support semantic Light/Dark tokens.
10. Keep Admin-specific compact list management and Site-specific product presentation out of generic primitives.
11. Move only genuinely shared components with tests.
12. Use explicit package exports and tree-shakeable entrypoints.

### Tailwind CSS v4 distribution problem

A React component package containing Tailwind utility classes must not assume that the consumer's Tailwind build automatically scans package files.

Test and document one supported strategy:

- CSS generated and exported by the package; or
- An explicit Tailwind v4 source-registration/import step for the consumer; or
- Another measured strategy proven in both TM-Admin and a minimal Next.js consumer.

Do not mark the package complete if components render but their styles are missing in a clean production build.

## 6.3 Component ownership boundary

| Component type | Owner |
|---|---|
| Button, Badge, Dialog, Sheet, Input, Card | Shared React UI only if generic and genuinely reused |
| Semantic tokens / Light-Dark CSS | tm-design-tokens |
| Admin GridList, RBAC menu and internal operations views | TM-Admin unless proven reusable |
| ProductCard, ProductGallery, ProductFilterPanel | TM-Site domain components unless later cross-app reuse exists |
| Checkout form and account portal views | Application-specific; business behavior stays with owning app |
| Vue/Nuxt components | Existing tm-ui package |

---

# 7. Package dependencies and runtime rules

Expected one-way dependencies, subject to ADR approval:

~~~text
tm-types
   ^
   |
tm-validators
   ^
   |
tm-admin-contracts

tm-design-tokens
   (no framework dependency)

tm-ui-react
   -> React peer
   -> design tokens
   -> Radix/CVA/class utilities as declared peers or dependencies

tm-ui (Vue)
   remains separate

tm-mongo
   remains Node-only and driver-injected
~~~

Rules:

- No package imports TM-Admin or TM-Site.
- No contract package imports Mongoose or MongoDB.
- No browser-safe entrypoint imports node:crypto, node:fs, mongoose, database drivers or server-only modules.
- No shared package reads environment secrets implicitly.
- Optional Hub adapters remain explicit subpaths.
- No package requires tm-hub-client to use basic contracts, tokens or React UI.
- Use package exports to make server-only paths explicit.
- Avoid circular dependencies.
- Document peer dependencies and supported runtime matrix.
- Validate browser, Node and Next.js SSR imports as appropriate.

---

# 8. Documentation update requirements

After source audit and implementation, reconcile docs so AI agents can rely on one consistent source of truth.

Update relevant existing documents only after confirming actual code:

1. Root README.md: accurate package catalog summary and consumer guidance.
2. AGENTS.md: accurate package map, runtime boundaries and mandatory source-of-truth procedure.
3. docs/README.md: reading order and links to new contract/design/UI architecture docs.
4. docs/architecture.md: accurate dependency graph, package status, runtime matrix and compatibility gaps.
5. docs/package-catalog.md: exact package names and versions from manifests; status based on source/tests/build, not plans.
6. docs/audits/package-boundary-map.md: refresh stale findings with audit date and commit.
7. docs/decisions/README.md: link new ADRs.
8. docs/installing-packages.md: safe pinning and consumer update procedure for new packages.
9. docs/testing.md: package and consumer contract tests.
10. Package READMEs: install, API examples, exports, runtime compatibility, peer dependencies, examples and known limitations.

New documentation to add when justified:

- docs/contracts/tm-admin-public-api-v1.md
- docs/design-system.md
- docs/react-ui.md
- Relevant ADRs for contract ownership, token distribution and React UI separation.

Every document must label facts as implemented, partial, planned or not verified. Do not claim packages are published unless registry evidence confirms it.

---

# 9. Implementation phases

Work in phases. Do not combine repository audit, architecture rewrite and multiple consumer migrations into one unreviewable change.

## Phase 0 — Required dual-repository discovery

Tasks:

- Read every required TM-Admin document in Section 2.
- Record TM-Admin commit SHA and read date.
- Inspect actual models, routes, serializers and validators needed for public contracts.
- Read tm-platform docs and source listed in Section 3.
- Record tm-platform commit SHA and read date.
- Produce current package inventory from manifests and export maps.
- Reconcile package catalog/version discrepancies.
- Record existing test/build/pack state.
- Identify all proposed package overlaps.

Deliverable: audit report in the implementation handoff, and in platform docs if useful.

Exit criteria:

- All mandatory source documents were read.
- Proposed contracts have source evidence or are explicitly marked blocked/planned.
- No package is created before checking for overlap.
- No source code or dependency is changed during discovery.

## Phase 1 — Architecture decisions

Create concise ADRs for:

1. Location of TM-Admin public API contracts: existing tm-types/tm-validators namespaces versus dedicated tm-admin-contracts.
2. React UI package separation from Vue tm-ui.
3. Design-token format and Tailwind v4 distribution.
4. TypeScript/Zod single-source-of-truth strategy and version compatibility.

Each ADR must include context, alternatives, decision, consequences, compatibility risk, evidence and owner approval needed.

The agent may recommend a technical structure but must not decide unresolved TM-Admin D3/D5 business choices.

Exit criteria:

- Package responsibilities are clear.
- No duplicate package purpose.
- Dependency graph is acyclic.
- Owner-blocked decisions are explicit.

## Phase 2 — Documentation and package baseline alignment

Tasks:

- Correct stale package status/version descriptions based on source and evidence.
- Reconcile root README, AGENTS, architecture and package catalog.
- Refresh outdated boundary audit entries.
- Add docs for contracts, design tokens and React UI where approved.
- Keep historical audit data marked historical; do not erase provenance.

Exit criteria:

- Every package in the catalog exists or is clearly labelled planned.
- Every existing package is represented accurately.
- Versions in docs agree with manifests; registry publication status is labelled separately.
- No implementation claim is based only on an old plan.

## Phase 3 — Shared Admin public API contracts

Tasks:

- Implement approved public v1 DTO schemas based on TM-Admin source and A3 agreement.
- Reuse generic types and Zod helpers already in the platform.
- Add request/query schemas for pagination, filters, search and locale only where the Admin endpoint supports them.
- Add public media, SEO, navigation, product, category, content and bootstrap schemas only when source evidence confirms their fields.
- Add inferred TypeScript types or type-only exports according to the approved ADR.
- Add safe API error/result envelopes where compatible with current conventions.
- Add synthetic, non-sensitive fixtures.
- Add backward-compatibility tests and private-field exclusion tests.

Important money rule:

TM-Admin's database/content documentation reports mixed money representations in existing collections. Do not assume every numeric value uses the same minor unit or that a universal conversion is implemented. Before defining a shared Money DTO, inspect the actual module's persisted values, formatting and API behavior. Specify amount, currency and unit/precision only after the owner-approved contract defines them. Do not introduce a third money convention.

Exit criteria:

- Contract fields are source-grounded and owner-approved where business semantics are involved.
- TM-Admin can validate its response against the same contract.
- TM-Site can parse the response without importing Admin database code.
- Private fields are excluded by tests.
- Contract exports work in browser-safe and Node/SSR contexts.

Blocked areas:

- Customer authentication contracts remain blocked by D3.
- Checkout/order mutation contracts remain blocked by D5 and A3/A4 approval.
- Do not create production-ready schemas for blocked areas by guessing.

## Phase 4 — Shared design tokens

Tasks:

- Implement the approved token package.
- Define semantic Light and Dark token sets.
- Provide CSS and Tailwind v4 integration.
- Add a minimal token preview/test fixture if supported.
- Verify consumer overrides for brand accent and theme.
- Document how Admin and Site consume tokens without forcing identical density or page layout.

Exit criteria:

- Tokens work in both Light and Dark.
- Tailwind v4 consumer production build includes all required CSS.
- No framework dependency exists in the token package.
- Theme override example works without forking token source.

## Phase 5 — Shared React UI

Tasks:

- Implement approved tm-ui-react package structure.
- Create or adapt only generic, shared React primitives and composites.
- Keep existing Vue tm-ui untouched.
- Add accessible variants and theme-token support.
- Prove CSS distribution in a clean Next.js consumer build.
- Add SSR/import-safety and component tests.
- Document peer dependencies and consumer setup.

Exit criteria:

- React runtime is not bundled twice.
- No Vue/Nuxt imports exist.
- No Next.js server module leaks into client-safe exports.
- Components render and style correctly in a clean Next.js production build.
- Keyboard and theme tests pass.

## Phase 6 — Package integration and release readiness

Tasks:

- Run repository-wide typecheck, tests, build, boundary checks and pack verification.
- Verify each new package can be installed using the supported pinned-SHA workflow.
- Confirm built dist matches source and manifest version.
- Add minimal consumer examples for Next.js and the current TM-Admin React stack.
- Document package install and upgrade commands.
- Prepare release notes/changesets.

Do not publish npm packages, move app dependencies, pin new versions in TM-Admin/TM-Site, merge to main or deploy without explicit owner approval.

Exit criteria:

- All quality gates pass.
- Tarballs or Git-pinned installs work.
- Runtime matrix and exports are verified.
- Package versions and breaking-change notes are accurate.
- Consumer migration plan is ready.

---

# 10. Required test matrix

| Area | Required proof |
|---|---|
| Types and Zod | Inferred types match parsed schema outputs |
| Contract version | v1 compatibility tests; breaking changes detected |
| Admin producer | Serializer output validates against shared public DTO |
| Site consumer | API response is parsed and private fields are not forwarded |
| Data privacy | No cost, margin, supplier private data, staff data, credentials or internal fields in public DTO |
| Money | Tests prove currency/unit/precision; no accidental conversion |
| Localization | Locale, localized slug and fallback behavior match Admin source |
| Search/pagination | Query parsing, bounds, cursors and filters match Admin route semantics |
| SSR | Contract packages import safely in Next Server Components and Node |
| Browser boundary | Browser imports contain no Node-only modules or secrets |
| Mongo boundary | Contract packages have no mongoose/mongodb dependency |
| React UI | Accessible keyboard operation and Light/Dark coverage |
| Tailwind v4 | Clean production consumer build includes tm-ui-react styles |
| Vue compatibility | Existing tm-ui still builds/tests |
| Package exports | Documented subpaths resolve for supported ESM/CJS/types consumers |
| Packaging | npm pack and Git-pinned install include required dist/assets |
| Hub optionality | Contracts/tokens/React UI work without tm-hub-client |

---

# 11. Release and adoption policy

Use the existing tm-platform release and pinning workflow; do not invent a parallel release process.

Before proposing a release:

1. Read the current package-specific package.json.
2. Run the package's build, typecheck and tests.
3. Run root checks and pack verification.
4. Regenerate dist using the repository's supported script.
5. Ensure package README and export maps are accurate.
6. Check that the selected commit is pushed and installable.
7. Record exact package version and/or commit SHA.
8. Produce release notes and consumer upgrade instructions.

TM-Admin and TM-Site should adopt packages by pinned commit or published version according to the current tm-platform policy. Their manifests and lockfiles must identify exactly which package revision they use.

Do not use a moving main branch as an unreviewed production dependency. Do not change consumer dependencies automatically during this library task unless separately authorized.

---

# 12. Prohibited shortcuts

The agent must not:

- Copy the entire TM-Admin docs directory into tm-platform or treat every Admin document as a shared package contract.
- Copy Mongoose models, MongoDB indexes, migrations, database connections or model factories into a public contract package.
- Make TM-Site connect to the Admin database.
- Share private Admin model types as public DTOs.
- Generate schemas from model fields without reviewing publication/security semantics.
- Invent API routes or response fields.
- Decide D3, D4 or D5 on behalf of the owner.
- Create a second password store or duplicate customer identity.
- Assume tm-auth automatically resolves TM-Admin's current auth or future TM-Site integration.
- Import Vue tm-ui into React/Next.
- Rename or replace existing packages without compatibility analysis.
- Break existing package exports while adding new subpaths.
- Add dependencies to every package when only one package needs them.
- Bundle React or React DOM into tm-ui-react.
- Depend on Tailwind scanning behavior without verifying a real consumer build.
- Put Admin-specific business logic in generic tm-core.
- Publish, merge, deploy or update app pins without approval.
- Mark tests as passed without running them and recording exact results.

---

# 13. Required final handoff

At completion, return a concise but evidence-rich report containing:

1. TM-Admin source commit SHA and date reviewed.
2. tm-platform source commit SHA and date reviewed.
3. Required TM-Admin documents read, plus any unavailable documents.
4. Package audit table: existing, reused, extended, new, planned, deprecated.
5. ADR decisions and any owner decision still blocking work.
6. Files created/modified.
7. Public contract domains implemented and their source evidence.
8. Confirmation that no Mongoose models or private persistence schemas were moved into shared packages.
9. React UI and design-token architecture, including Tailwind v4 CSS distribution proof.
10. Exact commands run and exit codes for typecheck, tests, build, boundary checks and pack verification.
11. Package versions/commit SHAs and whether published or branch-ready only.
12. Items not tested, known compatibility risks and next approved step.

Never write "complete" when a phase is only documented or when the required consumer verification has not been run.

---

# 14. Final acceptance definition

The task is complete only when:

- Current TM-Admin docs and source have been read and used as the authoritative business reference.
- Platform package inventory and documentation agree with actual source.
- Shared contracts are distinct from Admin persistence models.
- TM-Admin public DTO schemas have a clear, versioned owner and test coverage.
- Existing packages are reused before new ones are created.
- Design tokens support Light/Dark and Tailwind v4.
- React UI is isolated from the existing Vue UI package and works in a clean Next.js build.
- Existing packages and consumers remain compatible, or breaking changes have explicit migration notes.
- Full platform quality gates and package pack verification pass.
- No unapproved business decision, publication, application migration or deployment has been made.

**Architecture principle:** TM-Admin owns business truth and persistence. TM-Site owns the public experience. TM-Platform owns reusable contracts and technical building blocks. Share only what has a stable boundary and more than one real consumer.
