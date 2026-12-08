# AGENTS.md — TM Platform

Guidance for AI coding agents working in `tm-platform`.

## Architecture Principles

- **Standalone-first, Hub-optional**: Every core capability (`auth`, `rbac`, `storage`, `ai`, `nuxt`) must work without `@tuanmjnh/tm-hub-client`. Hub adapters live in explicit `./hub` subpaths.
- **Protocol-first providers**: Group drivers by wire protocol (e.g. `openai-compatible`, `anthropic`, `s3`, `supabase`, `local`), not one package per brand.
- **Server/client separation**: Never place server secrets, `runtimeConfig.public` secret keys, or Node-only SDKs (`node:fs`) into browser-safe entrypoints.
- **Transport-agnostic UI (Vue-only)**: `@tuanmjnh/tm-ui` components target Vue 3 / Nuxt UI 4 only (never import into React/Next apps) and must never call `useI18n`, `useNuxtApp`, `useState`, or hard-code `fetch` calls. `tm-admin` and `tm-site` own their React/Tailwind UI independently.

## Repository Map

| Package | Path | Purpose |
|---|---|---|
| `@tuanmjnh/tm-types` | `packages/tm-types` | Shared DTOs and provider descriptor contracts |
| `@tuanmjnh/tm-validators` | `packages/tm-validators` | Zod v4 schemas for API, AI, and provider descriptors |
| `@tuanmjnh/tm-admin-contracts` | `packages/tm-admin-contracts` | Versioned TM-Admin ↔ TM-Site HTTP v1 Zod contracts (`./public/v1`, `./service/v1`), tree builders, typed clients |
| `@tuanmjnh/tm-data-contracts` | `packages/tm-data-contracts` | Canonical persisted MongoDB collection contracts, Zod schemas, `./registry`, pure `./types` |
| `@tuanmjnh/tm-utils` | `packages/tm-utils` | Pure runtime-agnostic helpers |
| `@tuanmjnh/tm-core` | `packages/tm-core` | Provider registry, config precedence, secret redaction, RBAC evaluator & server authz, menu filtering, format/currency/localization/SEO/pagination helpers |
| `@tuanmjnh/tm-auth` | `packages/tm-auth` | Standalone auth contracts, SSR session manager, HS256 JWT verifier, Supabase Auth, optional `./hub` |
| `@tuanmjnh/tm-storage` | `packages/tm-storage` | Storage contracts, SSRF/path guards, memory, `./s3`, `./local`, `./supabase`, optional `./hub` |
| `@tuanmjnh/tm-ai-client` | `packages/tm-ai-client` | AI client, adapters, presets, management service, paginated discovery, usage/quota, SSRF guard, optional `./hub` |
| `@tuanmjnh/tm-chrome-ai` | `packages/tm-chrome-ai` | Chrome Built-in AI (Gemini Nano + Translator) health check, downloader, `vi <-> en` pipeline, session pooling, `./ai-client` & `./extension` |
| `@tuanmjnh/tm-mongo` | `packages/tm-mongo` | Injected-driver fail-fast MongoDB connection pooling |
| `@tuanmjnh/tm-nuxt` | `packages/tm-nuxt` | Optional Nuxt 4 runtimeConfig guard, route guard, `./server` auth/RBAC guard |
| `@tuanmjnh/tm-ui` | `packages/tm-ui` | Transport-agnostic Nuxt UI v4 components & AI management UI |
| `@tuanmjnh/tm-hub-client` | `packages/tm-hub-client` | Optional TM Hub Control Plane SDK |
| `@tuanmjnh/tm-cut-core` | `packages/tm-cut-core` | Pure TMCut video editing engine (isolated) |

## Commands & Verification Gates

```bash
pnpm install             # Install & link workspace packages
pnpm build               # Build all packages and examples
pnpm typecheck           # Run tsc --noEmit across all packages
pnpm test                # Run unit & conformance tests across workspace
pnpm check:boundaries    # Verify zero tm-hub-client imports in standalone packages & scan for secrets
pnpm pack:verify         # Pack and import-verify every publishable tarball
```

## Documentation Reading Path

Start at [docs/README.md](./docs/README.md) -> [docs/package-catalog.md](./docs/package-catalog.md) -> [docs/decisions/README.md](./docs/decisions/README.md) -> [docs/contracts/tm-admin-public-api-v1.md](./docs/contracts/tm-admin-public-api-v1.md) -> [docs/contracts/tm-data-contracts.md](./docs/contracts/tm-data-contracts.md).
