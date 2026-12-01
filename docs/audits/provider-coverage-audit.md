# Provider Coverage Audit (Phase 0)

- **Audit date**: 2026-12-01
- **Commit**: `main` @ `d32c83b`

Status definitions (per spec §16.3):
- `implemented-and-tested`: Real adapter, capability declaration, error handling, and unit/conformance tests exist.
- `implemented-partially`: Adapter or preset exists, but missing full lifecycle, capability flags, pagination, or conformance coverage.
- `catalog-only`: Present in static catalog (`AI_PROVIDERS` or Hub metadata) without a dedicated verified protocol adapter or conformance test.
- `planned`: Target catalog item not yet implemented.
- `unsupported`: Explicitly not supported.

---

## 1. AI Providers (`packages/tm-ai-client`)

Currently `tm-ai-client/src/client.ts` routes only two protocol adapters: `anthropicAdapter` (`provider === 'anthropic'`) and `openAICompatibleAdapter` (all other providers).

| Provider ID | Display Name | Protocol / Adapter | Status | Notes / Gaps |
|---|---|---|---|---|
| `openai` | OpenAI | `openai-compatible` | `implemented-partially` | Chat, SSE stream, `/models` list tested; missing structured output/tools/usage quota APIs & paginated discovery. |
| `anthropic` | Anthropic | `anthropic` | `implemented-partially` | Messages chat & SSE stream; missing dedicated `/v1/models` pagination & usage API. |
| `google_ai` | Google AI (Gemini) | `openai-compatible` preset | `catalog-only` | Uses Gemini OpenAI-compat endpoint; native Gemini API features not yet adapted/verified. |
| `groq`, `deepseek`, `mistral`, `together`, `cerebras`, `cohere`, `github_models`, `nvidia`, `amd_radeon`, `huggingface`, `zhipu` | Various presets | `openai-compatible` preset | `catalog-only` | Static entries in `AI_PROVIDERS` (`providers.ts`); no per-provider conformance verification yet. |
| `openrouter` | OpenRouter | `openai-compatible` preset | `catalog-only` | Gateway provenance (`gatewayProviderId` / `upstreamProvider`) not tracked yet. |
| `ollama`, `lm_studio`, `localai`, `vllm`, `sglang`, `llama_cpp`, `freellmapi` | Local / Self-hosted | `openai-compatible` | `planned` / `implemented-partially` | Generic local OpenAI-compatible URL works via `AIClient` with `mode: 'local'`, but dedicated profiles, health checks, and FreeLLMAPI contract verification are pending (Phase 4/5). |
| `azure_openai`, `aws_bedrock`, `google_vertex`, `xai`, `perplexity` | Native / Cloud | Native or preset | `planned` | Not in `AI_PROVIDERS` yet. |
| Hub AI Relay | TM Hub Relay | `tm-hub-client.ai` | `implemented-partially` | `catalog` and `chat` exist in `tm-hub-client`; no `AIClient` adapter wrapper or quota support. |

---

## 2. Storage Providers

| Provider / Family | Package | Status | Notes |
|---|---|---|---|
| Hub Storage Gateway | `@tuanmjnh/tm-hub-client` (`client.storage`) | `implemented-partially` | Supports `connections`, `initUpload`, `completeUpload`, `abortUpload`, `createDownloadGrant`, `getObject`, `listObjects`, `listFolders`, `deleteObject`, `copyObject`, `createFolder`, `deleteFolder`. `multipartUpload` is explicitly `false` for Supabase Storage. |
| Standalone `tm-storage` contract | — | `planned` | Target for Phase 3. |
| S3-compatible (AWS S3, R2, MinIO, B2 S3, Spaces, etc.) | `tm-storage-s3` | `planned` | Target for Phase 3 (single shared S3 driver + branded presets). |
| Supabase Storage (standalone) | `tm-storage-supabase` | `planned` | Target for Phase 3. |
| Local filesystem (server-only) | `tm-storage-local` | `planned` | Target for Phase 3. |
| GCS / Azure Blob / Firebase Storage | `tm-storage-*` | `planned` | Post-MVP / Phase 3+ as justified. |

---

## 3. Auth Providers

| Provider | Package | Status | Notes |
|---|---|---|---|
| Hub IAM Auth | `@tuanmjnh/tm-hub-client` (`client.auth`) | `implemented-and-tested` | `login`, `register`, `me`, `permissions`, `refresh`, `verifyTotp`, `passkeyLoginFinish`, etc. Hub-dependent. |
| Standalone `tm-auth` contract | `tm-auth` | `planned` | Target for Phase 2. |
| App-owned JWT / Session | `tm-auth` | `planned` | Target for Phase 2 (P0). |
| Supabase Auth | `tm-auth-supabase` / `tm-auth/supabase` | `planned` | Target for Phase 2 (P0/P1). |
| OIDC / Firebase Auth | `tm-auth-*` | `planned` | P2. |
