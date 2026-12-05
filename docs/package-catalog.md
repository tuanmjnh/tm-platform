# TM Platform Package Catalog

| Package | Version | Status | Purpose | Optional Hub Subpath |
|---|---|---|---|---|
| `@tuanmjnh/tm-types` | `0.1.1` | `implemented-and-tested` | Shared DTOs (API, docs, AI, provider descriptors) | — |
| `@tuanmjnh/tm-validators` | `0.2.1` | `implemented-and-tested` | Zod schemas for API, AI, and provider descriptors | — |
| `@tuanmjnh/tm-utils` | `0.1.1` | `implemented-and-tested` | Pure runtime-agnostic helpers (`aiError`, `deviceCredentialScope`) | — |
| `@tuanmjnh/tm-core` | `0.4.0` | `implemented-and-tested` | Provider registry, config precedence, secret redaction, RBAC evaluator & server authz, menu filtering, format/codec/async | — |
| `@tuanmjnh/tm-auth` | `0.1.0` | `implemented-and-tested` | Standalone auth contracts, SSR session manager, HS256 JWT verifier, Supabase Auth adapter | `@tuanmjnh/tm-auth/hub` |
| `@tuanmjnh/tm-storage` | `0.1.0` | `implemented-and-tested` | Storage contracts, SSRF/path guards, memory, S3/R2 (`./s3`), local FS (`./local`), Supabase (`./supabase`) | `@tuanmjnh/tm-storage/hub` |
| `@tuanmjnh/tm-ai-client` | `0.6.0` | `implemented-and-tested` | AI client, OpenAI/Anthropic/`chrome_local` runner, presets, management service, paginated discovery, cursor model list, usage/quota, SSRF guard | `@tuanmjnh/tm-ai-client/hub` |
| `@tuanmjnh/tm-chrome-ai` | `0.3.0` | `implemented-and-tested` | Chrome Built-in AI (Gemini Nano + Small Expert Models: `Translator`, `LanguageDetector`, `Summarizer`, `Writer`, `Rewriter`, `Proofreader`) + `smartRouter`, `./ai-client`, `./extension` | — |
| `@tuanmjnh/tm-mongo` | `0.1.1` | `implemented-and-tested` | Injected-driver fail-fast MongoDB connection pooling | — |
| `@tuanmjnh/tm-nuxt` | `0.1.0` | `implemented-and-tested` | Optional Nuxt 4 `runtimeConfig.public` guard, hydration-safe route guard, SSR-isolated server auth guard | — |
| `@tuanmjnh/tm-ui` | `0.3.0` | `implemented-and-tested` | Transport-agnostic Nuxt UI v4 primitives, `GridList`, `useMenuTree`, AI provider management components | — |
| `@tuanmjnh/tm-hub-client` | `1.2.3` | `implemented-and-tested` | Optional Control Plane SDK for TM Hub | — |
| `@tuanmjnh/tm-cut-core` | `0.1.3` | `implemented-and-tested` | Pure TMCut video editing engine (isolated) | — |
