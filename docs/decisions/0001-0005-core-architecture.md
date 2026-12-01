# Core Architecture Decisions (ADR-0001 to ADR-0005)

## ADR-0001: Provider Package Boundaries

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Many AI providers speak the OpenAI-compatible wire protocol and many storage providers speak S3. Creating one npm package per brand would bloat dependencies and maintenance.
- **Options**: (A) One package per brand; (B) Protocol-first adapter packages (`tm-storage-s3`, `tm-ai-client` adapters) plus catalog presets.
- **Decision**: Adopt **Option B (Protocol-first)**. Share one driver per protocol family and expose branded presets in the catalog. Dedicated packages are created only when wire semantics, auth signing, or SDKs differ materially (e.g., `tm-storage-supabase`, `tm-storage-local`, `anthropicAdapter`).
- **Rationale**: Minimizes bundle size and dependency churn while supporting dozens of providers.
- **Evidence**: `packages/tm-ai-client/src/config/providers.ts` already models 18+ presets over `openai-compatible` and `anthropic` families.
- **Consequences**: Adding a new S3-compatible or OpenAI-compatible brand requires only a catalog preset + conformance verification, not a new npm package.
- **Migration**: Existing `AI_PROVIDERS` keys remain unchanged.
- **Revisit criteria**: A provider introduces proprietary non-compatible auth or streaming semantics that cannot be expressed via adapter hooks.

---

## ADR-0002: Registry Metadata vs Executable Adapter Registration

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Browser UIs need to list provider metadata, config schemas, and capability flags without importing Node-only SDKs or executable server factories.
- **Options**: (A) Store executable `create()` factories directly inside catalog descriptors; (B) Separate serializable `ProviderDescriptor` metadata from runtime `ProviderAdapterFactory` registration.
- **Decision**: Adopt **Option B**. Catalog metadata is pure, JSON-serializable, and browser-safe; executable adapter factories are registered separately on the server/runtime registry.
- **Rationale**: Prevents server SDKs and secrets from leaking into client bundles and enables database/API serialization of provider definitions.
- **Evidence**: `packages/tm-ui` must remain transport-agnostic and free of Node/server SDKs (`docs/audits/package-boundary-map.md`).
- **Consequences**: UI pickers can render forms from `ProviderDescriptor` schemas while server runtimes resolve the matching protocol factory by `protocol` / `providerId`.
- **Migration**: Additive; existing `AI_PROVIDERS` entries map cleanly to serializable descriptors.
- **Revisit criteria**: Never store executable code in DB rows; revisit only if edge runtimes require a different bundling split.

---

## ADR-0003: Credentials and SecretResolver Contract

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: `tm-ai-client` currently mixes `localStorage` + WebCrypto `secretBox` with server-side Mongo/Supabase stores.
- **Options**: (A) Platform implements its own universal vault; (B) Platform defines a `SecretResolver` interface and delegates actual secret storage to the host environment (env vars, KMS, OS keychain, encrypted server DB).
- **Decision**: Adopt **Option B**. Platform provides `SecretResolver` (`resolve(ref, context)`) and redaction utilities; secrets are never returned to UI or persisted in `localStorage` by default.
- **Rationale**: WebCrypto with a co-located key is not a secure vault; server credentials must stay in trusted server/main-process boundaries.
- **Evidence**: `packages/tm-ai-client/src/config/secretBox.ts` and `docs/audits/package-boundary-map.md`.
- **Consequences**: All adapters accept resolved credentials in trusted server/main runtimes; UI receives only masked/write-only fields and opaque connection IDs.
- **Migration**: Keep `sealSecret`/`openSecret` exported for backward compatibility with explicit security caveats in docs.
- **Revisit criteria**: If a dedicated OS-keychain or KMS helper package is extracted later.

---

## ADR-0004: Auth Authority and Session Semantics

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Consumer apps must run authentication without requiring `tm-hub`, while still supporting `tm-hub-client` as an optional adapter.
- **Options**: (A) Require `tm-hub-client` for all auth; (B) Define standalone `AuthProvider` contracts in `tm-auth` with app-owned JWT/session and Supabase Auth adapters, plus an optional Hub adapter.
- **Decision**: Adopt **Option B**. `tm-auth` defines normalized `AuthUser`, `AuthSession`, `AuthState`, `AuthCapabilities`, and `AuthError`. Server routes verify sessions independently per request (no global mutable session).
- **Rationale**: Enforces standalone-first architecture and SSR request isolation.
- **Evidence**: `tm-hub-client` (`1.2.3`) already implements Hub auth; no standalone auth contract exists yet.
- **Consequences**: Apps can switch between app-owned JWT, Supabase Auth, and Hub Auth via configuration without rewriting business logic.
- **Migration**: Existing Hub-only apps keep using `tm-hub-client` directly until they opt into `tm-auth`.
- **Revisit criteria**: When adding P2 OIDC/Firebase adapters.

---

## ADR-0005: RBAC Role Combination, Wildcard, Cross-App, and Tenant Semantics

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: `tm-core/src/rbac/index.ts` already provides `grantsCapability`, `hasCapability`, `isRootClaims`, `canAccessApp`, and `LEGACY_PERMISSION_ALIASES`, while `tm-hub-client` holds a private copy.
- **Options**: (A) Replace `tm-core` RBAC with CASL/ABAC; (B) Preserve and standardize `tm-core` permission-first evaluator, clarify multi-role union, tenant/resource scope, and default-deny server enforcement.
- **Decision**: Adopt **Option B**.
  - **Multiple roles**: Union of granted permissions (explicit deny rules, if added later, take precedence).
  - **Wildcard**: `*` grants all capabilities within scope; module-level wildcards only if explicitly documented.
  - **Unknown/missing claims**: Default-deny (`false`).
  - **Root**: `role === 'root'` or `roles.includes('root')` or `permissions.includes('*')` bypasses capability checks within authorized scope.
  - **Cross-app & Tenant**: `appId` and `tenantId` must match verified server context unless explicit cross-app/root grant exists.
- **Rationale**: Preserves compatibility across 60+ existing consumer sites while eliminating drift between `tm-core` and `tm-hub-client`.
- **Evidence**: `packages/tm-core/src/rbac/index.ts` and `tests/rbac.test.mjs` / `tests/authorization.test.mjs`.
- **Consequences**: Server middleware and UI menu filtering share one evaluator; UI visibility never substitutes for server enforcement.
- **Migration**: Reconcile `tm-hub-client` internal copy with `tm-core` in Phase 2 via regression tests.
- **Revisit criteria**: If a consumer app requires row-level ABAC query predicates.
