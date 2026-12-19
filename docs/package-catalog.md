# TM Platform Package Catalog

> Reconciled against actual `packages/*/package.json` manifests on **2026-12-19**.  
> Note: Version numbers below match workspace manifests. Published npm registry availability is independent from workspace versions and should be checked live via `pnpm release:list`.

| Package | Manifest Version | Status | Purpose | Optional Hub Subpath |
|---|---|---|---|---|
| `@tuanmjnh/tm-types` | `0.2.0` | `implemented-and-tested` | Shared TypeScript DTOs (`ApiResponse`, docs, AI, provider descriptors) | — |
| `@tuanmjnh/tm-validators` | `0.3.0` | `implemented-and-tested` | Zod v4 (`^4.6.7`) schemas for general API, AI, and provider descriptors | — |
| `@tuanmjnh/tm-data-contracts` | `0.1.0` | `implemented-and-tested` (not yet published to npm) | Canonical persisted MongoDB collection contracts (`config`, `navigation`, `catalog`, `content`, `commerce`), `./registry`, pure `./types` | — |
| `@tuanmjnh/tm-admin-contracts` | `0.2.0` | `implemented-and-tested` (check `release:list` for npm state) | Versioned TM-Admin ↔ TM-Site HTTP v1 Zod contracts (`./public/v1`, `./service/v1`), tree/URL builders, typed clients, pure `./types` | — |
| `@tuanmjnh/tm-utils` | `0.1.1` | `implemented-and-tested` | Pure runtime-agnostic helpers (`aiError`, `deviceCredentialScope`) | — |
| `@tuanmjnh/tm-core` | `0.6.0` | `implemented-and-tested` | Provider registry, config precedence, secret redaction, RBAC evaluator & server authz, menu filtering, localization/currency/phone/line math/SEO/pagination/slug/codec | — |
| `@tuanmjnh/tm-auth` | `0.2.0` | `implemented-and-tested` | Standalone auth contracts, SSR session manager, HS256 JWT verifier, Supabase Auth adapter, full 2FA (TOTP) & Passkey (WebAuthn) contracts, `./totp` pure helpers | `@tuanmjnh/tm-auth/hub` |
| `@tuanmjnh/tm-storage` | `0.2.0` | `implemented-and-tested` | Storage contracts, SSRF/path guards, memory, S3/R2 (`./s3`), local FS (`./local`), Supabase (`./supabase`), UploadThing (`./uploadthing`) | `@tuanmjnh/tm-storage/hub` |
| `@tuanmjnh/tm-ai-client` | `0.7.0` | `implemented-and-tested` | AI client, OpenAI/Anthropic/`chrome_local` runner, presets, management service, paginated discovery, cursor model list, usage/quota, SSRF guard | `@tuanmjnh/tm-ai-client/hub` |
| `@tuanmjnh/tm-chrome-ai` | `0.3.0` | `implemented-and-tested` | Chrome Built-in AI (Gemini Nano + Small Expert Models: `Translator`, `LanguageDetector`, `Summarizer`, `Writer`, `Rewriter`, `Proofreader`) + `smartRouter`, `./ai-client`, `./extension` | — |
| `@tuanmjnh/tm-mongo` | `0.1.1` | `implemented-and-tested` | Injected-driver fail-fast MongoDB connection pooling with URI credential scrubbing & `isConnected()` probe | — |
| `@tuanmjnh/tm-nuxt` | `0.1.0` | `implemented-and-tested` | Optional Nuxt 4 `runtimeConfig.public` guard, hydration-safe route guard, SSR-isolated `./server` auth/RBAC guard | — |
| `@tuanmjnh/tm-ui` | `0.4.0` | `implemented-and-tested` | Transport-agnostic Vue 3 / Nuxt UI v4 primitives (`GridList`, `useMenuTree`, AI provider UI) — **Vue/Nuxt only** | — |
| `@tuanmjnh/tm-hub-client` | `1.2.3` | `implemented-and-tested` | Optional Control Plane SDK for TM Hub | — |
| `@tuanmjnh/tm-cut-core` | `0.1.3` | `implemented-and-tested` | Pure TMCut video editing engine (isolated) | — |

## UI Separation Note

`tm-admin` (React 19) and `tm-site` (Next.js / React) own their UI components, CSS, and design tokens independently. `tm-platform` does **not** include `@tuanmjnh/tm-design-tokens` or `@tuanmjnh/tm-ui-react`, and `@tuanmjnh/tm-ui` must never be imported into React/Next apps.
