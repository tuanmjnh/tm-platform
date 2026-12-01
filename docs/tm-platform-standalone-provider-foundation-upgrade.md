# TM Platform — Standalone Provider Foundation & Full Ecosystem Upgrade

> **Implementation specification for AI coding agents**  
> Target repository: `https://github.com/tuanmjnh/tm-platform.git`  
> Architectural reference only: `https://github.com/tuanmjnh/tm-hub.git`  
> Scope: upgrade `tm-platform` only. Do not modify `tm-hub` or consumer applications unless the owner explicitly authorizes a separate change.  
> Architecture decision: **Standalone-first · Provider-first · Modular · Hub-optional**.

---

## 0. Mission and final outcome

Upgrade `tm-platform` from a collection of shared libraries into a reusable application foundation. A new application must be able to install only the required npm packages, select/configure providers, and use stable APIs without implementing its own copies of authentication, authorization, AI connections, object storage, provider configuration, or common integration logic.

The foundation must work in two equally supported modes:

1. **Standalone mode** — the consumer app owns its identity source, users/roles/permissions, database, AI connections, storage credentials, and runtime configuration. It does not require `tm-hub` or any Hub network access.
2. **Hub-managed mode** — the same platform contracts can use optional `tm-hub-client` adapters for centralized IAM, AI relay, Storage Gateway, Remote Config, and other Hub services.

The consumer app should not need to rewrite business logic when switching from a standalone provider to a Hub-managed provider. Provider-specific capabilities must remain visible instead of being silently flattened into a lowest-common-denominator API.

### Definition of success

A clean sample application, created inside the repository or a dedicated example workspace, can:

- install the published/local platform npm packages;
- configure an auth provider and retrieve a normalized session/user;
- evaluate permissions and enforce them on both client and server;
- define its own permission catalog and application-owned navigation tree;
- connect to at least one S3-compatible storage provider and one non-S3 storage provider;
- connect to native AI protocols, OpenAI-compatible services, and a local AI endpoint;
- use model discovery and capability-aware model selection;
- support a remote local AI service when the app is deployed on Vercel or another cloud platform;
- register a custom provider without editing platform source;
- run a provider connection test and health check;
- run without `tm-hub` and prove that no Hub import, URL, credential, or network request is required;
- optionally switch selected modules to Hub adapters by configuration;
- understand each package from its own README and linked package guide, without needing to infer undocumented behavior from source code.

**Do not claim full completion merely because package names, provider labels, TypeScript interfaces, or mock tests exist. A provider is complete only when its real adapter, validation, error handling, capability declaration, tests, documentation, and packaging are implemented.**

---

## 1. Scope, constraints, and working rules

### In scope

- Audit and evolution of current `tm-platform` packages and workspace tooling.
- Provider contracts, provider registry/catalog, typed configuration, adapters, capability negotiation, connection testing, errors, credential boundaries, health checks, and lifecycle.
- Auth, RBAC/authorization, navigation helpers, storage, AI, database integration, Nuxt integration, optional admin building blocks, documentation, tests, release tooling, and examples.
- Deployment patterns for local development, self-hosted services, Vercel, and remote/local AI endpoints.

### Out of scope

- Do not redesign or migrate `tm-hub` in this project.
- Do not change business logic, routes, schemas, or deployment of `tm-tools`, `tm-studio`, `tm-websites`, `tm-trading`, `tm-socialhub`, or other consumer apps.
- Do not make Hub mandatory for standalone mode.
- Do not introduce a universal ORM that hides meaningful differences between MongoDB, PostgreSQL, and object storage.
- Do not promise every provider-specific feature through one fake universal API.
- Do not implement every AI task (chat, image, audio, video, embeddings, reranking, moderation, training, etc.) in one giant client. Use explicit capability/task surfaces and phase delivery.
- Do not commit live API keys, tunnel tokens, cloud credentials, real customer data, or production secrets.
- Do not rewrite existing packages wholesale before understanding their APIs and tests.

### Hard repository boundary

Only modify `tuanmjnh/tm-platform`. Read `tm-hub` as a read-only contract/reference repository. If an actual Hub contract gap is discovered, document it in an integration-gap report; do not patch Hub in this task.

### Mandatory implementation behavior

1. Inspect the current branch, commit, worktree, package manager, manifests, scripts, tests, release configuration, and current published package metadata before changes.
2. Preserve uncommitted work. Never reset, force-push, delete branches, or overwrite owner changes.
3. Audit current source and exports; do not trust old docs or package names as proof of behavior.
4. Reuse current implementations where correct. Extend compatibly rather than recreating equivalent utilities.
5. Design contracts before writing provider adapters.
6. Implement in small phases. Every phase must include code, tests, docs, and a verifiable report.
7. Keep server-only dependencies and secrets out of browser bundles.
8. Record evidence: source paths, symbols, test names, command output, package versions, and unresolved risks.
9. Never label unimplemented provider entries as supported.
10. If an owner decision is required, propose a reversible default, record it in ADR format, and continue with the safe default unless it would cause an irreversible or security-sensitive change.

---

## 2. Baseline to re-verify before implementation

The following package areas were identified in the previous repository review. Re-check their current existence, version, source, exports, tests, and publication status before relying on this list:

- `@tuanmjnh/tm-types`
- `@tuanmjnh/tm-validators`
- `@tuanmjnh/tm-utils`
- `@tuanmjnh/tm-core`
- `@tuanmjnh/tm-ai-client`
- `@tuanmjnh/tm-hub-client`
- `@tuanmjnh/tm-cut-core`
- `@tuanmjnh/tm-mongo`
- `@tuanmjnh/tm-ui`

Previous review observations to explicitly re-check, not blindly assume:

- `tm-core` already contains useful RBAC/permission/menu helpers; preserve and test them.
- `tm-ai-client` already has useful AI client/provider configuration functionality; evolve it rather than creating a second AI client.
- `tm-hub-client` is a Hub SDK and must remain optional. It is not a standalone Auth, AI, or Storage driver.
- `tm-mongo` already covers MongoDB connection lifecycle/pooling; do not duplicate that work.
- a previous dependency review observed a potential `tm-ui` peer dependency range mismatch against `tm-core`; confirm current manifests and fix with a compatible release if still present.
- a previous CI review observed missing lint and secret-scanning gates; inspect current CI, then add appropriate checks if still missing.
- previously discussed packages such as `tm-auth`, `tm-storage`, `tm-db-supabase`, `tm-db-mongo`, and `tm-nuxt` were candidate additions, not proof that they currently exist.

Record current facts in `docs/audits/standalone-foundation-baseline.md` with the actual current commit SHA and date.

---

## 3. Core architecture principles

### 3.1 Standalone-first, Hub-optional

Each capability must have a standalone contract and at least one standalone implementation before a Hub adapter is treated as the default. Hub adapters are optional integrations and must be installed/imported explicitly.

### 3.2 Protocol-first provider design

Separate:

- **Provider identity/profile**: display name, id, website, category, docs URL, defaults, model/storage metadata.
- **Protocol/driver**: native API, OpenAI-compatible, Anthropic Messages, S3, GCS, Azure Blob, Supabase Storage, Firebase Storage, local filesystem, etc.
- **Adapter**: implementation of the platform contract for one protocol or provider-specific behavior.
- **Capabilities**: features that the adapter can actually support for the configured endpoint/version/credential set.
- **Configuration schema**: validated, typed config and secret fields.

A provider brand must not automatically imply a dedicated npm package. Several providers may share one protocol adapter with different catalog presets. Create a dedicated adapter only when API semantics, auth, signing, request shape, or feature support genuinely differs.

### 3.3 Modular dependencies

Consumers can install only what they need. The umbrella package is a convenience layer, not a reason to force every provider SDK into every app.

### 3.4 Explicit capability contracts

Never fake support. If a provider lacks multipart upload, audio generation, tool calling, signed URLs, or another capability, expose `false`/unsupported and return a normalized `UnsupportedCapabilityError` where appropriate.

### 3.5 Server/client separation

- Browser-safe packages must not import Node-only SDKs or server secrets.
- Server-only adapters must have explicit server entrypoints/subpaths and package conditions where applicable.
- No provider secret may enter `runtimeConfig.public`, Vite client env, browser storage, generated HTML, source maps, or renderer bundles.
- Electron apps must keep privileged credentials and provider calls in the main process or a trusted local service; expose narrow IPC contracts to renderer.

### 3.6 Business ownership remains with the app

Apps own business entities, schemas, menu definitions, tenant-specific fields, workflow rules, and deployment policy. Platform provides reusable infrastructure, primitives, and adapters.

---

## 4. Target package architecture

First inspect current package boundaries. The names below are proposed boundaries, not permission to split packages unnecessarily. Prefer additive subpath exports or existing package expansion where that is simpler and safer.

### 4.1 Foundation packages

| Package | Responsibility | Notes |
|---|---|---|
| `tm-types` | Shared public types/DTOs | No runtime provider dependency |
| `tm-validators` | Reusable schemas and config validation | Avoid importing server SDKs |
| `tm-utils` | Small generic utilities | No duplicated domain logic |
| `tm-core` | Core contracts/helpers, existing RBAC/menu primitives | Keep framework-neutral |
| `tm-platform` | Optional umbrella/facade | Convenient exports/presets; avoid pulling every driver into browser bundle |

### 4.2 Capability packages

| Proposed package | Responsibility |
|---|---|
| `tm-auth` | Auth provider contract, session/user normalization, auth lifecycle, client-safe interfaces |
| `tm-rbac` | Optional dedicated authorization package if current `tm-core` cannot cleanly own the expanded surface; otherwise expose stable `tm-core/rbac` subpath |
| `tm-storage` | Object storage contracts, registry, capability model, unified file operations |
| `tm-ai-client` | Evolve existing package: AI protocols, normalized calls, model catalog/discovery, provider registry |
| `tm-db` | Minimal database contracts/capability metadata only where useful |
| `tm-nuxt` | Optional Nuxt module/plugins/composables/middleware integration |
| `tm-admin` or `tm-admin-ui` | Optional administration building blocks; do not force UI into server/core packages |
| `tm-provider-testing` | Reusable provider conformance helpers/test kit if valuable |
| `tm-remote-agent` | Optional later package for outbound-connected local provider agents; separate from initial provider MVP |

### 4.3 Optional adapter packages (group by protocol first)

Potential package families:

- AI: `tm-ai-openai`, `tm-ai-anthropic`, `tm-ai-google`, `tm-ai-openai-compatible`, `tm-ai-bedrock`, `tm-ai-vertex`, `tm-ai-azure`.
- Storage: `tm-storage-s3`, `tm-storage-supabase`, `tm-storage-firebase`, `tm-storage-gcs`, `tm-storage-azure`, `tm-storage-local`, `tm-storage-storj` where native API requires it.
- Auth: `tm-auth-supabase`, `tm-auth-hub`, `tm-auth-firebase`, `tm-auth-authjs`/OIDC adapter only if an actual integration is implemented and maintained.
- Database: reuse `tm-mongo`; add narrow adapters only when there are stable implementations and testable value.

Do not create one tiny package for every S3-compatible brand or every OpenAI-compatible endpoint. Prefer a shared driver and branded catalog presets.

### 4.4 Dependency rules

- `tm-types`, `tm-utils`, core contracts: no provider SDK dependency.
- `tm-ai-client` and `tm-storage`: depend on contracts and standard platform utilities only.
- concrete adapters depend on their protocol SDK as a dependency or optional peer dependency according to the actual package design.
- `tm-hub-client` is only imported by Hub adapters/integration package or explicit Hub subpath.
- UI package must not import server-only credentials, Node storage SDKs, or backend database clients.
- `tm-platform` umbrella may re-export core contracts but should not silently pull large native SDKs into browser builds. Document install choices clearly.
- Keep `tm-cut-core` domain-specific; do not make general packages depend on it.
- Avoid circular dependencies. Add dependency graph checks.

---

## 5. Provider Registry and configuration foundation

Build a shared provider framework for AI, Storage, Auth, Notifications, and any later category without turning it into an over-generalized plugin engine.

### 5.1 Provider descriptor

The exact type names may adapt to existing conventions, but each provider descriptor should support:

```ts
export interface ProviderDescriptor<TConfig = unknown> {
  id: string
  category: 'ai' | 'storage' | 'auth' | 'database' | 'notification'
  name: string
  description?: string
  website?: string
  docsUrl?: string
  protocol: string
  configSchema: unknown // strongly typed schema in implementation
  capabilities: Record<string, boolean | 'conditional'>
  maturity: 'stable' | 'beta' | 'experimental' | 'deprecated'
  create(config: TConfig, context: ProviderContext): Promise<unknown> | unknown
}
```

This is a conceptual contract. Replace `unknown` with safe generics and concrete public interfaces before release. Do not expose arbitrary functions in serializable catalog records; keep factory registration separate from metadata.

### 5.2 Registry requirements

- Unique, stable provider IDs.
- Register/unregister/list/get/resolve operations.
- Prevent duplicate IDs unless explicit replacement is authorized.
- Track protocol and adapter version.
- Separate metadata catalog from loaded adapter implementation.
- Support tree-shakable explicit registration and optional built-in presets.
- Allow app-level custom providers without forking platform.
- Support provider aliases/deprecation mappings with migration warnings.
- Validate that selected provider has a registered adapter.
- Never silently fallback to a different provider when credentials, capabilities, or availability fail.

Suggested API surface (illustrative; align with repository style):

```ts
const platform = createPlatform({ /* app config */ })
platform.ai.registerProvider(myAIProvider)
platform.storage.registerProvider(myStorageProvider)
platform.ai.providers.list()
platform.storage.providers.get('cloudflare-r2')
```

### 5.3 Configuration precedence

Document and test a single deterministic precedence order. Recommended default:

1. Built-in safe defaults.
2. Deployment/server environment configuration.
3. App-level static/runtime config.
4. Workspace/tenant configuration from a trusted backend store.
5. User preferences (only non-secret choices).
6. Per-request/task overrides (allowlisted fields only).

A lower-trust layer must not override credentials or security policy from a higher-trust layer. Never merge secrets into client-readable configuration. Explicitly define which configuration sources are supported in browser, Node, Nuxt SSR, serverless, and Electron.

### 5.4 Credentials and secret store boundary

Platform may define a `SecretResolver` interface but must not claim to be a secure vault by itself. App/backend chooses the actual secret store (environment variables, cloud secret manager, Vault, encrypted database with separately protected key, OS keychain, etc.).

- Secret fields must be marked in schemas and redacted in logs/errors/UI.
- Never persist secrets in localStorage by default.
- WebCrypto encryption with a key stored beside ciphertext is not a vault and must not be represented as strong protection.
- Client must receive opaque connection IDs or constrained public configuration, never long-lived provider keys.
- Credentials are resolved only in the trusted server process or an explicitly trusted local desktop process.
- Support key rotation without requiring code changes.
- Redact Authorization, API keys, signed URLs, session tokens, tunnel tokens, and sensitive headers from telemetry.

### 5.5 Common lifecycle and health

Where appropriate, adapters should support:

- `validateConfig()`
- `create()` / `dispose()`
- `testConnection()`
- `healthCheck()`
- `getCapabilities()`
- normalized diagnostics without secrets
- timeout/abort support
- structured error mapping

Not every provider supports every operation. Capability declarations must reflect reality.

---

## 6. Auth foundation

### 6.1 Objective

An app must be able to use authentication without TM Hub. Hub Auth is one optional provider, not the identity abstraction itself.

### 6.2 Provider categories to support

| Provider | Integration approach | Initial priority |
|---|---|---|
| App-owned/custom session/JWT | Contract/custom adapter with explicit verification contract | P0 |
| Supabase Auth | Native adapter | P0/P1 |
| TM Hub Auth | Optional `tm-hub-client` adapter | P1 |
| Firebase Auth | Native adapter if justified by consumers | P2 |
| OIDC/OAuth provider | Standards-based adapter/integration, avoid duplicating protocol implementation | P2 |
| Auth.js / external identity broker | Adapter only after source/API compatibility audit | P2 |
| Local development identity | Explicit dev-only provider, disabled in production | P2 |

Do not implement custom password hashing, OAuth, WebAuthn, or JWT algorithms from scratch. Use maintained libraries/providers. For custom JWT verification, require an explicit algorithm/issuer/audience/key-rotation policy and use a maintained verifier.

### 6.3 Normalized contracts

Define normalized types for:

- `AuthUser`: stable user ID, provider/issuer, optional email/name/avatar, claims metadata.
- `AuthSession`: normalized user, expiration, issued-at, refresh capability/state; do not expose raw tokens to arbitrary UI components.
- `AuthState`: `loading | authenticated | unauthenticated | refreshing | error` where applicable.
- `AuthProvider`: sign-in methods it supports, sign-out, session retrieval, refresh, subscription/listener, callback handling if supported, dispose.
- `AuthCapabilities`: password, OAuth, magic link, MFA, passkey, refresh, revoke sessions, etc.
- `AuthError`: normalized code, safe message, retryability, cause hidden from public serialization.

Use capability-based optional methods rather than pretending every provider supports every flow.

### 6.4 Required behavior

- No duplicate auth listeners after hot reload/navigation.
- Cleanup subscriptions and timers.
- Prevent stale concurrent refresh races where provider semantics allow.
- Handle expired sessions, invalid credentials, network outage, provider outage, and refresh failure distinctly.
- No silent authenticated state when verification fails.
- No long-lived secret in localStorage by default.
- SSR request isolation: no global mutable user/session shared across requests.
- Server routes must derive user/session from verified trusted context, not client-supplied `userId` or role fields.

### 6.5 Supabase-specific requirements

- Support public browser client only with publishable/anon key and RLS.
- Service-role/admin client is server-only and must never appear in public runtime config or browser bundles.
- Keep Supabase Auth and database authorization separate concepts.
- Document RLS requirements, cookie/session strategy for SSR, refresh lifecycle, redirect/callback URLs, and multi-tenant boundaries.
- Add tests proving service-role code cannot be imported from client entrypoints.

### 6.6 Hub adapter requirements

- Reuse `tm-hub-client` contracts and implementation.
- Do not re-implement Hub token exchange, session management, or API endpoints in `tm-auth`.
- Make Hub adapter an opt-in adapter with explicit Hub base URL/app credentials configuration.
- Document that `tm-hub-client` is required only for Hub mode.

---

## 7. RBAC and authorization foundation

### 7.1 Preserve existing evaluator

Audit current `tm-core` RBAC exports and tests. Preserve useful helpers such as permission/capability checks, wildcard logic, app-scope checks, permission flattening, route access calculation, and menu filtering. Resolve inconsistencies between `tm-core` and `tm-hub-client` only after documenting the intended semantics and adding regression tests.

### 7.2 Authorization layers

Separate four distinct decisions:

1. UI visibility (whether to render a button/menu item).
2. Client route access (UX navigation guard).
3. Server/API authorization (mandatory enforcement).
4. Resource/record authorization (whether this user may access this specific record/tenant/object).

A hidden menu or disabled button is not security. Every protected mutation and data read must be authorized on a trusted server/backend boundary or an equivalent trusted local boundary.

### 7.3 Permission model

Use permission-first checks; avoid hard-coded role names such as `role === 'admin'` in consumer apps.

Example permission names:

- `users.read`, `users.create`, `users.update`, `users.delete`
- `roles.read`, `roles.assign`, `permissions.manage`
- `storage.files.read`, `storage.files.upload`, `storage.files.delete`
- `ai.connections.read`, `ai.connections.manage`, `ai.models.use`
- `settings.read`, `settings.manage`

Roles are permission bundles. The application owns its permission catalog and can define roles/assignments in its own database or use Hub IAM.

### 7.4 Required API capabilities

- `can(permission, context?)`
- `hasAny(permissions, context?)`
- `hasAll(permissions, context?)`
- `require(permission, context?)`
- `resolveAccessContext(principal, source)`
- `filterMenuTree(tree, accessContext)`
- route guard helpers
- server middleware/handler wrappers
- resource policy evaluation (only with a clear, tested model)
- optional audit decision callback

The exact names must be reconciled with existing public API; preserve aliases/deprecations.

### 7.5 Context and scope

Support, where required:

- principal/user ID and issuer;
- app ID;
- tenant/workspace/org ID;
- roles and permissions;
- resource type and resource ID;
- optional policy attributes (ownership, status, project membership).

Never trust appId, tenantId, userId, role list, or permission claims sent directly by a browser without server-side verification. Default-deny protected operations when context is missing, stale, or malformed.

### 7.6 Semantics that must be documented and tested

- multiple roles: union/intersection policy decision, default must be explicit;
- wildcard syntax and scope;
- unknown permission behavior;
- missing claims behavior;
- root/superuser semantics and restrictions;
- cross-app permission semantics;
- tenant isolation;
- deny precedence if explicit deny rules are ever introduced;
- route/menu all-vs-any permission matching;
- legacy aliases and migration.

Do not add ABAC/CASL or a large policy engine unless source evidence and consumer scenarios justify it. If added, document query filtering and server enforcement, not only boolean UI checks.

---

## 8. Navigation foundation

### 8.1 Ownership model

- `app` (default): app owns menu tree, route metadata, labels, icons, ordering.
- `hub`: optional Hub-sourced routes/menu metadata.
- `hybrid`: app owns structure and Hub can contribute policy/visibility metadata where supported.

Menu ownership must be independent of identity provider selection.

### 8.2 Serializable menu contract

Support stable ID, label/i18n key, icon name, route/path, external URL, group/order, children, required permissions (`all`/`any`), public/disabled flags, feature flag, badge metadata, and app-owned metadata. Keep arbitrary Vue components and callback functions out of serialized data.

### 8.3 Resolver behavior

- Recursive non-mutating filtering.
- Parent remains visible when it has a visible child, unless explicitly configured otherwise.
- Empty group removal is configurable.
- Deterministic sorting.
- Preserve unknown app metadata.
- Validate external URLs and restrict dangerous protocols.
- Expose loading/error/empty states.
- Do not treat a menu result as server authorization.
- Reactive updates when session/access context changes.

### 8.4 Compatibility

Audit current `filterMenuTree`, route helpers, and `tm-ui` menu composables. Keep current exports stable and consolidate implementation instead of creating competing menu engines.

---

## 9. Storage Provider Catalog and implementation

### 9.1 Goal

A consumer app should use one file/object API while selecting among compatible object storage providers. The catalog should cover common hosted, S3-compatible, native cloud, managed upload, and local development options.

The catalog list below is a **target coverage plan**, not a claim that every driver currently exists. Provider availability, API terms, SDKs, auth requirements, feature limits, and brand names must be re-verified from official documentation before marking an adapter stable.

### 9.2 Target storage catalog

#### S3-compatible protocol family — shared driver plus provider presets

- Amazon S3
- Cloudflare R2
- MinIO (self-hosted)
- Wasabi
- Backblaze B2 S3-compatible endpoint
- DigitalOcean Spaces
- Vultr Object Storage
- Hetzner Object Storage
- Linode/Akamai Object Storage
- Filebase S3-compatible endpoint (where applicable)
- Other custom S3-compatible endpoints

Do not build a unique SDK adapter per brand when endpoint, region, credential, path-style, signing, and API semantics are compatible. Add provider presets and explicit exceptions.

#### Native object storage drivers

- Google Cloud Storage
- Azure Blob Storage
- Supabase Storage
- Firebase Storage
- Backblaze B2 native API only if required beyond its S3 interface
- Storj native integration if not adequately supported by an S3 gateway
- Oracle Cloud Infrastructure Object Storage if a concrete consumer requirement justifies it

#### Managed upload services / special integrations

- UploadThing or comparable managed upload service only through its supported server integration model.
- Any additional managed upload product must be reviewed for server callbacks, signed upload flow, webhook verification, and terms.

#### Development/local

- Local filesystem adapter (server-only; never expose arbitrary filesystem paths to a browser).
- In-memory fake adapter for tests only.

### 9.3 Package boundary

`tm-storage` should contain contracts, registry, capability types, normalized errors, and provider-independent operations. Concrete cloud SDKs belong in optional adapters or server-only subpaths.

Potential adapter families:

- `tm-storage-s3` — S3-compatible driver and branded endpoint presets.
- `tm-storage-supabase`.
- `tm-storage-firebase`.
- `tm-storage-gcs`.
- `tm-storage-azure`.
- `tm-storage-local` (server-only).
- `tm-storage-storj` only when a native driver is needed.

Avoid splitting each S3-compatible brand into its own package unless there is a real independent implementation.

### 9.4 Unified storage API

Design stable API operations such as:

- `upload` / `putObject`
- `download` / `getObject` / stream
- `delete`
- `list`
- `stat` / `head`
- `exists`
- `getSignedUrl` (download)
- `getUploadUrl` or signed upload grants
- `copy` / `move` where supported
- `createFolder` as a logical prefix operation where folders are virtual
- multipart upload: create/part/complete/abort where supported
- metadata, content type, cache-control, tags where supported
- connection test and health check
- bucket/container management only when adapter supports it

Exact names must follow existing style and use typed input/output. Do not make simple upload dependent on multipart support.

### 9.5 Capabilities

At minimum expose explicit flags/metadata for:

- upload/download/delete/list/stat;
- server-side signed URL;
- browser direct upload;
- multipart upload and min/max part constraints;
- streaming;
- copy/move;
- metadata/tags;
- versioning;
- lifecycle management;
- bucket/container operations;
- resumable upload (where truly supported);
- checksums/integrity validation.

For each provider, capabilities may depend on endpoint, configuration, permissions, or SDK version. Mark capability provenance (adapter-known, provider-reported, verified-by-probe, operator-configured) when useful.

### 9.6 Security requirements

- Never send provider secret keys to the browser.
- Prefer backend-issued short-lived signed upload/download grants for browser uploads.
- Validate object key prefixes and tenant ownership server-side.
- Prevent path traversal and unsafe local filesystem access.
- Validate content types and size limits; treat client MIME values as untrusted.
- Verify upload completion where the provider supports it.
- Avoid public buckets by default.
- Do not log signed URLs or credentials.
- Handle SSRF risks for custom endpoint URLs: deny loopback/private/link-local/metadata-service destinations unless the app explicitly opts in from trusted server config; validate redirects and DNS resolution as appropriate.
- Use least-privilege credentials and document bucket policy/RLS requirements.

### 9.7 Hub Storage adapter

`tm-hub-client.storage` remains an optional Hub Gateway integration. Preserve the distinction between Hub Storage Gateway and Media/Cloudinary APIs. Do not duplicate Hub credential management or re-implement its object gateway. Map Hub capabilities honestly; for example, if the current Hub SDK reports multipart unsupported, do not advertise it through the Hub adapter.

---

## 10. AI Provider Catalog and implementation

### 10.1 Goal

Evolve the existing `tm-ai-client` rather than replace it. A new app should use a single typed interface for configured model calls while retaining access to provider-native capabilities when needed.

### 10.2 Catalog architecture

Separate:

1. provider registry/profile;
2. protocol adapter;
3. model catalog metadata;
4. dynamic model discovery;
5. connection configuration/credential resolver;
6. AI task APIs/capability negotiation;
7. optional gateway/observability integration.

A model is not a provider. A gateway is not necessarily the model vendor. Preserve both IDs and origins in metadata.

### 10.3 Target provider catalog

This list defines catalog coverage priorities. Re-check vendor APIs, official names, current support, authentication, model discovery, and protocol details before implementation. Catalog inclusion does not mean a native adapter is required for every entry.

#### Native protocol providers — native adapter when API differs materially

- OpenAI
- Anthropic Claude
- Google Gemini / Google AI API
- Azure OpenAI / Azure AI Foundry endpoints
- AWS Bedrock
- Google Vertex AI
- Cohere
- Mistral AI
- xAI
- DeepSeek
- Perplexity
- AI21
- IBM watsonx
- Oracle Cloud Infrastructure Generative AI
- other verified native APIs requested by applications

#### OpenAI-compatible endpoint presets — common adapter where compatibility is verified

- Groq
- Together AI
- Fireworks AI
- Cerebras
- SambaNova
- DeepInfra
- Novita AI
- Nebius AI
- Hyperbolic
- OpenRouter (also treated as a multi-provider gateway)
- Ollama
- LM Studio
- LocalAI
- vLLM OpenAI-compatible server
- SGLang OpenAI-compatible server
- llama.cpp server where compatibility is supported
- FreeLLMAPI where its current API contract is verified
- OpenCode/local AI endpoints only when the actual endpoint protocol is confirmed
- custom OpenAI-compatible endpoints

Do not claim full compatibility based only on the presence of `/v1`. Verify chat, streaming, tool calls, JSON/structured output, vision, usage metadata, and error behavior independently.

#### Gateways, routers, and observability integrations

- OpenRouter
- LiteLLM Proxy
- Portkey
- Cloudflare AI Gateway
- Vercel AI Gateway
- Helicone where gateway/proxy integration is required
- Requesty or other routing gateway only after official API review

Avoid bundling gateway-specific logic into native model-provider adapters. Track `gatewayProviderId` and `upstreamProvider/model` where available.

#### Local/self-hosted runtimes

- Ollama
- LM Studio
- LocalAI
- vLLM
- SGLang
- llama.cpp server
- custom local OpenAI-compatible server
- FreeLLMAPI as a custom/local provider profile after endpoint contract verification

#### Catalog extensibility

Any user can add a custom provider profile with base URL, API style, auth, headers, model IDs, model capabilities, timeout, retry policy, and optional custom adapter. A provider not yet in the static catalog must remain usable through the generic compatible adapter when appropriate.

### 10.4 AI task surface

Use a capability-based design and phase implementation. Avoid a single overly broad `chat()` method pretending to support every task.

Initial core:

- chat/text generation;
- streaming chat;
- model listing/discovery;
- structured output/JSON mode where supported;
- tool/function calling where supported;
- cancellation/AbortSignal;
- timeouts and bounded retries;
- normalized usage and errors.

Subsequent optional task modules:

- embeddings;
- reranking;
- image generation;
- image/vision input;
- audio transcription (STT);
- speech generation (TTS);
- audio input/output or realtime sessions;
- video understanding/generation where real providers and APIs support it;
- moderation/classification;
- batch jobs/fine-tuning only as separately scoped provider capabilities.

Every task must have a capability contract, explicit input/output schema, streaming/cancellation semantics where applicable, adapter conformance tests, and its own documentation.

### 10.5 Model descriptor

Use a typed descriptor along these lines:

```ts
interface AIModelDescriptor {
  id: string
  providerId: string
  name: string
  displayName?: string
  family?: string
  capabilities: {
    chat?: boolean
    streaming?: boolean
    visionInput?: boolean
    imageGeneration?: boolean
    audioInput?: boolean
    audioOutput?: boolean
    transcription?: boolean
    textToSpeech?: boolean
    videoInput?: boolean
    tools?: boolean
    structuredOutput?: boolean
    embeddings?: boolean
    reranking?: boolean
    moderation?: boolean
  }
  limits?: {
    contextWindow?: number
    maxInputTokens?: number
    maxOutputTokens?: number
  }
  pricing?: {
    inputPerMillionTokens?: number
    outputPerMillionTokens?: number
    currency?: string
    sourceUrl?: string
    updatedAt?: string
  }
  metadata?: Record<string, unknown>
  provenance?: 'static' | 'provider-reported' | 'verified' | 'custom'
  lastVerifiedAt?: string
}
```

This is a target shape, not an instruction to invent model data. Keep pricing optional and timestamped. Dynamic discovery must not overwrite manually curated data without a merge policy.

### 10.6 Model catalog sources

- Static curated catalog bundled with package for baseline/offline use.
- Dynamic provider discovery at runtime using server credentials.
- User-defined custom models.
- Optional external catalog imports only if their license, freshness, and data quality are reviewed.

Show whether a capability is provider-reported, adapter-verified, or manually configured. Do not infer vision/tools/audio merely from model names.

### 10.7 AI errors and execution

Normalize common error classes: authentication, permission, rate limit, quota/billing, invalid model, unsupported capability, timeout, cancellation, network, provider unavailable, invalid request, context overflow, and unknown. Preserve safe provider code/status and correlation ID without exposing secrets or raw sensitive request payloads.

Implement bounded retries only for safe transient failures. Never blindly retry non-idempotent tool actions or billable calls without an explicit policy. Provide AbortSignal support, request timeout, concurrency limits, and optional request hooks with secret redaction.

### 10.8 Hub AI adapter

Reuse `tm-hub-client` AI contracts for the optional Hub relay. Keep app-local direct providers separate from Hub relay. Document different credential ownership, logging, grants, usage attribution, model catalog, streaming constraints, and failure modes. Hub mode must not silently intercept standalone provider calls.

---

## 11. Vercel deployment and localhost/local AI services

### 11.1 Problem statement

When a Nuxt/Node application is deployed on Vercel, `localhost` from a Vercel Function refers to the Function execution environment, not the developer's PC. A cloud function cannot reach `http://localhost:PORT` on a user's workstation merely because FreeLLMAPI is listening there.

Vercel Functions are server-side managed functions that can make requests to reachable external APIs; they run in Vercel-managed infrastructure and are placed in configured regions. See the official Vercel Functions documentation: <https://vercel.com/docs/functions>.

### 11.2 Supported connection patterns

#### Pattern A — secure tunnel to a developer/local machine (development or controlled personal use)

Flow:

`Vercel server route -> HTTPS tunnel hostname -> authenticated tunnel/access layer -> cloudflared/ngrok agent on PC -> FreeLLMAPI localhost endpoint`

Cloudflare Tunnel creates an outbound connection from the local network and maps a hostname to a local service without requiring inbound public ports. Publishing a hostname and protecting it with a separate access policy are distinct steps. Official references:

- <https://developers.cloudflare.com/tunnel/>
- <https://developers.cloudflare.com/tunnel/get-started/>
- <https://developers.cloudflare.com/cloudflare-one/access-controls/applications/>

ngrok is an alternative tunnel; its endpoint policies support authentication methods such as OAuth, JWT, IP restrictions, and mutual TLS depending on endpoint configuration. Official references:

- <https://ngrok.com/docs/gateway/endpoints/http>
- <https://ngrok.com/docs/gateway/traffic-policy/>
- <https://ngrok.com/docs/gateway/traffic-policy/examples/add-authentication>

Requirements:

- Run the tunnel agent on the same machine/network that can reach FreeLLMAPI.
- Map the tunnel upstream to the local API port; do not expose unrelated local services.
- Add an authentication/access policy; HTTPS alone is not authorization.
- Store tunnel/service credentials only in Vercel server environment variables and/or a trusted secret store.
- Vercel server route calls the tunnel URL with server-only authentication headers.
- Never put tunnel token, provider key, or gateway credential into browser JavaScript, public runtime config, localStorage, or client-visible logs.
- Restrict allowed paths, methods, request sizes, model IDs, concurrency, and rate.
- Validate request origin/tenant/user authorization in the Vercel server before proxying.
- Apply timeouts and clear `provider_unavailable`/`timeout` errors when the PC or tunnel is offline.
- Disable public access to the upstream unless intentionally required and protected.
- Do not expose an unauthenticated generic OpenAI proxy to the public internet.

Use this pattern for personal development/testing or a controlled single-owner setup. A PC that is asleep, offline, disconnected, or overloaded is not a reliable production AI server.

#### Pattern B — deploy FreeLLMAPI or an AI gateway on a reachable VPS/server (recommended for reliable production)

Flow:

`Vercel server route -> authenticated HTTPS AI gateway/VPS -> FreeLLMAPI/model runtime`

Use a stable hostname, server-side auth, TLS, rate limiting, resource monitoring, and provider health checks. Keep GPU/inference workloads near the model server. Vercel Function region should be selected with network latency and data location in mind. The VPS/gateway can be private to the application where the hosting network allows it.

#### Pattern C — outbound-connected remote agent (future advanced capability)

A small local agent runs next to FreeLLMAPI and establishes an outbound authenticated connection to a broker/gateway. The cloud app sends a task to the broker; broker routes it over the existing agent connection to the local service. This can avoid publishing a direct local API hostname but requires a continuously available broker, secure device enrollment, per-agent identity, revocation, queueing, backpressure, reconnect policy, request correlation, streaming, and audit. Treat this as a separate optional project/package (for example `tm-remote-agent`), not a hidden dependency of the first Storage/AI milestone.

#### Pattern D — browser directly calls the end user's own local AI (special desktop/local-first use only)

This is not the same as a Vercel server calling the developer's PC. It can be considered for a local-first desktop workflow where the user has explicitly installed and controls a local service. It requires strict origin checks, localhost-service authentication, browser security/CORS review, clear permission UX, and a documented supported-browser matrix. Do not make this the default for a hosted multi-user web app; never expose the user's local AI service to other site users.

### 11.3 Platform API requirements for remote endpoints

AI provider config must support:

- `baseURL` / endpoint URL;
- provider protocol and API version;
- auth strategy (bearer/API key/custom header/OIDC service token/custom signer);
- server-only secret reference, not serialized secret;
- connection timeout and request timeout;
- streaming support and abort behavior;
- retry policy and max concurrency;
- health-check endpoint or a lightweight test request;
- model allowlist and optional task allowlist;
- endpoint trust classification (`local`, `private`, `public`, `managed`);
- optional TLS/certificate policy supported by runtime;
- redacted diagnostics and last connection test result.

Security for arbitrary custom endpoints:

- SSRF protection: validate schemes, hostnames, resolved IP addresses, redirects, private/link-local/loopback/metadata destinations, and DNS rebinding risks. Allow local/private targets only through explicit trusted server configuration, never from untrusted user-supplied URL input.
- Do not let a browser user submit an arbitrary URL that the Vercel server then fetches.
- Admin-only provider configuration changes; server-side allowlist and validation.
- Service-to-service auth, least privilege, rotation, audit, and rate limiting.

### 11.4 Vercel deployment configuration example

Illustrative server-only environment variables:

```dotenv
AI_PROVIDER=openai-compatible
AI_BASE_URL=https://ai-local.example.net/v1
AI_API_KEY=server-side-provider-key
AI_GATEWAY_TOKEN=server-side-tunnel-access-token
AI_REQUEST_TIMEOUT_MS=90000
AI_ALLOWED_MODELS=model-a,model-b
```

The actual tunnel/access provider may use different header names and token types. Never put secret values in committed `.env` files. Commit only `.env.example` with placeholders.

The Vercel server route should:

1. authenticate the application user;
2. authorize use of the selected provider/model;
3. resolve the configured server-side endpoint and secret;
4. proxy only a constrained, validated request shape;
5. forward supported streaming safely;
6. enforce timeout/size/concurrency policy;
7. redact logs;
8. map tunnel/offline/timeout/auth errors to clear UI states.

Do not make the client call a server-only secret endpoint directly.

### 11.5 Document operational limitations

A local PC endpoint is online only when the PC, FreeLLMAPI process, network connection, and tunnel are available. Document power/sleep, dynamic IP, bandwidth, model warmup, VRAM/RAM contention, concurrency, rate limits, cost, privacy, logs, and the lack of production SLA. Add UI states: `connected`, `degraded`, `offline`, `auth_failed`, `rate_limited`, `testing`.

---

## 12. Database foundations

Do not create one universal ORM.

- Preserve `tm-mongo`; inspect and reuse its current injected-client/pooling/lifecycle behavior.
- `tm-db` (if created) should contain minimal contracts, health/capability metadata, normalized errors, and optional repository helpers only where they genuinely apply across consumers.
- MongoDB/Mongoose, Supabase/PostgreSQL, and other SQL stores retain native query, schema, transaction, index, and security semantics.
- Supabase browser access must use RLS and public-safe key; service-role access is server-only.
- App owns schemas and migrations by default.
- Document connection lifecycle, transaction support, index/migration ownership, tenant scoping, error normalization, and health checks.
- Do not imply that an adapter supports transactions, joins, realtime, or atomicity unless it has verified semantics.

Candidate future adapters (only if justified): `tm-db-supabase`, `tm-db-postgres`, `tm-db-mongoose`; avoid duplicating `tm-mongo`.

---

## 13. Notification foundation (optional next category)

Design a common contract only after storage/auth/AI contracts have settled. Potential provider groups:

- email: SMTP and selected transactional email APIs;
- web push: VAPID/Web Push;
- mobile push: Firebase Cloud Messaging and APNs via server-side adapters;
- messaging/webhook: generic signed webhook integrations.

Keep delivery status, retry semantics, idempotency, templates, provider receipts, and credential handling explicit. Do not imply cross-provider feature parity.

---

## 14. Nuxt, Vue, Node, Electron, and framework integrations

### 14.1 Framework-neutral core first

Core contracts and adapters must run without Nuxt. Framework convenience packages are optional.

### 14.2 Nuxt integration

`tm-nuxt` (or current equivalent if it already exists) should provide optional:

- typed Nuxt module/config;
- client and server plugins separated correctly;
- composables for auth/access/menu/AI/storage only where safe;
- route middleware for UX navigation;
- server helpers for verified user/permission enforcement;
- runtime config validation;
- explicit auto-import opt-in;
- SSR request isolation and cleanup;
- hydration-safe loading states;
- manual setup path for apps not using module auto-registration.

Do not leak service credentials to `runtimeConfig.public`. Avoid redirect loops while auth is loading. UI route middleware is not a substitute for server API guards.

### 14.3 Node/server integration

Provide clear server-only factories and documented lifecycle/dispose behavior. Support dependency injection for database clients, fetch implementation, logger, clock, and secret resolver where useful for tests.

### 14.4 Electron integration

Keep secret-bearing provider clients in main process or a trusted local service. Provide narrow typed IPC methods; validate every IPC request and enforce allowlists. Do not expose filesystem, shell, or arbitrary URL capabilities to renderer through generic bridge methods.

---

## 15. Admin and configuration UI building blocks

Admin UI must be optional. Separate data/config services from Vue components.

Candidate reusable surfaces:

- provider catalog browser;
- AI connection list/create/edit/test;
- AI model discovery and manual model registration;
- storage connection list/test/bucket status;
- Auth provider status/settings;
- roles/permissions editor and assignment matrix;
- audit/connection test history viewer where consumer owns data;
- reusable status, secret input, capability list, config form, confirmation, empty/error/loading components.

Requirements:

- schema-driven forms from provider config descriptors;
- secret fields write-only or masked; never return existing secret values to UI;
- provider-specific fields without hard-coded giant switch statements;
- slots/component overrides for consumer branding/layout;
- localization-ready labels/descriptions;
- pagination/search/filter where needed;
- destructive action confirmation;
- permission checks for every admin action;
- UI never replaces server authorization;
- consumer-owned custom fields remain possible.

Do not add a full admin product if the current `tm-ui` primitives are enough. Keep framework and design dependencies optional/peer dependencies.

---

## 16. Documentation requirements — mandatory for every package

The owner explicitly requires docs detailed enough that a new AI coding agent can understand and use each package without guessing. Documentation is a release deliverable, not a follow-up task.

### 16.1 Required repository documentation structure

Recommended structure; adapt to current repo conventions while preserving a clear docs index:

```text
README.md
AGENTS.md
CONTRIBUTING.md
CHANGELOG.md
SECURITY.md

 docs/
   README.md                         # docs index and reading order
   architecture.md                  # complete system architecture
   package-catalog.md               # all packages, status, dependency map
   provider-catalog.md              # provider IDs, protocols, support status
   configuration.md                 # precedence, runtime config, secret rules
   authentication.md
   rbac.md
   navigation.md
   storage/
     README.md
     provider-matrix.md
     s3-compatible.md
     supabase.md
     firebase.md
     gcs.md
     azure.md
     local.md
     security.md
   ai/
     README.md
     provider-catalog.md
     model-catalog.md
     openai-compatible.md
     openai.md
     anthropic.md
     google.md
     gateways.md
     local-providers.md
     tasks-and-capabilities.md
     streaming-and-cancellation.md
     errors-and-retries.md
     deployment-vercel.md
     local-endpoints-and-tunnels.md
   auth/
     README.md
     provider-matrix.md
     sessions-and-ssr.md
     supabase.md
     hub.md
     custom-provider.md
   database/
     README.md
     mongodb.md
     supabase-postgres.md
     migrations-and-transactions.md
   integrations/
     nuxt.md
     vue.md
     node.md
     electron.md
     tm-hub.md
   guides/
     create-a-new-app.md
     add-a-custom-provider.md
     migrate-from-hub-only.md
     deploy-on-vercel.md
     local-ai-development.md
     production-checklist.md
   testing.md
   release-and-publishing.md
   troubleshooting.md
   migration-guide.md
   security-review.md
   audits/
     standalone-foundation-baseline.md
     provider-coverage-audit.md
     package-boundary-map.md
     integration-gaps.md

 packages/<package>/README.md
 packages/<package>/docs/ (only when a package needs longer local references)
 examples/standalone-nuxt/
 examples/standalone-node/
 examples/hub-managed-nuxt/
```

Do not create empty placeholder docs merely to satisfy a checklist. Every linked guide must contain usable instructions or be marked `planned` in a status table with no claim of completion.

### 16.2 Mandatory package README template

Every package must have a complete README with these headings or equivalent:

1. Package name, purpose, maturity/status, latest tested version.
2. What problem it solves and what it deliberately does not solve.
3. Supported runtimes/frameworks (browser, Node, Nuxt SSR, Electron main/renderer) and caveats.
4. Installation commands, peer dependencies, optional dependencies, and adapter installs.
5. Minimal quickstart that compiles/runs.
6. Full configuration reference with defaults and environment variable names.
7. Public API reference: exports, types, methods, arguments, return types, errors.
8. Provider/adapter matrix and exact support level.
9. Browser vs server usage examples.
10. Security and credential handling.
11. Lifecycle, cleanup, timeouts, retries, cancellation, concurrency.
12. Testing instructions and exact package scripts.
13. Troubleshooting with common error codes and actionable diagnosis.
14. Compatibility matrix and migration/deprecation notes.
15. Links to deeper guides and related packages.
16. Known limitations and explicitly unsupported features.

Each example must use valid imports and actual exported APIs. CI should build/compile code examples where feasible.

### 16.3 Required package status labels

Use consistent status values:

- `implemented-and-tested`
- `implemented-partially`
- `catalog-only`
- `planned`
- `deprecated`
- `unsupported`

A provider catalog entry must display its status and protocol/adapter family. `catalog-only` must never be represented as available for production use.

### 16.4 AI-agent-readable guidance

- Root `AGENTS.md`: repository map, package ownership, commands, architecture rules, security boundaries, test gates, docs locations, and instructions for modifying packages.
- Each significant package: local `AGENTS.md` with purpose, dependency rules, source map, exports, testing commands, and common pitfalls.
- `docs/README.md`: ordered reading path for an AI agent: overview -> architecture -> package catalog -> selected package -> integration guide -> testing -> security.
- Use precise symbols, paths, config names, and runnable snippets. Avoid vague statements like "use the provider adapter" without showing import, construction, and disposal.
- Keep docs synchronized with code in the same pull request/phase.
- Add a documentation-link checker and, where practical, compile/execute example snippets.
- Every package change must update its README and the central package catalog.

### 16.5 Provider documentation matrix

For every catalog item record:

- provider ID and display name;
- category and protocol;
- adapter package;
- maturity/status;
- auth method;
- model/operation discovery support;
- capability coverage;
- configuration fields (secrets marked);
- official docs URL;
- conformance test status;
- known limitations;
- last verification date and source version/API reference.

Do not fill pricing/model capability data from guesswork. Include source URL and verification date when available.

---

## 17. Testing and quality gates — “no green over nothing”

### 17.1 Static and package checks

- typecheck all packages;
- lint all packages;
- unit tests;
- build all packages;
- dependency boundary/cycle check;
- public export validation;
- package dry-run/tarball verification;
- docs link validation;
- secret scanning;
- license/dependency audit where compatible with project policy;
- validate that client bundles contain no server SDKs or secret strings.

Do not silently skip failed test suites. If a check is intentionally skipped, report why and how to run it.

### 17.2 Auth tests

- auth state transitions;
- sign-in/sign-out success/failure;
- expired and refreshed session;
- refresh race where applicable;
- listener cleanup;
- SSR isolation between two users/requests;
- invalid issuer/audience/signature rejection for custom JWT verifier;
- no token or service key in client bundle/logs.

### 17.3 RBAC tests

- exact permissions;
- all/any;
- wildcard rules;
- missing/unknown permissions;
- root semantics;
- app scope/cross-app semantics;
- multiple roles;
- tenant isolation;
- record ownership policy;
- server API denial independent of menu visibility;
- default deny during missing/failed access context.

### 17.4 Storage adapter conformance

Use a common conformance suite for operations with shared semantics:

- upload/download/delete/list/stat/exists;
- metadata roundtrip where supported;
- signed URL behavior;
- multipart create/complete/abort where supported;
- invalid credentials;
- missing permissions;
- timeout/abort;
- object-not-found;
- key prefix/tenant boundary;
- error normalization;
- capability flags.

Run real-provider integration tests only with explicitly supplied CI secrets and isolated test buckets. Never require production credentials for default CI. Label mock and live integration results separately.

### 17.5 AI adapter conformance

- text/chat request;
- streaming chunk and stream completion/error;
- abort/cancellation;
- timeout;
- invalid API key;
- missing/unknown model;
- unsupported capability;
- rate-limit/quota mapping;
- tool call when supported;
- structured output when supported;
- usage normalization;
- model discovery and custom model merge;
- redaction of keys and sensitive headers;
- FreeLLMAPI/local endpoint test with local fake server or opt-in integration environment.

### 17.6 Deployment/integration tests

- standalone Nuxt app build without `tm-hub-client` installed;
- Hub-managed example uses optional Hub adapter only;
- Vercel server-side route can call a mocked HTTPS AI endpoint;
- tunnel authentication failure maps to an explicit error;
- local service offline maps to provider unavailable/timeout;
- no secrets are exposed in browser output;
- streaming route works within the supported runtime limits;
- custom provider registration works without editing platform packages.

### 17.7 Release gates

Do not publish unless the release checklist passes:

- clean install using lockfile;
- typecheck/lint/test/build;
- tests for packages touched;
- public exports resolve from a clean consumer;
- `npm pack` verification;
- sample standalone app build and smoke test;
- package README/docs updated;
- changelog/version changesets complete;
- peer dependencies consistent;
- no accidental secret files;
- release notes list supported providers and known gaps.

---

## 18. Backward compatibility and migration

- Preserve current public exports and behavior unless a documented bug/security flaw requires a change.
- Add new APIs first; deprecate old APIs with migration guidance and a defined removal window.
- Preserve current `tm-ai-client` use cases and normalize new adapters behind it.
- Keep `tm-hub-client` API stable; do not turn it into a required transitive dependency of standalone packages.
- Preserve `tm-mongo` behavior and avoid redundant database pools.
- Keep `tm-ui` peer dependencies aligned with the versions it actually supports.
- Use SemVer correctly: bug fix/minor/major as appropriate.
- Provide upgrade guides from current platform APIs to new provider registry/config APIs.
- Do not make consumer apps migrate as part of this repository task. Test compatibility using small fixtures that model their current imports.

---

## 19. Implementation phases and exit criteria

### Phase 0 — Source audit and baseline (read-only)

Inspect:

- root workspace, package manager, scripts, CI, release process;
- every current package manifest, source tree, exports, tests, build output;
- dependency graph, duplicated logic, peer dependencies, browser/server boundaries;
- current RBAC/menu implementation;
- current `tm-ai-client` provider/catalog/config/store/error behavior;
- `tm-hub-client` Auth/AI/Storage/Remote Config interfaces;
- `tm-mongo` connection behavior;
- `tm-ui` integration/peer dependencies;
- Hub `server/modules/auth`, IAM/RBAC, AI provider/relay, storage provider/gateway contracts (read-only).

Deliver:

- `docs/audits/standalone-foundation-baseline.md`;
- current package capability matrix;
- dependency graph and duplicated-code/overlap report;
- provider support matrix: implemented/tested, partial, catalog-only, planned, unsupported;
- Hub integration gap report;
- security/runtime boundary report;
- proposed package/API plan with compatibility risks.

**Exit:** evidence-backed audit is complete; no implementation guesswork remains for current API behavior.

### Phase 1 — Provider registry, config, lifecycle, secret boundaries

Implement common descriptor/registry/config/capability/error/lifecycle primitives. Validate server/client split and custom provider registration. Add package docs and tests.

**Exit:** at least one test provider per category can register, validate, resolve, health-check, and dispose using the same stable pattern; no secret leaks.

### Phase 2 — Auth + RBAC + app-owned navigation

Implement standalone auth contracts and the first real standalone adapter(s), preserve RBAC evaluator, add server authorization helpers/resource context as justified, and document app-owned navigation.

**Exit:** sample app can sign in, obtain verified access context, render permission-filtered navigation, and deny forbidden server API calls without Hub.

### Phase 3 — Storage core + first adapters

Implement `tm-storage`, capability registry, normalized file API, and first adapters:

- S3-compatible driver (include Cloudflare R2 and at least one generic endpoint preset);
- one non-S3 provider (Supabase Storage or Firebase Storage according to audit/consumer value);
- local filesystem server adapter for development/tests.

**Exit:** real upload/download/delete and signed/direct upload flow where supported; conformance tests; tenant-prefix enforcement; docs; no secrets in browser.

### Phase 4 — AI catalog and protocol adapters

Evolve existing `tm-ai-client`, add registry/config/capability/model descriptor/discovery, and prioritize:

- existing adapters and backward compatibility;
- native OpenAI and Anthropic/Google protocol as justified by current implementation;
- generic OpenAI-compatible adapter;
- OpenRouter/gateway profile;
- local FreeLLMAPI profile verified against actual endpoint contract;
- tool/structured output/vision only where real adapter tests prove support.

**Exit:** standalone server can use cloud and local-compatible endpoints; model list/discovery and capability checks work; streaming/cancellation/errors are tested.

### Phase 5 — Vercel remote endpoint support

Document and implement server-side remote endpoint configuration, authenticated proxy usage, endpoint validation, timeouts, stream handling, health status, and secret rules. Provide a mockable Vercel/Nuxt server example. Do not require a tunnel vendor dependency in core.

**Exit:** sample Vercel-like server route can securely call an HTTPS remote AI endpoint; docs include Cloudflare Tunnel/ngrok style pattern and an explicit production alternative; no client secret exposure.

### Phase 6 — Database and framework integrations

Reuse `tm-mongo`, add minimal DB abstractions/adapters only where justified, and implement `tm-nuxt` optional integration. Confirm Node/Electron guidance and bundle boundaries.

**Exit:** standalone Nuxt and Node examples compile; SSR state is isolated; Mongo and Supabase examples preserve native semantics.

### Phase 7 — Admin UI and provider management

Add optional configuration UI building blocks, provider connection forms, model catalog, storage status, and role/permission helpers. Do not make a complete admin panel mandatory.

**Exit:** sample admin can list/configure/test allowed providers with server-side credential storage and permission enforcement.

### Phase 8 — Documentation completion, release, and adoption validation

Complete every package README and central docs. Build/package-publish validation and both standalone/Hub-managed example verification.

**Exit:** new AI coding agent can follow root docs and package docs to create a new app without tribal knowledge; all packages have accurate status and tested snippets; release checklist passes.

---

## 20. Required sample applications

### 20.1 Standalone sample

Must not install or import `tm-hub-client`.

Demonstrate:

- Auth provider independent of Hub;
- app-owned roles/permissions and navigation;
- server-side authorization;
- chosen database adapter;
- AI direct provider and generic OpenAI-compatible provider;
- local FreeLLMAPI endpoint in local development;
- storage provider upload/download;
- optional custom provider registration;
- configuration/secret boundaries.

### 20.2 Hub-managed sample

Uses the same platform-facing contracts but explicitly installs Hub adapters. Demonstrate only capabilities actually supported by the current Hub SDK. Keep it separate from standalone example so Hub dependencies cannot leak into standalone build.

### 20.3 Vercel deployment sample

Show:

- browser calls app's own server route;
- server route authenticates/authorizes user;
- server resolves remote AI endpoint secret;
- server calls protected tunnel/VPS endpoint;
- streamed response is returned where runtime supports it;
- service offline/auth failure is handled;
- no tunnel/API secret is visible to browser.

Use placeholders only. Do not include real domain, access token, provider key, or customer information.

---

## 21. Operational standards and observability

- Stable error codes and correlation/request IDs.
- Structured logs with sensitive fields redacted.
- Optional hooks for request start/success/failure and connection state.
- Provider health check must be lightweight and avoid unnecessarily spending tokens or triggering paid generation; use a cheap provider metadata/model endpoint where available.
- Clearly distinguish `configured`, `credentials_valid`, `reachable`, `healthy`, and `capability_verified`; one green connection badge must not imply all of them.
- Avoid logging prompt content by default; expose explicit opt-in diagnostics with privacy warnings.
- For local AI endpoints, report tunnel and service status separately where possible.
- Rate limits and concurrency should be configurable by app/server, not silently hard-coded.

---

## 22. Decisions that require ADRs

Create `docs/decisions/` and record date, status, context, options, decision, rationale, evidence, consequences, migration, and revisit criteria for:

1. provider package boundaries (protocol packages vs per-brand packages);
2. registry metadata vs executable adapter registration;
3. credentials/secret resolver contract;
4. Auth authority and session semantics for each adapter;
5. RBAC role combination, wildcard, cross-app and tenant semantics;
6. storage API and multipart abstraction;
7. AI capability taxonomy and model metadata provenance;
8. Vercel/local AI connection pattern supported in core docs;
9. umbrella `tm-platform` package dependency strategy;
10. compatibility/versioning policy.

Prefer the smallest architecture that meets proven needs. Do not create an elaborate generic framework solely for hypothetical future providers.

---

## 23. Final implementation report

At completion, create/update `docs/audits/standalone-foundation-upgrade-report.md` containing:

- baseline repo commit and branch;
- audited current package inventory;
- reused existing functionality and evidence;
- package additions/changes and why each boundary exists;
- full provider catalog with status (implemented/tested, partial, catalog-only, planned, unsupported);
- Auth/RBAC/Navigation behavior and limitations;
- Storage adapters and exact supported operations/capabilities;
- AI adapters, task capabilities, model discovery sources, and known limitations;
- Vercel/local endpoint design and tested sample behavior;
- server/client/Electron security boundaries;
- complete docs checklist by package;
- exact commands run and exact pass/fail outputs;
- npm pack/consumer sample verification;
- compatibility/deprecation notes;
- security gaps and accepted limitations;
- deferred phases and concrete blockers.

Do not write "all providers supported" unless each one has an implemented adapter, verified capability matrix, tests, docs, and release status. Catalog presence is not implementation.

---

## 24. Acceptance checklist

### Architecture
- [ ] Standalone operation does not require TM Hub.
- [ ] Hub integrations remain optional and isolated.
- [ ] Provider contracts and catalog are protocol-first and extensible.
- [ ] Apps can register custom providers without forking platform.
- [ ] Provider capabilities and limitations are explicit.
- [ ] Database, Auth, Storage, and AI choices are independently configurable.

### Auth/RBAC/navigation
- [ ] At least one standalone Auth adapter works end-to-end.
- [ ] Server-side session/user verification exists and is documented.
- [ ] Existing RBAC helpers remain compatible or have a migration guide.
- [ ] Server authorization is independent of UI/menu visibility.
- [ ] Tenant/resource scope is enforced where the app declares it.
- [ ] App-owned navigation works without Hub.

### Storage
- [ ] Shared storage contract and provider registry exist.
- [ ] S3-compatible adapter works against a real test endpoint.
- [ ] At least one non-S3 adapter works.
- [ ] Local filesystem adapter is server-only and constrained.
- [ ] Capability detection matches actual operations.
- [ ] Upload/download/delete/list and supported signed/multipart flows are tested.
- [ ] Secret keys remain server-side.

### AI
- [ ] Existing `tm-ai-client` is evolved without breaking current supported use cases.
- [ ] Native adapters and generic OpenAI-compatible adapter are explicit.
- [ ] Catalog distinguishes provider, gateway, protocol, and model.
- [ ] Dynamic discovery and custom models merge predictably.
- [ ] Capability provenance is visible; no guessed model capabilities.
- [ ] Streaming, abort, errors, retry policy, and timeout are tested.
- [ ] FreeLLMAPI local endpoint is verified against its real contract.

### Vercel/local endpoints
- [ ] Server-side remote endpoint config is supported.
- [ ] Tunnel/VPS access is authenticated and rate-limited.
- [ ] No tunnel token or provider secret enters client bundle.
- [ ] Offline/timeout/auth-failure states are explicit.
- [ ] SSRF validation prevents untrusted arbitrary endpoint proxying.
- [ ] Docs distinguish local PC development from reliable production hosting.

### Documentation and release
- [ ] Root README and AGENTS.md explain how an AI agent should navigate the repository.
- [ ] Every package has complete package-specific documentation.
- [ ] Every catalog entry has implementation status and official docs source.
- [ ] Examples compile and are tested.
- [ ] CI runs typecheck, lint, tests, build, package verification, dependency boundaries, docs links, and secret scanning.
- [ ] npm package tarballs install in clean sample consumers.
- [ ] Changelog, versioning, compatibility and migration notes are complete.

---

## 25. Final instruction to the coding agent

Start with **Phase 0 only** and present the evidence-backed audit before making architectural changes. Then implement phases incrementally in `tm-platform`, keeping each phase buildable and documented. If implementation is delegated across agents, assign ownership by package and do not let agents edit shared contracts concurrently without a reviewed contract decision.

The desired result is not a large provider-name list or a framework that hides all differences. The desired result is a **reliable, documented, modular application foundation**: consumers install packages, configure providers, and use consistent APIs; provider-specific capabilities remain accurate; secrets stay in trusted runtimes; the app can run standalone; and TM Hub can be adopted later as an optional control plane without forcing a rewrite.

### 11.6 Cloudflare Access service-token example (server-to-server)

For a Cloudflare Tunnel published hostname protected by Cloudflare Access, a Vercel server route can authenticate with a Cloudflare Access Service Token. Configure an Access policy with the **Service Auth** action for that token. Cloudflare documents the headers as:

```http
CF-Access-Client-Id: <CLIENT_ID>
CF-Access-Client-Secret: <CLIENT_SECRET>
```

Store these as Vercel server-only environment variables, for example `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET`, and add the headers only in server-side requests. Never expose them through public runtime config, browser fetch code, logs, or a response to the client. Configure token expiry/rotation and revoke unused tokens. Official reference: <https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/>.

This is an example for a protected service endpoint, not a requirement that `tm-platform` depend on Cloudflare. The core remote endpoint contract must remain provider-neutral; Cloudflare/ngrok/VPS integrations belong in deployment documentation or optional adapters.

---

## 26. AI provider management UX — required Hub parity and standalone-first behavior

This section is a mandatory product and implementation specification. The generic Admin UI bullets in §15 are not sufficient by themselves. The consumer experience must provide a complete AI provider management surface similar to the current `tm-hub` AI Providers screen, while keeping the business logic and persistence provider-neutral so a standalone app does not need `tm-hub`.

### 26.1 Source audit baseline — current `tm-hub` behavior

The coding agent MUST re-check the current `main` branch before implementing this section. The following is the observed baseline from the repository source reviewed on 2026-12-01; it is not a claim that every behavior is production-complete:

- `app/pages/system/ai-providers.vue` loads provider definitions joined with app connections. Its primary list uses `connectedProviders = providers.filter(p => p.connections.length > 0)`, so unconnected definitions do not clutter the main list.
- Unconnected definitions remain reachable from the searchable **Connect provider** picker. A provider may have multiple named connections.
- The page has All / Enabled / Disabled filtering and connection-level status/actions.
- The connection action menu includes View models, Fetch models, Edit credential, Share/Unshare, and Delete. Connection testing is currently exposed through a separate test control/function, not as an item in that same dropdown. The target platform UX should make the test action discoverable from the connection action menu as well, while it may retain a prominent test button.
- `ConnectionModelsModal.vue` supports searching model ID/display name, syncing/discovering models, adding a manual model, enabling/disabling a model, copying the model ID, deleting a model, and setting/unsetting the default model for a selected connection.
- The default model is stored on the connection config as `AI_MODEL` through the connection PATCH endpoint. It is connection-scoped. A provider-level model row and a connection-specific default must not be confused.
- The current model management modal fetches the model array and filters it client-side. It displays an initial 50 rows and exposes explicit **Load more** / **Show all** buttons. This is not true infinite-scroll pagination and the API does not currently expose cursor pagination for this model list.
- `tm-platform/packages/tm-ui/src/ai/ModelSelect.vue` already provides a searchable model dropdown with client-side incremental scroll loading/virtualization (`INITIAL_LIMIT` and `PAGE_SIZE`). It receives its models as props; that behavior is not server-side catalog pagination.
- The current Hub source tree reviewed for this work contains no AI quota/usage module, route, or quota modal. Do not describe quota inspection as existing Hub functionality. It is an explicit new feature requirement below.

Relevant reference files to inspect during implementation:

- `tm-hub/app/pages/system/ai-providers.vue`
- `tm-hub/app/components/aiProviders/ConnectionModelsModal.vue`
- `tm-hub/app/components/aiProviders/IoModal.vue`
- `tm-hub/server/modules/ai-providers/store.ts`
- `tm-hub/server/modules/ai-providers/discovery.ts`
- `tm-hub/server/api/v1/apps/[id]/ai/providers/index.get.ts`
- `tm-hub/server/api/v1/apps/[id]/ai/connections/[cid].patch.ts`
- `tm-hub/server/api/v1/apps/[id]/ai/discover.post.ts`
- `tm-hub/server/api/v1/apps/[id]/ai/models/index.get.ts`
- `tm-platform/packages/tm-ui/src/ai/AIConnectionsEditor.vue`
- `tm-platform/packages/tm-ui/src/ai/ModelSelect.vue`
- `tm-platform/packages/tm-ai-client/src/config/catalog.ts`
- `tm-platform/packages/tm-ai-client/src/config/connections.ts`

### 26.2 Preserve the Hub domain model without copying Hub infrastructure

The standalone AI management domain should preserve the separation already present in Hub:

1. **Provider definition** — trusted metadata: provider ID/key, display name, category, protocol/adapter family, default endpoint, supported capabilities, credential/config schema, docs URL, built-in/custom status, active/deprecated state, supported discovery and usage strategies.
2. **Provider connection** — one concrete account or endpoint configured by an app/workspace: provider ID, connection ID/name, endpoint override, encrypted secret reference, non-secret config, enabled state, health/test status, default model, ownership/scope, timestamps.
3. **Model catalog entry** — one model discovered or added manually, scoped either to the provider or to a specific connection: model ID, display name, capabilities, enabled state, source, discovery timestamp, verification provenance, metadata.
4. **Connection grants** — optional permissions allowing another app/workspace/user to use a connection, with permitted operations and optional expiry. This is optional in a single-tenant standalone app, but its contract must be available for multi-app deployments. Do not silently share credentials merely because apps use the same provider definition.
5. **Usage/quota snapshot** — optional provider-reported usage or quota data, associated with a connection and fetch timestamp. This is new compared with the current Hub source baseline.

Keep provider definitions separate from connections and models. Never store executable provider code in database rows. Built-in adapters are trusted package code; custom provider records contain validated metadata/configuration and must select an allow-listed protocol adapter or an explicitly registered server-side plugin.

Suggested storage ports (names are illustrative; adapt to actual package conventions):

```ts
interface AIProviderDefinitionStore { /* list/get/register trusted metadata */ }
interface AIConnectionStore { /* create/list/update/disable/delete */ }
interface AIModelCatalogStore { /* list/search/upsert/enable/delete/set default */ }
interface AIConnectionGrantStore { /* optional multi-app sharing */ }
interface AIUsageStore { /* optional quota/usage snapshots */ }
```

The `tm-ai-client` must not force a particular database. Supply interfaces and conformance tests; app-owned MongoDB, Supabase/PostgreSQL, or another persistence adapter implements them. Hub mode is a separate optional adapter over `tm-hub-client`.

### 26.3 Main provider list — show only connected providers

The main AI Provider Management page MUST follow this behavior:

- By default show only provider definitions that have at least one configured connection visible to the current app/workspace.
- Do not render every catalog definition as a large empty provider card.
- Provide a clearly visible **Connect provider** action. It opens a searchable provider catalog/picker containing definitions that are not yet connected (and optionally definitions with additional connection slots).
- Allow multiple connections for the same provider definition. Distinguish connections by their user-defined names, endpoint/region/account hint, and status.
- Provide All / Enabled / Disabled filters based on connection state. A provider with two connections can appear in more than one filtered state only when the UI is deliberately grouping those connection rows; counts must remain accurate.
- Provide summary counts for connected provider definitions and configured connections separately.
- If none are connected, show an empty state with Connect provider and optional Import actions.
- Import/Export is optional but, when present, must preview rows, identify duplicates, make secret export an explicit privileged action, and never export secrets by default.
- Keep provider catalog search and connected connection search separate so users understand whether they are selecting a new provider or finding an existing connection.

A connection row/card should expose a compact status summary: enabled/disabled, last test result/time, endpoint/provider label, connection name, and default model. Do not equate `configured`, `credentials_valid`, `reachable`, `healthy`, and `model_discovery_succeeded`; show these as distinct facts when available.

### 26.4 Connection dropdown actions

Each connection must have a dropdown action menu. The target menu must include, subject to capabilities and permissions:

1. **Test connection** — validate the selected connection using its saved server-side credential and endpoint. Show loading state, result, latency, tested-at timestamp, and a safe/redacted failure reason.
2. **View/manage models** — open the model management modal scoped to this exact connection.
3. **Fetch/refresh all models** — run model discovery for the selected connection, persist discovered models according to the merge policy, and report discovered/added/updated/skipped/failed counts. If discovery is paginated by the provider, walk every supported page within configured safety limits; do not silently call a first page “all models.”
4. **Check quota / usage** — open the usage modal scoped to this exact connection. This action is disabled or clearly marked unsupported when the adapter has no usage capability.
5. **Edit connection** — edit name, endpoint and allowed non-secret settings; secret fields are write-only/masked and must not return stored secret material.
6. **Enable/Disable** — prevent a disabled connection from new use while preserving its row for management and re-enable.
7. **Share/Manage grants** — only when the host app supports multiple app/workspace principals and the operator is authorized.
8. **Delete connection** — destructive confirmation, display dependent model/grant impact, then remove or archive according to the app's retention policy.

Keep long-running actions independently busy per connection and action. Do not use one global spinner that blocks unrelated connections. Prevent duplicate submissions; use AbortSignal/cancellation where supported. Refresh the affected connection/model state after a successful server mutation and show actionable errors on failure.

### 26.5 Default model selection — per connection

- Every connection may have one optional default model. The default belongs to that connection, not globally to the provider definition.
- In the connection model modal, mark the current default model with a clear primary/star badge.
- A model row dropdown must provide **Set as default** or **Unset default**. The selected model must be enabled and belong to the selected provider/connection scope.
- The API must validate that the model exists in that scope and is enabled before setting it as default. Never trust a client-supplied model ID without server-side lookup.
- Persist the default atomically with connection configuration (for backward compatibility, it may map to legacy `config.AI_MODEL`). Define a typed `defaultModelId` domain field and a migration/serialization mapping rather than making new code depend on a free-form config key forever.
- Provider-level models (`connectionId = null`) may be visible as inherited/shared catalog rows, but they must not silently become a connection's default. The UI must explain the scope.
- If the default model is disabled, deleted, or no longer returned by discovery, show an invalid/stale default state and require an explicit replacement or deterministic fallback policy. Do not silently choose an arbitrary model.
- When switching the default, update the row badge and connection summary only after the server confirms success.
- A connection without a default model must still be usable if callers explicitly select a model; do not invent an implicit default.

### 26.6 Model management modal

The modal opens with immutable context: `app/workspace ID`, `provider definition ID`, `connection ID`, and connection name. A modal opened for one connection must never accidentally load or mutate models belonging to another connection.

Required controls:

- Search input covering model ID and display name; optionally provider and capability filters when the scope contains inherited/provider-level entries.
- Model count and active/disabled count.
- Refresh/Fetch models action with progress and last-sync timestamp.
- Add manual model action for providers whose discovery endpoint is unavailable or incomplete. Manual models must be tagged as `source: manual` and may carry operator-configured capabilities.
- Model rows display model ID, display name, enabled state, discovery/manual source, capability badges (only verified/provider-reported/manual provenance), and default marker.
- Per-model switch to enable/disable. Disabling the currently selected default must trigger a clear decision (block, prompt for another default, or clear default) rather than leaving a silent broken setting.
- Per-model dropdown actions: set/unset default, copy model ID, view details/capabilities/provenance, edit manual metadata where allowed, delete with confirmation.
- Empty/loading/error/no-results states, retry, keyboard support, and mobile-safe layout.

### 26.7 Search and true infinite-scroll pagination

Do not copy the current Hub management modal's client-only `displayLimit = 50` plus manual Load more / Show all behavior as the final implementation. It is acceptable as a temporary fallback for small catalogs, not the target architecture.

The target MUST support cursor-based server pagination for large model catalogs and scroll-triggered incremental loading:

- API query inputs: `connectionId` (preferred) or provider scope, `q` search term, optional `enabled`, `capability`, `source`, `limit`, and opaque `cursor`.
- API response: `{ items, nextCursor, hasMore, total? }`; `total` may be omitted when expensive. Cursor must be opaque and validated server-side.
- Prefer stable keyset pagination (for example `(model_id, id)` ordering) instead of large offset pagination. Apply connection/app scope and authorization before filtering/pagination so models from another app cannot leak.
- Search should be server-side for large lists, case-insensitive where supported, debounced in UI, and reset cursor/items whenever the query/filter/scope changes.
- The modal uses an IntersectionObserver sentinel or an equivalent accessible scroll-bottom detector to request the next page when the user approaches the end. Keep a visible **Load more** fallback for keyboard/accessibility and observer failures.
- Append pages without duplicate rows; preserve current default marker and local in-flight switches. Abort stale search/page requests when the query or modal context changes.
- Show initial loading separately from append loading. Keep existing rows visible while fetching more. Provide retry for a failed next page without discarding already loaded rows.
- Avoid requesting another page while a previous page is in flight. Stop when `hasMore` is false or `nextCursor` is absent.
- `tm-ui/ModelSelect.vue` already has searchable, scroll-incremental dropdown behavior. Reuse/extend its patterns, but do not assume it solves backend pagination: currently the component receives the full model array as props. The management modal and store/API need their own cursor-aware data composable/controller.
- For modest catalogs, a local in-memory mode may remain available, but it must implement the same interface so the UI does not need provider-specific branches.

### 26.8 Model discovery — fetch the complete provider catalog safely

Model discovery is distinct from listing models already stored in the app database.

- Provider adapter exposes a discovery capability/strategy and returns normalized model pages or an async iterator.
- Support providers with one-page model endpoints and providers with cursor/page-token pagination.
- The discovery manager walks all pages up to explicit safety limits (maximum pages, maximum model count, elapsed time, concurrency and rate limits); report whether discovery completed or was capped/partial.
- Deduplicate using provider definition + connection scope + canonical model ID. Preserve manual entries and manual metadata unless an explicit operator override is selected.
- Do not reset operator disabled state or a chosen default model during rediscovery.
- Return an operation summary: `discovered`, `inserted`, `updated`, `unchanged`, `skipped`, `failed`, `truncated/partial`, `nextStep` and `syncedAt`.
- Long operations should expose progress/status and support cancellation where possible. A provider timeout or failure must not erase the last known-good model catalog.
- A discovery response should not send credentials or sensitive upstream headers to the browser. Normalize and redact upstream errors.

### 26.9 Quota and usage modal — new capability, not an existing Hub feature

The current `tm-hub` source baseline reviewed for this specification did not expose an AI quota/usage API or quota modal. Implement this as a new optional adapter capability; do not fake a universal quota endpoint.

Define an optional provider capability such as:

```ts
interface AIUsageProvider {
  getUsage(input: {
    connection: ResolvedAIConnection
    period?: 'current' | 'day' | 'week' | 'month' | { from: string; to: string }
    signal?: AbortSignal
  }): Promise<AIUsageSnapshot>
}

interface AIUsageSnapshot {
  providerId: string
  connectionId: string
  fetchedAt: string
  period?: { startsAt?: string; endsAt?: string; label?: string }
  status: 'available' | 'partial' | 'unsupported' | 'not_authorized' | 'not_configured' | 'temporarily_unavailable'
  metrics: Array<{
    key: string
    label: string
    kind: 'requests' | 'tokens' | 'spend' | 'credits' | 'rate_limit' | 'concurrency' | 'custom'
    used?: number
    limit?: number
    remaining?: number
    unit?: string
    currency?: string
    resetAt?: string
    percentage?: number
    source: 'provider_api' | 'gateway' | 'operator_configured'
  }>
  message?: string
  docsUrl?: string
}
```

Requirements:

- The quota action passes the selected connection ID and loads only that connection's usage. Never show account data from another connection or provider.
- Open a modal with connection/provider identity, status, period, fetched-at time, metrics/cards, progress bars only when a real `used`/`limit` pair exists, reset time when returned, and a safe provider message/docs link.
- Provide Refresh and period selection only for periods supported by that provider adapter.
- If usage/quota is unsupported, explicitly show **Not supported by this provider/API**; do not show zero, 100%, or a fabricated remaining balance.
- Distinguish API key quota, organization/account usage, request rate limits, token limits, spending/credit balance and concurrency. They are not interchangeable. The adapter must declare which source/type it returns.
- A `429` response is evidence of rate limiting for that request, not a reliable account quota snapshot. Do not infer monthly quota from rate-limit headers unless the provider's contract says so.
- Some provider usage APIs require organization/project ownership or extra scopes. Return `not_authorized` rather than treating a missing permission as zero usage.
- For providers with no official usage API, allow an optional operator-configured/manual quota source only when clearly labeled as manual and never represented as provider-verified.
- Cache snapshots briefly to avoid repeated provider requests; expose `fetchedAt` and an explicit refresh. Do not persist raw provider responses or secrets. If history is needed, store normalized snapshots through optional `AIUsageStore` with retention controls.
- Add tests for supported, partial, unsupported, forbidden, rate-limited, stale, malformed and unavailable usage responses.

### 26.10 Standalone and Hub adapter parity

The same UI and domain API must work in both modes:

- **Standalone:** app-owned connections, secret resolver, database store, provider adapters and usage adapters.
- **Hub-managed:** optional adapter uses `tm-hub-client` and maps Hub provider definitions, connection metadata, model catalog, grants and available operations into the platform domain types.

Do not import `tm-hub-client` from the standalone core path. Do not duplicate Hub secret management or relay internals. The Hub adapter may only expose actions supported by the Hub API; unsupported capabilities must return an explicit unsupported state.

The UI must not care whether rows came from a local MongoDB store, Supabase, a remote Hub API or a custom store. All paths implement the same typed service ports and error/status model.

### 26.11 Suggested UI composition

Build reusable, composable surfaces in `tm-ui`, with all network and persistence operations injected from the host app:

- `AIProviderConnectionsPage` (or sections that a host page can compose): connected-only list, summary, filters, connect picker, empty state.
- `AIConnectionCard` / `AIConnectionRow`: connection identity, health summary, default model, enable state, action dropdown.
- `AIProviderPicker`: searchable catalog of definitions not yet connected.
- `AIConnectionActionsMenu`: injected/permission-filtered actions, action-level loading.
- `AIConnectionModelsModal`: scoped searchable model manager, default selection, manual add, enable/disable/delete and infinite-scroll pagination.
- `AIUsageQuotaModal`: scoped provider usage view with honest unsupported/error states.
- `AIModelSelect`: extend existing `ModelSelect` only where shared behavior is genuinely useful; preserve its current props/events and compatibility.

Keep components transport-agnostic: props/callbacks or typed service interfaces come from the host. No `adminFetch`, app-specific `useNotify`, Hub imports, Supabase clients, or secret resolution inside `tm-ui`. Provide slots, labels, status renderers and capability overrides for consumer customization.

### 26.12 Required API/service contracts

Implement equivalent host service methods even if the final transport uses REST, RPC or direct server calls:

```ts
interface AIProviderManagementService {
  listConnectedProviders(scope: AIScope): Promise<ConnectedProviderView[]>
  listConnectableProviders(scope: AIScope, query?: string): Promise<ProviderDefinitionView[]>
  createConnection(input: CreateAIConnectionInput): Promise<AIConnectionView>
  updateConnection(id: string, patch: UpdateAIConnectionInput): Promise<AIConnectionView>
  testConnection(id: string, options?: { signal?: AbortSignal }): Promise<AIConnectionTestResult>
  discoverModels(id: string, options?: { signal?: AbortSignal; refresh?: boolean }): Promise<AIDiscoverySummary>
  listModels(query: AIModelListQuery): Promise<AIModelPage>
  setDefaultModel(connectionId: string, modelId: string): Promise<void>
  clearDefaultModel(connectionId: string): Promise<void>
  setModelEnabled(modelId: string, enabled: boolean): Promise<void>
  deleteModel(modelId: string): Promise<void>
  getUsage(connectionId: string, period?: AIUsagePeriod): Promise<AIUsageSnapshot>
  deleteConnection(id: string): Promise<void>
}
```

The exact method names may follow established exports, but the behavior and scope guarantees are mandatory. Validate every mutation on the server and enforce permissions independently of menu visibility.

Suggested HTTP shape for a server adapter (adapt path naming to existing conventions):

- `GET /ai/providers/connected`
- `GET /ai/providers/catalog?q=`
- `POST /ai/connections`
- `PATCH /ai/connections/:connectionId`
- `POST /ai/connections/:connectionId/test`
- `POST /ai/connections/:connectionId/discover-models`
- `GET /ai/models?connectionId=&q=&cursor=&limit=&enabled=&capability=&source=`
- `PUT /ai/connections/:connectionId/default-model`
- `DELETE /ai/connections/:connectionId/default-model`
- `PATCH /ai/models/:modelId`
- `DELETE /ai/models/:modelId`
- `GET /ai/connections/:connectionId/usage?period=`

### 26.13 Authorization and audit

Use granular permissions such as `ai.providers.read`, `ai.connections.create`, `ai.connections.update`, `ai.connections.test`, `ai.connections.delete`, `ai.models.read`, `ai.models.discover`, `ai.models.manage`, `ai.models.set_default`, `ai.usage.read`, and `ai.connections.share`. A consumer may map these permissions to its own role catalog; do not hard-code Hub permission claims into the standalone implementation.

Audit provider connection creation/update/delete, tests, discovery runs, model enable/disable/default changes, quota/usage reads where the app requires such auditing, imports/exports, and grants. Audit events must not include provider secrets, complete authorization headers, signed URLs or raw prompts.

### 26.14 Acceptance tests for the provider management experience

- [ ] Main list shows connected providers/connections only; unconnected definitions appear in the connect picker.
- [ ] Searchable connect picker can connect a built-in and a custom-compatible provider.
- [ ] Multiple connections of one provider are distinct and independently configurable.
- [ ] All / Enabled / Disabled filters and summary counts are correct.
- [ ] Connection dropdown exposes permitted Test, View models, Fetch/Refresh models, Check quota/usage, Edit, Enable/Disable, Share/Grants and Delete actions as supported.
- [ ] Test connection updates status/time/result only after the server returns; timeout and auth failure are distinct.
- [ ] Discovery walks all supported provider pages, preserves manual/disabled/default state, and reports partial/truncated outcomes accurately.
- [ ] Model modal is scoped to the selected connection; it cannot leak models from another app or connection.
- [ ] Search covers model ID and display name and resets pagination correctly.
- [ ] Cursor pagination returns deterministic non-overlapping pages; infinite scroll loads the next page once; retry and manual Load more fallback work.
- [ ] Setting/unsetting a default model persists on that connection, and disabled/unknown model IDs are rejected.
- [ ] Provider-level models are distinguishable from connection-scoped models.
- [ ] Manual models retain their metadata through rediscovery.
- [ ] Model enable/disable/delete actions enforce scope and permissions server-side.
- [ ] Quota modal uses only the selected connection; unsupported providers show an honest unsupported state rather than fabricated values.
- [ ] Quota metric types, units, periods, reset times and provenance are displayed without conflating rate limits with billing quota.
- [ ] All UI components work with injected mock/local services and with a standalone database adapter; no `tm-hub-client` is required.
- [ ] Hub adapter maps the Hub-supported features and gracefully reports features the Hub does not support.
- [ ] Loading, empty, error, partial, offline, unauthorized, stale and retry states are covered by tests.
- [ ] `tm-ui` components remain transport-agnostic and do not contain app-specific API/composable dependencies.

---

## 27. Documentation additions for AI provider management

In addition to the general per-package documentation requirements in §16, create/update the following docs with runnable examples and exact API contracts:

- `docs/ai/README.md` — AI architecture, package map, standalone vs Hub-managed modes, provider/model/connection terminology.
- `docs/ai/provider-catalog.md` — provider IDs, protocol families, adapter status, supported operations, docs source, limitations and verification date.
- `docs/ai/connections-management.md` — connection lifecycle, connected-only list behavior, multiple connections, credential storage and actions.
- `docs/ai/model-catalog.md` — discovery, manual entries, model provenance, default model semantics, search and cursor pagination.
- `docs/ai/usage-and-quota.md` — provider-specific usage capability matrix, unsupported cases, metric definitions, cache/refresh behavior and modal contract.
- `docs/ai/remote-endpoints.md` — localhost development, Vercel remote endpoint, tunnel authentication, VPS deployment, outage and streaming limits.
- `packages/tm-ai-client/README.md` — service interfaces, adapters, provider registry, discovery, management service ports, model selection and error examples.
- `packages/tm-ui/README.md` — AI management UI components, props/events/slots, injected callback examples, pagination contract and accessibility states.
- Each adapter package README — credentials/config schema, capabilities, endpoints, model discovery, usage/quota availability, test matrix, unsupported behavior and troubleshooting.

Add an AI management example app or dedicated example route demonstrating connected-only provider list, connect picker, connection dropdown, test, fetch all models, model modal with default model, true infinite scroll/search, quota modal (including an unsupported-provider example), and a standalone endpoint. Keep a separate Hub-managed example to prove the optional adapter reuses Hub data without making Hub mandatory.

The documentation must state explicitly:

- which providers have real adapters vs presets only;
- which providers support dynamic model discovery and whether it is paginated;
- which providers support usage/quota API and required scopes;
- whether model pagination is client-side or server cursor pagination;
- whether the example is mock, live integration, or verified against a real credential;
- package versions and tested runtime/framework versions.

Do not claim full catalog support merely because a provider appears in a picker or static definition file.
