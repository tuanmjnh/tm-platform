# TM Platform — Modular Application Foundation, Identity, RBAC & Admin Ecosystem

> **Implementation brief for AI coding agents**
>
> **Primary repository:** `https://github.com/tuanmjnh/tm-platform.git`  
> **Reference repository:** `https://github.com/tuanmjnh/tm-hub.git` — read-only for the work described here, except the R8 credential fix recorded in §13.1.  
> **Scope:** implement and improve `tm-platform` only. Do not modify `tm-hub` or consumer applications as part of this task.
>
> **Core objective:** evolve `tm-platform` into a highly configurable, composable, reusable npm package ecosystem. Applications should be able to adopt only the capabilities they need, select their own providers and data stores, customize behavior and UI, and avoid repeatedly rewriting the same infrastructure code.
>
> **Editing rule:** this file is the only copy of this plan — edit it in place, never append a second draft.
>
> **Status (2026-11-29):** the plan is no longer purely prospective. Phases 1–3
> and the release gate are implemented and pushed; §3.2 records what exists with
> the commit that proves it. Read §3.2 before §4 — where this document describes a
> design, §3.2 says whether it is real.

---

## 1. Mission and expected outcome

Build a reusable platform foundation that can support multiple applications with different architectures and requirements, without forcing every application into one fixed stack or one monolithic framework.

**Where it stands.** Of the ten capabilities below, four are shipped and load-bearing
(RBAC evaluator, server authorization helpers, app-owned navigation primitives,
release gate + docs). Six are not built. The shipped four are the ones that removed
duplicated code from four applications; the unbuilt six all lack a second consumer
that would prove their shape. See §3.2 for the commit-level record.

The platform should provide reusable contracts, implementations, adapters, Nuxt integration, UI building blocks, and documentation for:

- Authentication integration and session lifecycle. — **not built** (each app verifies a hub JWT itself)
- Identity and access context. — **partial** (`GrantClaims`; no `AccessContext` object)
- Permission-first RBAC and authorization helpers. — **shipped** (`tm-core` 0.4.0)
- Application-owned navigation/menu definitions with permission filtering. — **shipped** (`filterMenuTree`, `useMenuTree`, `buildRouteTree`)
- Optional Hub-managed or hybrid navigation/policy integration where supported. — **not built** (app-owned is the only mode)
- Database integration patterns for Supabase/PostgreSQL and MongoDB/Mongoose. — **documented, not packaged** (`tm-mongo` pools; no adapter)
- Nuxt plugins, composables, middleware, server utilities, and typed configuration. — **not built** (no `tm-nuxt`)
- Optional administration UI building blocks and modules. — **primitives only** (`tm-ui`)
- Shared schemas, types, validators, errors, utilities, tests, and examples. — **shipped**, example is AI-only
- Provider/adapter extension points so future applications can add integrations without rewriting the core. — **one instance** (injected `createConnection` / injected config store), not a framework

The result must be **flexible by composition**, not by adding many unrelated boolean flags or building an unnecessarily generic framework.

### 1.1 Non-goals

- Do not rebuild `tm-hub`. It remains the Control Plane and an architectural/API reference.
- Do not move application-specific business logic into `tm-platform`.
- Do not force all apps to use Hub authentication, Supabase, MongoDB, Nuxt, or a particular UI.
- Do not create a universal ORM that hides important differences between PostgreSQL and MongoDB.
- Do not rewrite existing packages simply to make naming or folder structures look consistent.
- Do not change consumer applications during this implementation.
- Do not claim a capability exists merely because a package or type has a suggestive name.
- Do not introduce a large dependency or abstraction without evidence and an ADR.

---

## 2. Mandatory engineering principles

1. **Audit before implementation.** Inspect the current repository, exports, tests, package manifests, build outputs, and actual runtime behavior first.
2. **Reuse before creating.** Prefer extending existing packages and public APIs over creating duplicate packages.
3. **Composable, not monolithic.** Apps must be able to install and use only the relevant packages or subpaths.
4. **Configurable with safe defaults.** Defaults should work for common cases, while typed configuration and adapters allow deliberate customization.
5. **Application ownership remains clear.** Each app owns its business domain, data model, routes, menu structure, page composition, deployment, and app-specific permissions.
6. **Hub is optional at the platform-core level.** Hub integrations should be adapters using `tm-hub-client`, not hard-coded dependencies throughout core packages.
7. **Authentication and database are independent choices.** Do not assume Hub Auth means Supabase data, or MongoDB data means local authentication.
8. **Provider-neutral contracts.** Core contracts must not depend on one provider's SDK or response format.
9. **UI visibility is not authorization.** Menu filtering and route guards improve UX; server/API/resource authorization remains mandatory.
10. **Backward compatibility.** Preserve current package names, exports, and behavior unless a verified defect or explicit breaking-change decision justifies otherwise.
11. **Server/client boundaries are explicit.** Server-only credentials, SDKs, and modules must never leak into browser bundles.
12. **Evidence over assumptions.** Every implementation claim must be supported by source, tests, or a reproducible verification result.
13. **Incremental delivery.** Each phase must build, test, and document independently.
14. **No green over nothing.** A passing test suite must prove real behavior; do not silently skip required checks or replace integration tests with superficial mocks.

---

## 3. Repository baseline: inspect and verify

The following package areas have appeared in the TM ecosystem and are **audit targets, not assumptions about current implementation or completeness**:

- `tm-types`
- `tm-validators`
- `tm-utils`
- `tm-core`
- `tm-ai-client`
- `tm-hub-client`
- `tm-cut-core`
- `tm-mongo`
- `tm-ui`
- `tm-nuxt` or equivalent Nuxt integration, if present

For every package, inspect:

- `package.json`, package name, version, exports, files, scripts, peer dependencies, dependencies.
- Source tree and actual exported symbols.
- ESM/CJS support, TypeScript declarations, build output, tree-shaking behavior.
- Browser/server compatibility and transitive dependency graph.
- Unit tests, integration tests, fixtures, examples, and test coverage gaps.
- README and package-specific documentation.
- Published npm package versus current repository source, if relevant.
- Whether the package is actively used by other packages or consumers.

Inspect monorepo infrastructure:

- `pnpm-workspace.yaml`, root manifests and lockfile.
- Build, lint, typecheck, test, changeset/versioning, release, and publish scripts.
- CI workflows and package dependency ordering.
- Registry/Git installation support and `dist`/package file inclusion.
- Existing conventions for exports, aliases, generated files, and package boundaries.

Inspect `tm-hub` as a **read-only reference** for actual contracts and responsibilities:

- Application Registry (`appId`, credentials, app lifecycle).
- IAM, accounts, roles, permissions, and app-scoped access.
- Dynamic `system_routes` or navigation-related data, if present.
- Remote configuration and provider settings.
- Media/storage, notifications, audit, and AI Relay interfaces.
- `tm-hub-client` public APIs and actual request/response contracts.

Do not infer undocumented Hub behavior. Record unknowns as open questions.

### 3.1 Required audit outputs

Create:

- `docs/audits/platform-foundation-audit.md`
- `docs/audits/platform-package-boundaries.md`
- `docs/decisions/` for Architecture Decision Records (ADRs), where needed.

The audit must include:

1. Current branch, commit, working-tree status, and uncommitted changes.
2. Package inventory and capability matrix: implemented, partial, planned, deprecated, duplicate, or missing.
3. Actual public exports and source locations for relevant functionality.
4. Existing menu filtering/resolution logic, including any `filterMenuTree`-like helper in `tm-core`.
5. Existing UI/composable behavior, including any `useMenuTree`-like functionality in `tm-ui`.
6. `tm-mongo` connection lifecycle, injection model, pooling, error behavior, and current consumers.
7. `tm-hub-client` auth/IAM/session/permission contract.
8. Dependency and import-boundary map.
9. Duplicated or overlapping types, utilities, composables, UI, and provider code.
10. Security, compatibility, bundle-size, and runtime risks.
11. A proposed package/API plan with explicit reuse-versus-new-package rationale.
12. A phased implementation plan with acceptance criteria.
13. Open owner decisions that cannot safely be inferred.

Every finding should include evidence: file path, symbol, test, or command output. Distinguish verified facts from recommendations.

### 3.2 Verified baseline (2026-11-29)

Measured on this tree, not read from a plan. Commits in `tm-platform`:

| Area | State | Evidence |
|---|---|---|
| RBAC evaluator | **Done** | `packages/tm-core/src/rbac/index.ts`; `tm-core` 0.3.0, commit `7d54d97` |
| Route/menu tree | **Done** | `src/tree/index.ts`, `src/tree/menu.ts`; `tests/tree-build.test.mjs` (5 assertions), `tests/tree-menu.test.mjs` (6) |
| Server authorization helpers | **Done** | `isRootClaims`, `hasCapability`, `hasAnyCapability`, `hasAllCapabilities`, `canAccessApp`; `tests/authorization.test.mjs` (24 assertions); `tm-core` 0.4.0, commit `3abc752` |
| Four apps delegate | **Done** | hub `22e0724`, tools `f6bc383`, studio `e8b4271`, trading `79e3e2b` |
| App-owned menu in the hub | **Done** | `tm-hub/shared/nav/hub-nav.ts` delegates `filterMenuTree`; commit `a460664` |
| Tarball release gate | **Done** | `scripts/pack-verify.mjs`, `pnpm pack:verify` in CI; commit `b0abe26` |
| Documentation set | **Done** | 13 pages under `docs/`, commit `3af3d1d` |
| `tm-auth` | **Not started** | no provider contract exists |
| `tm-nuxt` | **Not started** | nothing in the repo; apps wire packages by hand |
| `tm-db-*` adapters | **Not started** | `tm-mongo` is a pool, not an adapter; no Supabase package |
| Admin UI package | **Not started** | `tm-ui` ships primitives only |

What that means for the rest of this document: §4–§13 describe the target, and
parts of it are already load-bearing. §14 keeps the phase plan and now records
which phases closed. Anything still described as a future design is labelled.

### 3.3 Facts that corrected the original brief

Each of these was checked against source, and each changed a decision:

1. **`'*'` already existed.** The brief said wildcard permissions were not
   implemented. `grantsCapability` and `HubClient.capabilities.has` both honour
   it, and the seeded root role stores `{ module: '*', actions: ['*'] }`. A global
   wildcard is shipped behaviour and must keep working; only a per-namespace
   wildcard (`users.*`) is absent.
2. **`filterMenuTree` already existed** in `tm-core`, with `useMenuTree` as its
   reactive wrapper in `tm-ui`. The task was to reuse them, not to write a
   resolver.
3. **`useMenuTree` is exported.** It is absent from `src/index.ts` because the
   barrel is generated: `scripts/build-sfc.mjs` emits `export * from
   './useMenuTree.js'` into `dist/index.js`. Verified by importing
   `packages/tm-ui/dist/index.js` — `typeof m.useMenuTree === 'function'`, 42 named
   exports. Editing `src/index.ts` to add it would be undone by the next build.
4. **The permission logic was quadruplicated.** `tm-hub-client/src/client.ts` and
   `tm-hub/shared/rbac.ts` both carried a 12-entry alias table under a "keep in
   sync" comment, `tm-trading`'s server copy had 3 entries, and the other
   satellites had none. The SDK's table is now byte-identical to `tm-core`'s
   (verified by diffing the two objects), but it is still a **second copy** —
   `tm-hub-client` has no dependency on `tm-core`, and making it depend on one is
   a separate decision (§6, D3).
5. **Menu schema is two shapes, not one.** `MenuNode` is
   `{ requiredPermission?, children? }`; `buildRouteTree` uses `SystemRoute`
   `{ id, parentId?, sort?, children? }`; `tm-hub-client` exports
   `HubSystemRoute` with `path/name/label/icon/sort/isVisible/parentId/children`.
   A plan that assumes one schema would have to break one of the three.
6. **A group's own `requiredPermission` is ignored.** `filterMenuTree` keeps a
   group when any child survives, regardless of the group's code. Verified by
   running it. This is shipped behaviour, now documented as such.
7. **`filterMenuTree` does not sanitise `href` and does not sort.**
   `{ href: 'javascript:alert(1)' }` survives any grant check. External-link
   safety in §8.3 is therefore **unimplemented**, not merely untested.
8. **`canAccessApp` ignores `platform.crossapp.*`.** The codes exist and are
   granted by roles, `tm-hub-client`'s client helper reads them, and each app's
   auth middleware reads them — but the shared server helper does not. Cross-app
   reach works only through the middleware layer. Pinned by test.

---

## 4. Target architecture

The architecture below is a target direction. Adapt it to the actual repository after the audit.

```text
TM PLATFORM (npm monorepo)
│
├── Foundation
│   ├── tm-types
│   ├── tm-validators
│   ├── tm-utils
│   └── tm-core
│
├── Identity & Authorization
│   ├── Auth contracts/providers
│   ├── RBAC core
│   └── Permission helpers / policies
│
├── Navigation
│   ├── App-owned menu registry
│   ├── Menu schema
│   ├── Menu resolver
│   └── RBAC visibility filtering
│
├── Data
│   ├── Database contracts / repositories
│   ├── Supabase adapter
│   └── Mongoose adapter
│
├── Framework integration
│   ├── Nuxt module/plugins
│   ├── Middleware/route guards
│   └── Composables
│
├── UI
│   ├── tm-ui primitives/components
│   ├── admin UI building blocks
│   └── optional admin feature modules
│
└── Optional integrations
    ├── tm-hub-client (existing Control Plane SDK)
    ├── audit/logging adapters
    └── additional providers as justified
```

### 4.1 Logical layers

| Layer | Responsibility | Dependency rule |
|---|---|---|
| Foundation | Types, validators, utilities, errors, config primitives | Framework/provider neutral |
| Core contracts | Auth, identity, permissions, navigation, data capabilities | No provider SDK dependency |
| Providers/adapters | Hub, Supabase Auth, custom providers, database adapters | Implement core contracts |
| Framework integration | Nuxt module, plugins, middleware, composables, server helpers | Depends on contracts/adapters |
| UI | Reusable components and optional admin experiences | UI dependencies must remain optional |
| Integrations | Hub SDK, AI, media, notifications, audit, other justified services | Keep domain-specific integrations separate |

### 4.2 Dependency rules

- `tm-types`, `tm-validators`, `tm-utils`, and core contracts should remain framework-neutral wherever practical.
- Core must not import Hub, Supabase, Mongoose, Vue, or Nuxt SDKs directly.
- Provider packages implement contracts; they must not redefine the shared identity or permission model.
- `tm-hub-client` remains the SDK for Hub communication. Do not duplicate its API in a new package.
- `tm-mongo` remains the first place to inspect for Mongoose connection management. Do not create a second connection pool implementation.
- `tm-ai-client` and `tm-cut-core` remain separate domain capabilities unless the audit finds a concrete shared primitive.
- UI packages must not pull server-only database SDKs into browser bundles.
- Nuxt integration should be optional and should not make framework dependencies mandatory for non-Nuxt consumers.
- Avoid circular package dependencies. Enforce boundaries with tests or lint rules where practical.

### 4.3 Package strategy

Do not create all candidate packages automatically. First map current capabilities and choose the smallest maintainable package structure.

Potential capabilities that may be added to existing packages or extracted when justified:

- Auth contracts/providers: possible `tm-auth`.
- RBAC evaluator/contracts: possible `tm-rbac`.
- Navigation contracts/resolver: possible `tm-navigation`, or consolidation into existing `tm-core`/`tm-ui`.
- Database contracts: possible `tm-db`.
- Supabase adapter: possible `tm-db-supabase` or a clearly separated subpath.
- Mongoose adapter: possible `tm-db-mongoose`; reuse `tm-mongo` first.
- Nuxt module/integration: possible `tm-nuxt`.
- Admin UI: expand `tm-ui` or add a separate optional admin package only if size/dependency boundaries justify it.

For each proposed package, document:

- Why it needs an independent release/install boundary.
- What existing package was inspected and why it cannot own the capability.
- Public API and dependency direction.
- Runtime targets (browser, server, Nuxt, Node, Electron if relevant).
- Peer dependencies and optional dependencies.
- Compatibility and migration implications.

Prefer package subpath exports for optional features when they provide adequate isolation and do not make the public API confusing.

---

## 5. High-flexibility configuration and extension model

The platform must make common behavior easy while allowing applications to override or replace components deliberately.

### 5.1 Configuration capabilities

Support, where relevant:

- Typed configuration and runtime validation.
- Provider selection and provider-specific options.
- Feature/module enablement.
- Adapter factories and dependency injection.
- Hooks and lifecycle events with documented execution order.
- Component/slot overrides in UI layers.
- Custom permission and navigation resolvers.
- App-owned versus Hub-owned resource modes.
- Client/server-specific configuration.
- Explicit capabilities for optional provider features.
- Manual integration for apps that do not use Nuxt.

### 5.2 Configuration precedence

Define and document a deterministic precedence model. A recommended order is:

1. Safe package defaults.
2. Application-level static configuration.
3. Environment/runtime configuration for allowed values.
4. Explicit feature/module configuration.
5. Runtime overrides only for settings that are safe to change at runtime.

Do not allow runtime overrides to silently replace security-critical settings. Validate configuration at startup and produce actionable errors.

### 5.3 Illustrative configuration

This is a design example, **not a required API shape**. Adjust it to existing conventions after the audit.

```ts
export default definePlatformConfig({
  app: {
    id: 'my-app',
    name: 'My Application',
  },

  modules: {
    auth: true,
    rbac: true,
    navigation: true,
    admin: false,
    database: true,
  },

  auth: {
    mode: 'hub', // hub | supabase | custom
    provider: hubAuthProvider(),
    session: {
      refresh: 'provider-managed',
    },
  },

  authorization: {
    defaultPolicy: 'deny',
    permissionMode: 'all',
  },

  navigation: {
    ownership: 'app', // app | hub | hybrid
    resolver: 'default',
    keepParentWhenChildVisible: true,
  },

  database: {
    adapter: 'mongoose', // mongoose | supabase | custom
  },
})
```

Do not implement unsupported modes just because they appear in this example. Each mode must have a real adapter, capability declaration, tests, and documentation.

### 5.4 Extension design constraints

- Prefer typed interfaces and factories over global mutable registries.
- Avoid hidden magic and implicit auto-discovery that makes runtime behavior difficult to trace.
- Hooks must have defined ordering, error behavior, and cleanup.
- Provider capabilities must be discoverable; unsupported operations must return a typed unsupported result or a clear error, never a fake success.
- Feature flags must not be used as a substitute for authorization.
- Keep defaults secure and deterministic.
- Do not create a generic plugin framework unless multiple real use cases demonstrate the need.

---

## 6. Authentication and identity

### 6.1 Provider modes

The platform should support an adapter model that can accommodate:

- **Hub Auth:** integrate through `tm-hub-client`.
- **Supabase Auth:** only if a real adapter is required and supported by the audited code.
- **Custom Auth:** apps can supply their own provider implementation.
- **Local Auth:** only if explicitly designed, security-reviewed, and justified.
- **Hybrid Auth:** only where the authoritative identity/session source and conflict behavior are clearly defined.

The database adapter must be independently configurable.

### 6.2 Core auth contract

Design a minimal provider contract based on actual shared use cases. Candidate operations include:

- Sign in / sign out.
- Read current session and current user.
- Refresh session, if supported.
- Subscribe to auth/session changes.
- Handle provider callback, if relevant.
- Resolve an access context, if the provider owns IAM.
- Expose provider capabilities and normalized errors.

Do not force every provider to implement operations it cannot support. Use explicit capability declarations and typed unsupported behavior.

### 6.3 Session lifecycle

Define consistent states, such as:

- `loading`
- `authenticated`
- `unauthenticated`
- `refreshing` (only when supported)
- `error`

Handle:

- Initial session resolution.
- Expired/invalid session.
- Concurrent refresh or duplicate requests.
- Auth state subscription cleanup.
- Route changes during session loading.
- Provider/network failures.
- Logout and state clearing.
- SSR request isolation.

Do not create shared mutable user/session state across SSR requests.

### 6.4 Security rules

- Do not store long-lived sensitive credentials in insecure browser storage.
- Keep service-role keys, app secrets, and privileged tokens server-side.
- For Electron, privileged secrets belong in the main process or an appropriate secure store, not renderer code.
- Do not log access tokens, refresh tokens, secrets, or sensitive personal data.
- Normalize errors without exposing provider secrets or internal stack traces to end users.
- Document the trust boundary of each provider and the source of truth for identity.

### 6.5 UI independence

Auth UI is optional. Consumers must be able to use the auth contracts/composables without adopting platform login pages or components.

---

## 7. RBAC and authorization

### 7.1 Permission-first model

Use permissions as the authorization primitive. Roles are named collections of permissions, not hard-coded application logic.

Example permission keys:

```text
users.read
users.create
users.update
users.delete
roles.read
roles.assign
settings.read
settings.manage
audit.read
```

Avoid code such as `if (user.role === 'admin')` as the main authorization model.

### 7.2 Core concepts

Model only concepts supported by actual requirements:

- User identity and provider/source.
- Role.
- Permission.
- Role-permission assignment.
- User-role assignment.
- Application and tenant scope.
- Effective permission/access context.
- Optional direct grants or denials only if a real use case and precedence model are documented.
- Optional resource attributes/policies where resource-level authorization is required.

Keep IDs, scope, metadata, and timestamps typed consistently.

### 7.3 Required helpers

Audit existing APIs before creating new names. Candidate functionality:

- `hasPermission(permission)`
- `hasAnyPermission(permissions)`
- `hasAllPermissions(permissions)`
- `canAccess(policyOrResource)`
- `resolveEffectivePermissions(assignments)`
- A server-side authorization guard/helper.

Existing names such as `filterMenuTree` or `usePermission` should be retained or compatibly wrapped if already public and useful.

### 7.4 Authorization semantics

Document and test:

- Default deny for protected operations.
- Unknown permission behavior.
- Missing or stale access context.
- Multiple roles and permission union/intersection semantics.
- Wildcard semantics, if supported.
- Direct grant/deny precedence, if supported.
- App/tenant scope enforcement.
- Behavior when the provider is unavailable.
- Permission context refresh and invalidation.

Do not introduce wildcard permissions or direct-deny rules without clear semantics and tests.

### 7.5 Separate authorization layers

The platform must distinguish:

1. UI visibility.
2. Client route access.
3. Server endpoint/API authorization.
4. Resource/record-level authorization.
5. Database-level enforcement such as Supabase RLS.

A hidden button or menu item is not a security control. Client-side checks must never be the only protection for sensitive operations.

### 7.6 Optional policy libraries

Evaluate libraries such as CASL only if resource/attribute-based authorization is genuinely needed. Record bundle size, server/client compatibility, TypeScript ergonomics, query filtering, maintenance status, and migration cost in an ADR. Do not add a policy dependency by default.

---

## 8. Navigation and menu system

### 8.1 Ownership modes

Support a clear model:

- **App-owned (default):** the application defines menu structure and metadata. Platform resolves visibility using the current access context.
- **Hub-owned (opt-in):** Hub supplies menu definitions only when the actual Hub contract supports the required behavior.
- **Hybrid (opt-in):** the app owns structure while Hub supplies permitted policy/overrides, with deterministic merge rules.

Do not make Hub the mandatory owner of every app's menu.

### 8.2 Menu schema

A serializable menu item may include:

- Stable `id`/`key`.
- Label and localization key.
- Icon identifier.
- Internal route or external URL.
- Group/section and order.
- Nested children.
- Required permissions (`all` or `any` semantics).
- Public/unauthenticated visibility.
- Disabled state and reason.
- Feature flag/capability requirement.
- Badge metadata.
- Action metadata where appropriate.
- App-specific metadata extension.

Avoid embedding Vue components, functions, or non-serializable objects in menu data received from a server.

### 8.3 Resolver behavior

A menu resolver should be:

- Recursive.
- Non-mutating.
- Typed.
- Deterministically sorted.
- Reactive when the access context changes.
- Explicit about `all` versus `any`.
- Able to retain a parent when at least one child remains visible.
- Configurable about removing empty groups.
- Able to preserve unknown app metadata.
- Safe for public items and external links.
- Fail-closed for protected items when access context is unavailable.

External links must be validated and rendered safely. Do not permit unsafe URL schemes.

### 8.4 API compatibility

Inspect current menu utilities and composables first. Candidate APIs include:

- `defineMenu()` or typed menu arrays.
- `resolveMenuTree()`.
- `filterMenuTree()`.
- `useMenu()` / existing `useMenuTree()`.
- `usePermission()`.
- `useRouteAccess()`.

These are candidates, not mandates. Reuse current public names and behavior where possible. If behavior must change, add compatibility wrappers and migration notes.

### 8.5 Route access

Provide optional client route middleware and server helpers. Route metadata may declare required permissions, but the server must independently authorize protected data/actions.

---

## 9. Database adapters and persistence

### 9.1 Avoid a lowest-common-denominator ORM

Supabase/PostgreSQL and MongoDB/Mongoose have different strengths and semantics. The platform should share only genuinely common lifecycle, error, health, and capability contracts. Preserve native database features.

### 9.2 Supabase/PostgreSQL

Audit current needs and implementation. Where supported, document:

- Browser-safe client versus server client.
- Service-role/admin client as server-only.
- Generated database types.
- Row Level Security (RLS) and tenant isolation.
- Transactions and Postgres-specific capabilities.
- Realtime subscriptions and cleanup.
- Normalized errors while retaining useful diagnostics.
- Auth versus database responsibilities.

Never expose service-role credentials or bypass RLS as a convenience.

### 9.3 MongoDB/Mongoose

Audit and reuse `tm-mongo` first. Inspect its injected Mongoose model, connection pooling, fail-fast behavior, lifecycle, health checks, and error handling.

Where needed, provide:

- Connection lifecycle and capability reporting.
- App-owned model/schema registration.
- Optional repository helpers only for repeated, genuinely shared patterns.
- Index and migration guidance.
- Transaction capability detection and deployment constraints.
- Tenant-scope helpers where useful.
- Health and diagnostics.

Do not centralize every application's schemas in `tm-platform`. App-specific models and indexes remain application-owned.

### 9.4 Minimal common contract

Possible common capabilities:

- Initialize/connect and close/dispose.
- Health status.
- Configuration validation.
- Capability discovery.
- Normalized error envelope.
- Optional transaction interface only if semantics can be represented honestly.

Do not pretend that every database supports the same transactions, joins, query operators, realtime behavior, or schema lifecycle.

### 9.5 Auth/database independence matrix

Use this as a target compatibility matrix, not a claim that every combination currently works:

| Auth source | Permission source | Database |
|---|---|---|
| TM Hub | Hub IAM/context | Supabase |
| TM Hub | Hub IAM/context | Mongoose |
| Supabase Auth | App-local RBAC | Supabase |
| Local/custom auth | App-local RBAC | Mongoose |
| Custom provider | Adapter-defined access context | Consumer-selected adapter |

For each combination actually implemented, provide a runnable example and integration test.

---

## 10. Optional administration UI

Admin functionality must be modular and optional. Apps may use the underlying APIs without using platform-provided admin pages.

Potential building blocks:

- User list/detail.
- Role list/detail.
- Permission catalog.
- Role-permission matrix.
- User-role assignment.
- App/menu configuration only if supported by the data contract.
- Audit viewer.
- Settings/provider configuration.
- Session/device management only if the provider exposes reliable capabilities.

### 10.1 Customization requirements

Allow consumer apps to customize:

- Table columns and renderers.
- Filters, search, sorting, pagination, density.
- Form schema and field layout.
- Labels and localization.
- Actions and confirmation flows.
- Slots and component overrides.
- Layout and navigation integration.
- Empty/loading/error states.
- Permission requirements for admin actions.

App-specific fields and business workflows remain in the app. Do not force consumers to fork platform admin pages to add fields.

### 10.2 Security

Every admin API action must be authorized on the server. UI permission filtering is only a presentation layer. Do not expose privileged configuration or credentials to browser clients.

---

## 11. Nuxt integration

Audit current Nuxt support and `tm-ui` conventions before introducing another integration package.

Where appropriate, provide:

- Typed Nuxt module/configuration.
- Separate client and server plugins.
- Auth/session composables.
- Permission/access composables.
- Navigation/menu composables.
- Optional route middleware.
- Server-side authorization helpers.
- Optional auto-imports, with manual imports also supported.
- Runtime config validation.
- SSR-safe state and request isolation.
- Cleanup for subscriptions and listeners.

### 11.1 Nuxt-specific requirements

- No server-only imports in client bundles.
- No secrets in `public` runtime config.
- Avoid SSR/hydration mismatches.
- Do not redirect while auth is still loading.
- Distinguish unauthenticated, unauthorized, provider failure, and loading states.
- Make auto-import behavior opt-in or clearly documented.
- Support manual integration for consumers that do not want a Nuxt module.
- Ensure middleware does not replace server/API authorization.

---

## 12. Developer experience and examples

Create at least one minimal, runnable example application or integration fixture that demonstrates:

1. Install/import only the required platform packages.
2. Configure a provider.
3. Configure a database adapter independently.
4. Define an app-owned menu.
5. Define permissions and roles or consume a verified access context.
6. Resolve/filter navigation.
7. Protect a route.
8. Protect a server API operation.
9. Render one optional admin component/module.
10. Test an allowed and denied operation.

Where implemented, provide separate examples for Supabase and Mongoose. Use placeholder environment variable names only; never commit credentials.

Examples must be executable and included in CI where practical. Do not leave pseudo-code presented as a working example.

---

## 13. Security and reliability requirements

At minimum, test and document:

- Default-deny behavior.
- Missing, invalid, expired, and stale sessions.
- Provider outage and timeout.
- Permission context unavailable or malformed.
- Tenant/app scope mismatch.
- Unauthorized resource access.
- Admin action denied by server.
- Secret leakage in client bundle/build artifacts.
- SSR state isolation between requests.
- External navigation URL validation.
- Electron renderer/main-process boundary, if Electron support is added.
- Database connection failure and recovery.
- Subscription/listener cleanup.
- Duplicate auth refresh or race conditions.

Additional requirements:

- Validate untrusted inputs and runtime configuration.
- Treat client-provided user, tenant, role, and permission identifiers as untrusted.
- Derive sensitive access context from verified server-side identity/provider results.
- Use structured, redacted diagnostics.
- Avoid logging secrets and sensitive user data.
- Define timeout, cancellation, and cleanup behavior for asynchronous adapters.
- Fail closed for protected operations when authorization cannot be verified.

### 13.1 Risk register

Each entry is a verified state, not a prediction. "Blast radius" says what breaks
if it bites.

| # | Risk | Current state | Blast radius | Mitigation / trigger |
|---|---|---|---|---|
| R1 | The legacy alias table exists twice (`tm-core` and `tm-hub-client`) | both are 12 keys and byte-identical today; the SDK has no dependency on `tm-core` | server and client disagree the moment one side is edited | add a parity test; merge only in a major (D3) |
| R2 | `canAccessApp` ignores `platform.crossapp.*` while `tm-hub-client` honours it | verified both ways; pinned by test | an app relying on the shared helper denies a legitimate cross-app token; an app relying on the SDK allows one the server refuses | keep the middleware check; never make the menu the gate (`docs/rbac.md`) |
| R3 | A group's own `requiredPermission` is ignored by `filterMenuTree` | verified; documented; pinned | a menu group renders for a user who lacks its code — cosmetic only if the server checks too, a leak if it does not | treat group codes as decorative, or add `respectGroupPermission` (D4) |
| R4 | `filterMenuTree` does not sanitise `href` | `javascript:` survives any grant check, verified | stored XSS if a menu row is user- or hub-supplied | sanitise at render; external-link validation in §8.3 is unimplemented |
| R5 | `tm-core` tests use top-level `assert`, not `node:test` `test()` | `tests/tree-menu.test.mjs` prints its own count; a failure aborts the file | a later refactor can silently drop assertions — the count is hand-maintained | migrate to `test()` when the suite grows; keep the printed count honest |
| R6 | `tm-ui` declares `@tuanmjnh/tm-core@^0.2.0` while the release is `0.4.0` | `^0.2.0` does **not** match `0.4.x`; works only because apps pin a git SHA | a registry install of `tm-ui` fails or resolves a stale core | widen the peer range in a `tm-ui` release |
| R7 | `docs/plans/2026-11-12-remaining-phases.md` still calls `tm-ui 0.1.1` "pending publish" | registry serves `0.3.0` | a reader plans work that is already done | historical doc; the live plan supersedes it |
| R8 | `scripts/seed/data.ts` in `tm-hub` hardcodes private keys (web-push, Firebase, Cloudinary) | **fixed in `tm-hub`**: the seed now reads each credential through `secretFromEnv()` and drops rows that resolve to `null` (`04ac6ba`); the literal values remain in git history back to `9477ca5` | the exposed values are still valid until rotated; nothing leaks from a fresh checkout | rotate every key that was ever committed (Firebase service account, Cloudinary secret, Google OAuth client secret, VAPID pair); the code side is done |
| R9 | `server/middleware/rbac.ts` in `tm-tools` carries an empty `permissionMap`, so `checkPermission` never runs | dead code; the effective gate is the auth middleware | a future edit could "restore" a gate that was never live and assume it was | delete the dead middleware, or populate it deliberately |
| R10 | Pre-existing test failures in `tm-trading` (i18n literal keys, `refreshAccessToken`) | reproduced on a clean tree; not caused by this work | a red CI hides a new failure among them | fix or quarantine with a linked issue; do not report green over them (§15) |
| R11 | No `lint` script and no secret-pattern grep in the release gate | `pnpm pack:verify` checks entry points and imports, not secret strings; CI runs no lint (D8) | a secret pasted into a package `src/` ships | add the grep (D9); lint was dropped from the gate on purpose (D8) |
| R12 | Satellites still ask the hub for their route tree | `tm-tools` and `tm-studio` `useNavMenu` call `routes.list()` → `GET /api/v1/apps/:appId/routes`; `tm-trading` `app/utils/navRoutes.ts` calls `GET /api/v1/auth/routes`. Only the hub is app-owned | "app-owned navigation" is true for one of four apps; the rest cannot render a menu without a hub round-trip | port `filterMenuTree` per app when its menu is worth owning |

The two risks that can hurt a user rather than a maintainer are R4 (unsanitised
`href`) and R8 (keys that were committed and still need rotating). Both are
recorded as open, not silently accepted.

---

## 14. Implementation workflow and phases

Do not start with a broad rewrite. Work in small phases with a clean build and documented evidence after each phase.

**Phase status (2026-11-29):** Phase 0 complete (audit + boundaries + this plan).
Phases 1, 3 and 4 delivered in the form §3.2 records. Phase 8's release gate is
done. Phases 2, 5, 6 and 7 are not started — the tables below remain the target
and are labelled accordingly.

### Phase 0 — Read-only audit and architecture proposal — **complete**

Tasks:

- Inspect branch, commit, working tree, and uncommitted changes.
- Map all packages, exports, dependencies, build scripts, tests, and docs.
- Inspect current menu/RBAC/auth/database/Nuxt functionality.
- Inspect `tm-hub-client` contracts and `tm-mongo` implementation.
- Compare package source with published metadata only where useful.
- Identify overlap, missing functionality, and runtime-boundary violations.
- Produce audit, boundary map, capability matrix, and ADR proposals.

**Exit criteria:** owner can see what already exists, what is reusable, what is missing, and which changes are proposed. No implementation changes are required in this phase.

### Phase 1 — Shared contracts and configuration foundation — **partly delivered**

Tasks:

- Consolidate shared identity, permission, menu, provider, capability, and error types where justified.
- Add typed config and runtime validation.
- Define package dependency boundaries.
- Add tests for config defaults, invalid configuration, and override precedence.
- Preserve existing exports.

**Delivered:** the RBAC contract (`GrantClaims`, `ModulePermission`,
`RouteAccessEntry`) and the menu/route tree types in `tm-core`; the boundary map in
`docs/audits/platform-package-boundaries.md`; `docs/configuration.md` describes the
config model that exists (hub `app_configs` with app → tenant → default precedence).

**Not delivered:** typed config + runtime validation inside the platform. Config
validation lives in each app today. Do not claim a shared config schema.

**Exit criteria:** contracts are framework-neutral, typed, tested, and consumed without introducing circular dependencies.

### Phase 2 — Authentication adapter foundation — **not started**

Tasks:

- Define minimal provider contract and capability model.
- Integrate Hub via `tm-hub-client` without duplicating its API.
- Add other providers only where a concrete requirement and implementation exist.
- Normalize session states and errors.
- Handle subscriptions, cleanup, SSR isolation, and refresh races.

**Exit criteria:** provider conformance tests prove supported operations and unsupported capabilities are explicit.

**Reality:** there is no provider contract. Each app verifies a hub-issued JWT
with its own code; `docs/authentication.md` records that as the current model.
Refresh rotation and `AUTH_REFRESH_TOKEN_EXPIRY` are per-app, already shipped.

### Phase 3 — RBAC evaluator and server authorization — **complete**

Tasks:

- Implement/reuse permission evaluation.
- Define role and assignment semantics.
- Add client helpers and server-side authorization helpers.
- Define app/tenant scope behavior.
- Add security tests for deny cases and provider failures.

**Delivered:** `grantsCapability`, `LEGACY_PERMISSION_ALIASES`,
`computeAccessibleRouteIds`, `flattenPermissions`, `groupFlatPermissions`,
`isFullAccessRole`, `hasAllRoutes` (0.3.0); `isRootClaims`, `hasCapability`,
`hasAnyCapability`, `hasAllCapabilities`, `canAccessApp` (0.4.0). Four apps
delegate; the catalog stayed per-app. 24 authorization assertions plus the RBAC
suite.

Known gap, pinned by test: `canAccessApp` ignores `platform.crossapp.*`. Cross-app
reach is enforced in each app's auth middleware instead.

**Exit criteria:** permission behavior is deterministic, default-deny, and independently enforceable on the server.

### Phase 4 — App-owned navigation — **partly delivered**

Tasks:

- Reuse or improve existing menu schema/resolver.
- Implement recursive permission filtering.
- Support app-owned navigation as the default.
- Add Hub-owned/hybrid mode only if supported by verified Hub contracts.
- Add Nuxt composable/middleware integration where appropriate.

**Delivered:** `filterMenuTree` and `buildRouteTree` in `tm-core`; `useMenuTree`
in `tm-ui` (public, verified); the hub's `hub-nav.ts` filters from its own catalog
with no `/auth/routes` request; `filterNavByPermission` kept its name and
signature and now delegates.

**Not delivered:** a Hub-owned or hybrid menu mode; satellites still ask the hub
for their tree — `tm-tools` and `tm-studio` call `routes.list()`
(`GET /api/v1/apps/:appId/routes`), `tm-trading` calls
`GET /api/v1/auth/routes`. External-link sanitisation does not exist —
`filterMenuTree` never inspects `href`.

**Exit criteria:** app-owned menu works without Hub, reacts to access-context changes, preserves compatibility, and never acts as the only security layer.

### Phase 5 — Database adapters — **not started**

Tasks:

- Audit and extend `tm-mongo` rather than duplicating it.
- Add or improve Supabase integration only where justified.
- Define honest common lifecycle/capability contracts.
- Document native DB capabilities and server/browser boundaries.
- Add adapter and consumer integration tests.

**Exit criteria:** supported combinations are independently configurable, tested, and documented.

**Reality:** `tm-mongo` is a connection pool with an injected `createConnection`,
not an adapter. `tm-ai-client` carries three config-store drivers that are the
closest thing to an adapter pattern; `docs/database/README.md` documents that
shape rather than pretending a `tm-db` exists.

### Phase 6 — Optional admin UI — **not started**

Tasks:

- Identify reusable UI primitives already present.
- Build optional admin building blocks, not mandatory pages.
- Add slots, schemas, columns, actions, and permission customization.
- Keep server authorization mandatory.

**Exit criteria:** consumers can adopt or replace admin UI pieces without forking core logic.

**Reality:** `tm-ui` ships 42 runtime exports — primitives plus the AI
connections editor. No users/roles/permissions module exists, in the package or
as a shared schema. `docs/admin-ui.md` says so.

### Phase 7 — Nuxt integration and runnable examples — **not started**

Tasks:

- Complete plugins, composables, middleware, and server helpers.
- Validate SSR behavior and client/server bundle boundaries.
- Add runnable examples for supported provider/database combinations.

**Exit criteria:** examples build and tests prove end-to-end allowed/denied flows.

**Reality:** there is no `tm-nuxt`. `examples/nuxt4-app` is a minimal consumer
that calls `tm-ai-client` from one server route and runs one test; it installs
from the registry and is built in CI. It has no auth, menu or RBAC demo. The
hand-wiring each app does today is listed in `docs/nuxt-integration.md`.

### Phase 8 — Release and adoption readiness — **gate done, adoption open**

Tasks:

- Verify package exports and install artifacts.
- Update package READMEs, root docs, migration docs, and changesets.
- Verify release workflow and versioning.
- Produce a final implementation report with deferred items.

**Delivered:** `pnpm pack:verify` in CI packs every package, extracts the
tarball, imports the packed entry and asserts declared exports; it also fails on
an app alias in a package's `src/`. Proven to catch both by planting each fault
and watching the run fail. Docs: 13 pages; READMEs for the four packages that had
none. The example's pin was moved to the version the registry serves.

**Open:** no secret-pattern grep in CI (D9); `tm-ui` declares `tm-core` at
`^0.2.0` while the current release is `0.4.0`. Lint is not part of the gate
(D8) — no package has a `lint` script and none is planned.

**Exit criteria:** packages can be consumed through the documented installation path and release artifacts contain the expected files.

---

## 15. Testing strategy — no green over nothing

### 15.1 Unit tests

Cover:

- Configuration parsing, defaults, validation, precedence.
- Auth state transitions and error normalization.
- Provider capability behavior.
- Permission evaluation and scope semantics.
- Menu filtering, nesting, sorting, metadata preservation, and non-mutation.
- Database capability reporting and normalized errors.
- Admin action visibility and permission declarations.

### 15.2 Adapter conformance tests

Run common contract tests against each adapter for operations that genuinely share semantics. Test provider-specific behavior separately. Do not force false parity between different services.

### 15.3 Integration tests

Where implemented, verify:

- Auth initialization and session restoration.
- Permission context loading.
- Menu updates after access-context changes.
- Client route denial.
- Server API denial independent of UI state.
- Tenant isolation.
- Supabase RLS behavior.
- Mongoose tenant-scoped queries.
- Subscription cleanup.
- SSR request isolation.
- Client bundle contains no server-only secrets or privileged SDKs.

### 15.4 Package and release tests

At minimum:

- Typecheck.
- Lint.
- Unit tests.
- Package builds in dependency order.
- Public export/import smoke tests.
- `npm pack --dry-run` or equivalent package artifact validation.
- Install/import smoke test from packed artifacts.
- Example application build and tests.
- Dependency-boundary checks.

Tests that require external services must be explicitly marked and configured. Do not silently skip mandatory checks. Record exact commands and actual outcomes.

---

## 16. Documentation deliverables

All of the following exist as of commit `3af3d1d` (README/package READMEs) and
`b0abe26` (release-gate updates). Each one states what is implemented and labels
what is planned.

| Document | Covers | Status |
|---|---|---|
| `README.md` | purpose, package map, quick start, known release gaps | done |
| `docs/architecture.md` | layers, dependency rules, runtime boundaries, gaps | done |
| `docs/configuration.md` | config kinds, precedence (app → tenant → default), secrets | done |
| `docs/authentication.md` | hub-issued JWT, claims, refresh rotation, no `tm-auth` | done |
| `docs/rbac.md` | model, evaluator, alias table, server authorization, cross-app gap | done |
| `docs/navigation.md` | schemas, group semantics, resolver, what it does not check | done |
| `docs/database/README.md` | store choices, capability matrix, no `tm-db` | done |
| `docs/database/supabase.md` | hub Postgres setup, RLS posture, limits | done |
| `docs/database/mongoose.md` | `tm-mongo` pooling contract, registry keys | done |
| `docs/admin-ui.md` | what `tm-ui` provides, what each app owns | done |
| `docs/nuxt-integration.md` | hand-wiring per app, no `tm-nuxt` | done |
| `docs/testing.md` | layers, commands, pre-existing failures | done |
| `docs/migration.md` | semver, bump → push → pin → install, rollback | done |
| `docs/audits/platform-package-boundaries.md` | dependency graph, CI checks, known gaps | done |
| Package READMEs | `tm-core`, `tm-types`, `tm-utils`, `tm-validators` added | done |

Do not create empty placeholder documents. If a capability is not implemented, label it as planned or unsupported rather than documenting it as available.

Historical docs should be updated or clearly marked historical/superseded; do not silently delete useful migration context.

---

## 17. Compatibility and release policy

- Preserve package names and current public exports.
- Prefer additive APIs and compatibility wrappers.
- Do not rename public APIs for aesthetic consistency.
- Deprecate with a migration path before removal.
- Use semver correctly.
- Breaking changes require an explicit ADR and major-version plan.
- Keep peer dependencies accurate and optional integrations optional.
- Verify packed artifacts, not only workspace imports.
- Ensure package `exports`, `types`, `files`, and build outputs agree.
- Keep changelogs/changesets aligned with actual changes.

Consumer applications must not need immediate changes as a side effect of this work. Any optional adoption guide should be documented separately.

---

## 18. Architecture Decision Records

Create ADRs for high-impact decisions, such as:

- Package boundaries and whether a capability belongs in an existing package or a new one.
- Auth provider contract and source-of-truth semantics.
- Hub IAM integration and permission context ownership.
- Role/permission union, wildcard, and deny precedence.
- App-owned versus Hub-owned/hybrid menu behavior.
- Scope of common database contracts.
- Supabase and Mongoose adapter boundaries.
- Optional policy-engine dependencies.
- Nuxt auto-import and middleware defaults.
- Breaking API or dependency changes.

Each ADR should include:

- Status and date.
- Context and verified evidence.
- Options considered.
- Decision and rationale.
- Consequences and migration impact.
- Open questions, if any.

Do not silently make irreversible architectural decisions.

### 18.1 Open decisions

Decisions already taken (with the commit that proves them) are not listed. These
are the ones that still need an owner:

| # | Question | Evidence | Recommendation | State |
|---|---|---|---|---|
| D1 | Does any app need RBAC without the hub? | all four apps install `tm-hub-client`; the hub is the identity provider | no local RBAC until an app actually lacks a hub | open |
| D2 | Does the hub token carry `tenantId`? | `HubAuthUser`/`HubMe` have `appId`, `roles`, `permissions`, `allowedRoutes`; a Tenants API exists | keep `tenantId` optional and out of the evaluator | open — needs a hub read |
| D3 | Should `tm-hub-client` import its alias table from `tm-core` instead of copying it? | the two tables are identical today; the SDK has no dependency on `tm-core` | leave the copy for now; a `tm-core` dependency on a public SDK is a major-version conversation. Add a parity test before trusting it | open |
| D4 | Keep "a group ignores its own `requiredPermission`"? | shipped, now documented, pinned by `tree-menu.test.mjs` | keep it as the default; a `respectGroupPermission` option is additive and can wait for a caller who needs it | open (behaviour documented, option deferred) |
| D5 | Where does a `VerifiedPrincipal` helper live? | `tm-hub-client` exposes `auth.introspect` and `auth.jwks` | a separate package/subpath, never inside the Control Plane SDK | open |
| D6 | Add `./client` / `./server` subpaths? | only `tm-cut-core` has subpaths today | only when a package genuinely contains server-only code | open |
| D7 | Is `useMenuTree` public enough? | **resolved**: the generated barrel exports it; verified by import | no change needed | closed |
| D8 | Add `lint`, or drop it from the gate? | no package has a lint script; `.github/workflows/ci.yml` does not call one | lint stays out of the gate; the gate is typecheck + build + test + pack:verify + the tm-cut-core boundary check | closed (dropped from the gate) |
| D9 | Put a secret-in-tarball check in CI? | `docs/security-review.md` §1 has the command | **partly done**: `pnpm pack:verify` now inspects tarball contents and entry points, but it does not grep for secret patterns. Add the grep | open (partial) |

---

## 19. Required final implementation report

At completion, produce a report containing:

1. Baseline branch/commit and working-tree state.
2. Audit findings with source paths and verified symbols.
3. Existing capabilities reused.
4. Packages/files changed and why.
5. New/changed public APIs and configuration examples.
6. Implemented, partial, deferred, and unsupported capabilities.
7. Security boundaries and remaining risks.
8. Exact test/build/pack commands and their real results.
9. Example application verification.
10. Documentation created/updated.
11. Compatibility/deprecation notes.
12. Migration guidance, if applicable.
13. Owner decisions and blockers.
14. Recommended next phase.

Never report tests as passing unless the command actually ran and succeeded. Distinguish workspace tests from external-service integration tests.

---

## 20. Acceptance criteria

The work is acceptable when:

- `tm-platform` remains a maintainable modular npm monorepo.
- Existing package lifecycle, build, versioning, and publishing conventions are preserved.
- Consumers can independently adopt authentication, RBAC, navigation, database adapters, Nuxt integration, and optional admin UI.
- Hub integration reuses `tm-hub-client`; Hub is not hard-coded into framework-neutral core.
- Authentication and database choices are independent.
- App-owned navigation works without requiring Hub.
- Permission filtering is consistent, typed, and default-deny for protected content.
- Server/API authorization is independent of client UI state.
- Existing `tm-core`, `tm-ui`, `tm-mongo`, and `tm-hub-client` functionality is reused and remains compatible.
- Configuration is typed, validated, documented, and has deterministic precedence.
- Provider capabilities and unsupported operations are explicit.
- Server-only credentials and dependencies cannot leak into client bundles.
- Database abstractions preserve native provider capabilities.
- Optional admin UI is customizable and not mandatory.
- Tests prove real behavior, including denied and failure cases.
- Runnable examples demonstrate supported combinations.
- Documentation accurately reflects implemented behavior.
- No changes are made to `tm-hub` or consumer applications.

Which of those hold today, and which do not:

| Criterion | Holds? | Evidence or gap |
|---|---|---|
| Modular monorepo, lifecycle preserved | yes | 9 packages, changesets, `release.mjs`, `pin-apps.mjs` |
| Independent adoption per capability | partly | RBAC, navigation and the release gate are adoptable; auth, db and Nuxt integration are not separate units yet |
| Hub reused, not hard-coded into core | yes | `tm-core` has zero runtime dependencies; only apps call `tm-hub-client` |
| Auth and database independent | yes | no package couples them; `docs/database/README.md` |
| App-owned navigation without Hub | yes for the hub; **no** for satellites | `tm-tools`/`tm-studio` fetch `GET /api/v1/apps/:appId/routes`; `tm-trading` fetches `GET /api/v1/auth/routes` |
| Filtering consistent, typed, default-deny | yes | one evaluator, 24 authorization assertions, shared by four apps |
| Server authorization independent of UI | yes | four server entry points delegate to the same decision; `docs/rbac.md` |
| Existing packages reused | yes | `filterMenuTree`, `useMenuTree`, `tm-mongo`, `tm-hub-client` unchanged in shape |
| Config typed, validated, deterministic | **no** | documented precedence exists; no shared schema or boot validation |
| Provider capabilities explicit | yes | each doc names what is not built |
| Server-only code cannot reach the client bundle | partly | peers and layering enforce it; no automated bundle grep (D9) |
| DB abstractions preserve native capability | n/a | no abstraction exists to violate it |
| Admin UI optional, not mandatory | yes | `tm-ui` is primitives only; nothing forces adoption |
| Tests prove allowed and denied cases | yes | alias/root/cross-app deny cases asserted |
| Runnable examples for supported combinations | **no** | one example, AI only |
| Docs match behaviour | yes | this round wrote 13 measured pages in place of planned ones |
| No consumer app modified outside the plan | yes | only the 4 apps the RBAC phases required |

Two of these are honest gaps, not oversights: config validation and an example
covering auth/RBAC. Neither is worth faking with a placeholder.

---

## 21. Instructions to the AI coding agent

1. Start with Phase 0. Do not begin a broad implementation before presenting the audit and proposed plan.
2. Check branch, commit, and working tree. Protect all pre-existing uncommitted work.
3. Work only inside `tm-platform`.
4. Read current source and tests. Do not rely on package names, old summaries, or assumptions.
5. Reuse existing APIs and implementations wherever possible.
6. Do not duplicate `tm-hub-client` or `tm-mongo` responsibilities.
7. Keep changes small, reviewable, and phase-based.
8. Add tests and update docs in the same phase as the implementation.
9. Do not add dependencies without documenting the need, alternatives, and runtime/bundle impact.
10. Do not expose secrets or copy production credentials into examples, logs, fixtures, or documentation.
11. If a requirement is ambiguous, choose a reversible default only when safe; otherwise record an owner decision.
12. Do not implement speculative providers or feature flags without working behavior and tests.
13. Keep application-specific business logic and schemas in consumer apps.
14. Run the relevant checks after every phase and record exact output.
15. Report blockers honestly. Do not mark incomplete work as complete.

**Priority:** build a reusable, configurable foundation that reduces duplicated code across applications while preserving each application's freedom to choose its own architecture. The platform should make customization easier—not create a new framework that every app must fight against.
