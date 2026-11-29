# Navigation and menus

How a sidebar is built, who owns the menu, and what `system_routes` is for.

## Ownership: the app owns its menu

Each app declares its navigation in code and filters it locally. The hub's is
`shared/nav/hub-nav.ts`; a satellite has its own file. The sidebar composable and
the router guard both read it — no request, no cache, no loading state.

`system_routes` in PostgreSQL is a **projection**, not the source. The hub's seed
writes it from `hub-nav.ts`, so two readers stay correct:

- the admin routes page, which has to show what exists
- each role's derived `allowedRoutes`, computed from `requiredPermission`

Never hand-edit hub rows: the next seed overwrites them.

Child apps still fetch their tree via `GET /api/v1/apps/:appId/routes` today.
Moving them to the app-owned pattern is Phase 4 of the nav audit and is
**planned**.

## Menu node schema

`MenuNode` in `tm-core` is deliberately two fields — the minimum a node needs to
be gated and nested:

```ts
interface MenuNode {
  requiredPermission?: string | null
  children?: MenuNode[]
}
```

`buildRouteTree` uses a different, larger shape, `SystemRoute`
(`id`, `parentId`, `sort`, `children`); the two are separate on purpose.

An app's real node carries more (`path`, `label`, `icon`, `isVisible`, `id`,
`parentId`, `sort`). The shared helpers only require the fields above, so an
app's richer interface stays assignable — do not add an index signature to the
shared type; that is what blocked every app interface from satisfying it.

### Field semantics

`filterMenuTree` reads two fields:

| Field | Meaning |
|---|---|
| `requiredPermission` | `null`/absent → visible to any signed-in user. Otherwise a capability code. |
| `children` | A group. It survives only through a surviving child. A node with `children: []` is treated as a leaf. |

`buildRouteTree` reads two more:

| Field | Meaning |
|---|---|
| `sort` | Sibling order, ascending. Missing reads as `0`. |
| `parentId` | Names a parent row. A value naming a row outside the input falls back to a root, so a filtered API response never drops a node. |

Two behaviours worth pinning down, because both are easy to misread:

- **A group's own `requiredPermission` is ignored when it has children.** A group
  appears if any child survives, even when the caller lacks the group's code.
  Verified: `filterMenuTree([{ id: 'admin', requiredPermission: 'admin.read',
  children: [{ id: 'u', requiredPermission: 'users.read' }] }], c => c ===
  'users.read')` keeps `admin`. Treat the group code as decorative, or check the
  child codes; nothing here enforces both.
- **`filterMenuTree` does not inspect `href` or `sort`.** An item with
  `href: 'javascript:...'` survives any grant check, and input order is output
  order. Sanitising a URL and sorting a menu are the caller's job.

## The two shared helpers

### `filterMenuTree(nodes, hasPermission)`

Keeps only what the user may see:

- a node **with** children recurses; the copy is kept only if at least one child
  survives, so a filtered tree never carries an empty group
- a node **without** children survives through its own gate
- `hasPermission` is **injected**, not computed

Injection is the design decision that matters: resolving a capability (wildcard,
root, legacy alias) belongs to whoever owns the grant table. `tm-ui` therefore
needs no catalog and no policy.

```ts
import { filterMenuTree } from '@tuanmjnh/tm-core'

const visible = filterMenuTree(nav, capability => grantsCapability(permissions, capability))
```

### `buildRouteTree(flatRows)`

Turns flat rows into a nested tree:

1. sort all rows by `sort` ascending
2. create every node with `children: []`
3. attach each to its parent, or push it to the roots when the parent is absent

Two consequences worth knowing: children are already in sibling order (no second
sort), and an orphan stays a root instead of vanishing — which is why a filtered
API response is safe to pass straight in.

```ts
import { buildRouteTree } from '@tuanmjnh/tm-core'

const tree = buildRouteTree(rows)   // rows: { id, parentId?, sort?, ... }
```

## Reactive filtering in a Nuxt UI sidebar

`tm-ui` ships `useMenuTree`, a thin reactive wrapper:

```ts
const { filtered } = useMenuTree(nav, capability => grantsCapability(perms.value, capability))
```

It recomputes when the capability list changes, so a role switch re-renders the
sidebar without a refetch. The wrapper holds no policy of its own.

## Route access and the guard

The client guard (`app/middleware/auth.global.ts` in each app) asks a different
question than the sidebar: *may this path be loaded at all*. It reads the same
nav tree and the same `grantsCapability`, so a hidden page also cannot be entered
by typing its URL.

That is still a UI guarantee. The server guard is what protects the data — see
[`rbac.md`](./rbac.md#menu-visibility-is-not-authorization).

## Compatibility

| Behaviour | Status |
|---|---|
| `filterMenuTree`, `buildRouteTree` exports | Preserved across the consolidation |
| App-owned menu in `tm-hub` | Implemented |
| App-owned menu in satellites | **Planned** — they still fetch `GET /api/v1/apps/:appId/routes` |
| `system_routes` as projection | Implemented for the hub |
| Menu schema migration | None needed; both shapes coexist |

Same field, same meaning, same order everywhere. If you change `filterMenuTree`,
the group-dropping rule is the part consumers rely on most: a caller that sees an
empty parent in its sidebar should treat that as a bug in its own `hasPermission`,
not adjust the tree afterwards.
