# TM Hub Integration Gap Report (Phase 0)

- **Audit date**: 2026-12-01
- **Source inspected (read-only)**: `tm-hub` (`d:\Applications\tm-hub`) and `packages/tm-hub-client` (`1.2.3`)

Per §1 ("Hard repository boundary"), `tm-hub` was not modified. Gaps below are documented for future Hub-adapter alignment and optional Hub updates.

---

## 1. AI Provider Management Gaps (§26 Baseline vs Target)

| Capability | Current `tm-hub` & `tm-hub-client` | Target Standalone Platform (§26) | Gap / Adapter Handling |
|---|---|---|---|
| **AI Quota / Usage API** | No usage/quota module, route, or modal exists in `tm-hub`; `tm-hub-client.ai` has only `catalog` and `chat`. | `AIUsageProvider` + `AIUsageQuotaModal` with honest `unsupported` / `not_authorized` / `available` states. | Hub adapter must report `status: 'unsupported'` for `getUsage` until Hub implements a usage endpoint. Never fabricate 0% or 100%. |
| **Model List Pagination** | `ConnectionModelsModal.vue` fetches full model array and slices client-side (`displayLimit = 50`, Load more / Show all). No cursor pagination on `/api/v1/apps/:id/ai/models`. | Server-side cursor pagination (`connectionId`, `q`, `cursor`, `limit`, `enabled`, `capability`, `source` -> `{ items, nextCursor, hasMore }`). | Hub adapter can adapt Hub's array response into an `AIModelPage` wrapper (`hasMore: false`) while standalone DB stores implement true keyset pagination. |
| **Default Model Field** | Stored as free-form `config.AI_MODEL` via connection PATCH. | Typed `defaultModelId` domain field + atomic `setDefaultModel` / `clearDefaultModel` validated server-side. | Hub adapter maps `defaultModelId <-> config.AI_MODEL` for backward compatibility. |
| **Connection Test in Dropdown** | `ai-providers.vue` exposes `testConnection` as a separate control rather than inside the connection action dropdown. | `Test connection` included in `AIConnectionActionsMenu` (with per-connection/action loading state). | Platform UI (`tm-ui`) will include `Test connection` in the dropdown; Hub adapter delegates if/when Hub exposes a test endpoint, or marks unsupported. |
| **Local Endpoint Routing** | Hosted Hub cannot reach developer `localhost` URLs (`127.0.0.1`). | Explicit `mode: 'hub' | 'app' | 'local'` + local/tunnel handling; Hub relay never receives `localhost` URLs. | Keep `mode` explicit in `tm-ai-client`; Hub adapter only handles `mode: 'hub'`. |

---

## 2. Storage Gateway Gaps

- `tm-hub-client.storage` implements object/folder/grant operations (`initUpload`, `completeUpload`, `abortUpload`, `createDownloadGrant`, `getObject`, `listObjects`, `deleteObject`, `copyObject`, `createFolder`, `deleteFolder`) and explicitly reports `capabilities.multipartUpload: false` when backed by Supabase Storage.
- **Adapter rule**: The optional Hub Storage adapter for `tm-storage` must read `capabilities` from Hub and surface `UnsupportedCapabilityError` when `multipartUpload` is `false`.

---

## 3. RBAC / Navigation Gaps

- `tm-hub-client` (`1.2.3`) duplicates `LEGACY_PERMISSION_ALIASES` and `grantsCapability` internally instead of importing or matching `tm-core`.
- `tm-hub-client` README still has outdated wording around app-owned menu aliases (already noted in `docs/audits/platform-package-boundaries.md`).
