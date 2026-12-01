# Capabilities & Release Decisions (ADR-0006 to ADR-0010)

## ADR-0006: Storage API and Multipart Abstraction

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Object storage providers differ on multipart upload, signed URLs, and folder semantics (e.g., `tm-hub-client` reports `multipartUpload: false` for Supabase Storage).
- **Options**: (A) Require multipart upload on every adapter; (B) Make simple `upload`/`download`/`delete`/`list`/`stat`/`exists` baseline and expose `multipart` and `signedUrl` as explicit capability-gated operations.
- **Decision**: Adopt **Option B**. Simple upload never depends on multipart; calling an unsupported operation throws `UnsupportedCapabilityError`.
- **Rationale**: Prevents faking support and matches real provider capabilities (S3/R2 vs Supabase Storage vs local FS).
- **Evidence**: `packages/tm-hub-client/src/types.ts` (`HubStorageCapabilities.multipartUpload`).
- **Consequences**: Consumers check `capabilities.multipartUpload` before initiating chunked uploads; conformance tests verify honest capability reporting.
- **Migration**: New `tm-storage` package family; `tm-hub-client.storage` remains backward-compatible.
- **Revisit criteria**: When Supabase Storage resumable (TUS) adapter is implemented and verified.

---

## ADR-0007: AI Capability Taxonomy and Model Metadata Provenance

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Models vary across chat, streaming, vision, tools, structured output, embeddings, and usage/quota reporting. Guessing capabilities from model names causes runtime failures.
- **Options**: (A) Single flat `chat()` method + inferred capabilities; (B) Explicit task capabilities, `AIModelDescriptor` with `provenance` (`static | provider-reported | verified | custom`), and optional `AIUsageProvider`.
- **Decision**: Adopt **Option B**. Dynamic discovery merges with manual/curated entries without overwriting operator-disabled state or `defaultModelId`.
- **Rationale**: Keeps capability declarations accurate and supports §26 connection-scoped model management and quota inspection.
- **Evidence**: `tm-hub/app/components/aiProviders/ConnectionModelsModal.vue` and spec §10.5 / §26.
- **Consequences**: Unsupported usage/quota endpoints return `status: 'unsupported'` explicitly rather than `0` or `100%`.
- **Migration**: Additive fields on `tm-ai-client` model descriptors; existing `AIModelEntry` remains compatible.
- **Revisit criteria**: When adding audio/video/image task modules post-core.

---

## ADR-0008: Vercel and Local AI Connection Pattern

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Cloud functions on Vercel cannot reach `http://localhost:PORT` on a developer's PC (`tm-hub` Phase 0 observed `fetch failed` / 502 `ai.network` when hosted Hub received `127.0.0.1`).
- **Options**: (A) Proxy localhost through hosted Hub; (B) Explicit `mode: 'hub' | 'app' | 'local'`, SSRF validation on custom URLs, authenticated HTTPS tunnel (Cloudflare Tunnel/ngrok) for dev, and VPS/gateway for production.
- **Decision**: Adopt **Option B**. Core remains tunnel-vendor-neutral; Vercel server routes authenticate the user, resolve server-only endpoint/tunnel secrets, enforce timeouts/allowlists, and map offline/tunnel failures explicitly.
- **Rationale**: Prevents SSRF and silent failures while keeping local dev and cloud deployment well-separated.
- **Evidence**: `packages/tm-ai-client/src/client.ts` (`assertModeAllowed`), `docs/phase-0-audit.md` §4.
- **Consequences**: Hosted runtimes reject `local` endpoints unless explicitly configured; tunnel tokens never enter browser bundles.
- **Migration**: Preserves existing `assertModeAllowed` hook in `AIClientOptions`.
- **Revisit criteria**: If `tm-remote-agent` (Pattern C outbound broker) is built in a future phase.

---

## ADR-0009: Umbrella Package Dependency Strategy

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Consumers want convenient imports without pulling every cloud storage SDK, Mongoose, or Vue UI into every bundle.
- **Options**: (A) One monolithic `tm-platform` package with hard dependencies on all drivers; (B) Modular packages (`tm-core`, `tm-auth`, `tm-storage`, `tm-ai-client`, `tm-ui`, `tm-nuxt`) with optional/subpath adapters and an optional lightweight facade.
- **Decision**: Adopt **Option B**. Consumers install only what they need; heavy SDKs stay in optional adapter packages or server-only subpaths.
- **Rationale**: Keeps bundle sizes small and avoids transitive server dependencies in browser builds.
- **Evidence**: `docs/audits/platform-package-boundaries.md` ("zero runtime dependency" core packages).
- **Consequences**: Clear installation matrix in `docs/installing-packages.md` and per-package READMEs.
- **Migration**: Existing packages remain independently installable.
- **Revisit criteria**: If a consumer requests a curated starter preset bundle.

---

## ADR-0010: Compatibility and Versioning Policy

- **Date**: 2026-12-01
- **Status**: Accepted
- **Context**: Existing apps (`tm-tools`, `tm-studio`, `tm-hub`, `examples/nuxt4-app`) depend on current `@tuanmjnh/*` exports.
- **Options**: (A) Breaking rewrite of `tm-ai-client` and `tm-core`; (B) Additive evolution with SemVer, deprecation warnings, and aligned peer dependencies.
- **Decision**: Adopt **Option B**. Preserve current public exports; add new contracts/subpaths first; deprecate legacy surfaces with migration guides; fix `tm-ui` peer range mismatch (`@tuanmjnh/tm-core ^0.4.0`).
- **Rationale**: Allows incremental adoption without breaking consumer builds.
- **Evidence**: Changesets config (`.changeset/config.json`) and `scripts/pack-verify.mjs`.
- **Consequences**: Every phase ships buildable, tested packages with updated changelogs and READMEs.
- **Migration**: Documented per-package in `CHANGELOG.md` and `docs/migration.md`.
- **Revisit criteria**: Major `1.0.0` stabilization release when deprecated v0 shims are removed.
