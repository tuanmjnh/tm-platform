# `@tuanmjnh/tm-data-contracts`

Canonical **persisted MongoDB collection contracts**, Zod v4 document schemas, inferred TypeScript types, and collection metadata registry shared by **TM-Admin** and **TM-Site**.

> **Boundary rule:** Describes stored MongoDB documents and compatibility metadata only. Does **not** export Mongoose models, MongoDB connections, or public HTTP DTOs (`@tuanmjnh/tm-admin-contracts`).  
> Full field-by-field audit (collection names, indexes, ownership, sensitivity, compatibility notes): [docs/contracts/tm-data-contracts.md](../../docs/contracts/tm-data-contracts.md).

---

## Subpath Exports

| Subpath | Contents | Runtime |
|---|---|---|
| `@tuanmjnh/tm-data-contracts` | All persisted collection schemas + registry | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/common` | ObjectId, Timestamp, LocalizedRecord, soft-delete, metadata helpers | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/registry` | `COLLECTION_REGISTRY`, `getCollectionContract` | 0 deps (pure data) |
| `@tuanmjnh/tm-data-contracts/config` | `system_configs`, `companies`, `languages` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/navigation` | `menus`, `menu_items`, `site_menus` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/catalog` | `categories`, `products` + `PRODUCT_PRIVATE_FIELDS` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/content` | `posts`, `static_pages`, `content_redirects` | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/commerce` | `inquiries`, `promotions`, `orders` (`OrderAdminDocSchema` & `OrderSiteCompatDocSchema`) | Zod v4 (`^4.6.7`) |
| `@tuanmjnh/tm-data-contracts/types` | Pure `export type` document interfaces (0 B Zod runtime) | **0 B runtime** |

---

## Usage (Model / Repository Compatibility Check)

```ts
import { ProductDocSchema, PRODUCT_PRIVATE_FIELDS } from '@tuanmjnh/tm-data-contracts/catalog';
import { getCollectionContract } from '@tuanmjnh/tm-data-contracts/registry';

const meta = getCollectionContract('products');
const doc = ProductDocSchema.parse(rawMongoDoc);
```
