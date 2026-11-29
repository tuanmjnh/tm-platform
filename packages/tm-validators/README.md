# @tuanmjnh/tm-validators

Zod schemas for the shapes that cross a boundary, plus the types inferred from
them.

## Install

```bash
pnpm add @tuanmjnh/tm-validators
```

`zod@^4` is the only dependency.

## What is in it

| Schema | Infers |
|---|---|
| `ApiResponseSchema(dataSchema)` | `ApiResponse<T>` — the hub's response envelope |
| `ApiErrorSchema` | `ApiError` |
| `PaginationParamsSchema` | `PaginationParams` |
| `AIConnectionModeSchema` | `'hub' \| 'app' \| 'local'` |
| `AIProviderProtocolSchema` | `'openai-compatible' \| 'anthropic' \| 'google' \| 'custom'` |
| `AIConnectionOwnerTypeSchema` | `'hub' \| 'app' \| 'device'` |
| `ProviderDefinitionSchema` | `ProviderDefinition` |
| `ModelDefinitionSchema` | `ModelDefinition` |
| `AIConnectionMetadataSchema` | `AIConnectionMetadata` |

```ts
import { ApiResponseSchema, ModelDefinitionSchema } from '@tuanmjnh/tm-validators'

const body = ApiResponseSchema(ModelDefinitionSchema).parse(await res.json())
```

## Why schemas and types are separate packages

`@tuanmjnh/tm-types` holds the type; this package holds the check. A client that
only needs the type imports `tm-types` and pulls in no schema library. A server
that must validate imports this package.

Duplicating the definition is the trade: one place would be tidier, but it would
push Zod into every browser bundle that only wanted a type.

## Rules

- **Validate at the boundary, not in the middle.** A schema on a request body or
  an upstream response earns its place; a schema on a value your own code created
  does not.
- **`.parse()` throws; that is the point.** A caller that wants a boolean uses
  `.safeParse()`. Do not wrap `parse` in a try/catch that returns `undefined` —
  that turns a validation failure into a confusing downstream error.
- **A widened enum is a minor bump; a narrowed one is major** — a client sending
  the removed value starts failing validation.
