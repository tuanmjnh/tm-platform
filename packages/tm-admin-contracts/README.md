# `@tuanmjnh/tm-admin-contracts`

Versioned wire contracts, Zod v4 schemas, `z.infer` TypeScript DTOs, privacy checks, and an SSR/browser-safe typed public API client shared by **TM-Admin** (producer) and **TM-Site** (consumer).

> Status: **v1 public contracts implemented & tested** for `branding`, `bootstrap`, `products`, `pages`, `posts`, `redirects`, `inquiries`, and `push-config`.  
> Publication status: **Workspace / GitHub-pinned ready (`0.1.0`) — not yet published to npm**.  
> UI policy: Non-UI only. `tm-admin` and `tm-site` own their React/Tailwind/shadcn UI independently.

---

## Subpath Exports

| Subpath | Purpose | Runtime Cost |
|---|---|---|
| `@tuanmjnh/tm-admin-contracts/public/v1` | Settled v1 public Zod schemas, DTO types, `buildPublicMenuTree`, `buildPublicCategoryTree`, `buildLocalizedPath`, `createPublicAdminClient`, `assertNoPrivatePublicFields` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-admin-contracts/public` | Re-exports current default public version (`v1`) | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-admin-contracts/service/v1` | Server-to-server authenticated `/api/v1/service/*` contracts (`catalog`, `summary`, read-only `orders`) + `createServiceAdminClient` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-admin-contracts/common` | `LocaleCodeSchema`, `LocalizedTextSchema`, `PublicApiErrorSchema`, `FORBIDDEN_PUBLIC_FIELDS` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-admin-contracts/types` | Pure `export type` DTO declarations (zero runtime JS / Zod bytes in browser client bundles) | **0 B runtime** |

---

## Single-Source-of-Truth Usage

### 1. In TM-Admin (Producer Route / Tests)

```ts
import {
  parsePublicContract,
  PublicProductSchema,
  assertNoPrivatePublicFields,
  PublicCreateInquiryRequestSchema,
} from '@tuanmjnh/tm-admin-contracts/public/v1';

// 1. Validate incoming public inquiry payload (strips injected status/assignee/internalNote)
const parsedInput = PublicCreateInquiryRequestSchema.safeParse(body);

// 2. Validate outgoing serialized public DTO (strips unexpected fields; tests forbid private keys)
const publicItem = parsePublicContract(PublicProductSchema, serializedItem);
assertNoPrivatePublicFields(publicItem);
```

### 2. In TM-Site (SSR / Server Component / BFF Consumer)

```ts
import { createPublicAdminClient } from '@tuanmjnh/tm-admin-contracts/public/v1';
import type { PublicProduct, PublicBootstrapResponse } from '@tuanmjnh/tm-admin-contracts/types';

export const adminPublic = createPublicAdminClient({
  baseUrl: process.env.TM_ADMIN_URL!,
  defaultLocale: 'vi',
});

// Response is runtime-validated against the exact same Zod schema used by TM-Admin
const bootstrap: PublicBootstrapResponse = await adminPublic.getBootstrap({ locale: 'vi' });
const products: { items: PublicProduct[] } = await adminPublic.getProducts({ page: 1, limit: 20 });
```

### 3. In Browser Client Components (Zero Zod Runtime Bundle)

```ts
import type { PublicProduct, PublicBootstrapResponse } from '@tuanmjnh/tm-admin-contracts/types';
```

---

## Explicitly Blocked / Deferred Domains

Until unresolved owner gates in `tm-admin` are closed, the following areas are **not** settled v1 contracts:

- **Customer authentication** — Blocked by `D3`.
- **Checkout / order creation / cart mutations** — Blocked by `D5`.
- **Public order lookup & supplier PO lookup (`orders/lookup`, `supplier/orders`)** — Deferred pending security review of `S-08` (4-digit phone enumeration), `unitCost` exposure in `supplier/orders`, and `R-06` (`Money` minor-unit standardization).
- **Module enablement registry** — Blocked by `D4`.
