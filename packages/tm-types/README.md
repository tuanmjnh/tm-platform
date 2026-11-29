# @tuanmjnh/tm-types

Shared TypeScript contracts for the TM ecosystem: API envelopes, AI provider
shapes, documentation records.

Types only. Nothing here runs, nothing validates, nothing touches a network or a
database — which is why both a Nuxt client and a Nitro server can import it.

## Install

```bash
pnpm add @tuanmjnh/tm-types
```

## What is in it

| Module | Contents |
|---|---|
| `./api` | request/response envelopes and pagination shapes shared by the hub API |
| `./ai` | provider, model and connection shapes used by `tm-ai-client` and the hub catalog |
| `./docs` | document and section records |

```ts
import type { ApiResponse, AIProvider } from '@tuanmjnh/tm-types'
```

## Rules

- **A type describes a wire shape, not a database row.** If it names a column
  that never crosses a boundary, it belongs in the app.
- **No Zod, no validation.** A runtime check belongs in `@tuanmjnh/tm-validators`;
  keeping the two apart is what lets a client import types without pulling in a
  schema library.
- **Adding an optional field is a minor bump.** Removing one, or narrowing one, is
  major — see `docs/migration.md` in the repository root.
