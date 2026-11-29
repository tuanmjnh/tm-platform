# RBAC and authorization

The permission model, what the shared evaluator guarantees, and where a server
check actually happens.

## Two halves, one home each

| Half | Lives in | Why |
|---|---|---|
| The capability **catalog** | each app's `shared/rbac.ts` | The codes name features that app has. The hub grants 53, the satellites 43; the difference is `tenants.*`, `content.read`/`content.write`, `ai.providers.*`, `ai.connections.write`, `ai.discover`. |
| The **evaluator** | `@tuanmjnh/tm-core` | A grant means the same thing everywhere, or the menu and the API disagree. |

Apps keep the `#shared/rbac` import path and re-export the evaluator from
`tm-core`. No call site changed when this moved.

## The permission model

A role stores permissions as `{ module, actions }` entries:

```ts
{ module: 'media', actions: ['upload', 'delete'] }
{ module: '*',    actions: ['*'] }        // full access, as the seeded root role
```

A **flat code** is `module.action` — `media.upload`. An action may itself contain
a dot (`apps.logs.read`), so splitting a flat code happens at the **first** dot
only. `flattenPermissions` and `groupFlatPermissions` own that round trip.

`allowedRoutes` is *derived*, never an independent permission source:
`computeAccessibleRouteIds` walks the route table and keeps a route when it has
no `requiredPermission` or the grant satisfies it.

## Evaluation, in order

`grantsCapability(permissions, capability, aliases?)`:

1. no permissions → `false`
2. `*` in the list, or the exact code → `true`
3. a legacy alias maps one of the grants onto the code → `true`
4. otherwise `false`

Root is a separate, earlier question. `isRootClaims(claims)` is true when
`role === 'root'`, or `roles` includes `'root'`, or `permissions` includes `'*'`.
Both token shapes exist in practice — hub tokens carry `roles`, older
locally-issued tokens carry `role` — and reading only one silently demotes the
other's root sessions.

## Legacy aliases

`LEGACY_PERMISSION_ALIASES` in `tm-core` is the single table, and it is
**one-way on purpose**: a new capability never implies a legacy grant.

```
media.write      -> media.upload
users.manage     -> users.create, users.update, users.delete
logs.read        -> apps.logs.read
content:read     -> content.read
content.create   -> content.write      (+ :create, update, :update, delete, :delete, publish, :publish)
```

The table is a dual-read window for roles seeded before the current codes
existed. Delete an entry once no stored role or user grant uses the legacy code.
A caller that needs a different table passes `aliases` explicitly — including
`{}` to drop the defaults.

Before consolidation this table had **four copies**: the hub's 12 entries,
`tm-trading`'s server copy with 3, and three satellites with none. A role holding
`content.publish` kept its page on the hub and lost it on every satellite.

## Server authorization

`tm-core` deliberately exports **no** H3 helper. It exports the decision:

```ts
isRootClaims(claims)
hasCapability(claims, capability, aliases?)
hasAnyCapability(claims, capabilities)
hasAllCapabilities(claims, capabilities)
canAccessApp(claims, targetAppId, claimsAppId?)
```

Each app wraps those with its own error shape. A wrapper does one thing the
shared helper cannot: it decides the HTTP status and message for this app's
clients.

`canAccessApp` accepts a token's own app id as a third argument, because the
helper has no way to read it off a claims type it does not own:

```ts
// tm-hub / tm-trading
canAccessAppShared(payload, targetAppId, payload?.appId)
```

Rule: a token belongs to exactly one app unless it is root or carries the
wildcard. Cross-app access is an explicit capability
(`platform.crossapp.read` / `.write`) — but **`canAccessApp` in `tm-core` does
not read it.** Verified:

```
canAccessApp({ appId: 'a', permissions: ['platform.crossapp.read'] }, 'b', 'a')  // false
canAccessApp({ appId: 'a', permissions: [] }, 'b', 'a')                          // false
canAccessApp({ appId: 'a', permissions: ['*'] }, 'b', 'a')                       // true
```

So cross-app reach is enforced one layer up, in the auth middleware of each app
(`tm-tools`, `tm-trading`, `tm-studio` each OR the two `platform.crossapp.*`
codes into their own `isRootOrCrossApp`). An app that calls `canAccessApp` and
expects it to honour a cross-app grant is wrong. `tm-hub-client`'s
`capabilities.canAccessApp` *does* check the codes, so the client and the shared
server helper disagree — keep the middleware check, or pass cross-app through a
capability check instead.

### What the server checks, per app

| App | Entry point | Notes |
|---|---|---|
| `tm-hub` | `server/utils/authz.ts` | `hasCapability`, `canAccessApp`, `isRoot` all delegate to `tm-core`. `requireAppAuth` (app id + secret) is hub-only and stays local. |
| `tm-tools` | `server/utils/authz.ts` | `isRootClaims` delegates. Its `server/middleware/rbac.ts` carries an **empty** `permissionMap`, so its `checkPermission` loop never runs — the effective gate is `server/middleware/auth.ts`, which does read both `platform.crossapp.*` codes. |
| `tm-studio` | `server/utils/serverAccess.ts` | One pure, default-deny function `evaluateServerAccess(path, method, auth)`. Root reads `role`, `roles[]` and the app's `capabilities[]` claim. Cross-app is handled in `server/middleware/auth.ts`, not here. |
| `tm-trading` | `server/utils/authz.ts` | The H3 error shape (`requireCapability`, `requireRootEvent`, `requireAppAccess`) stays; the decision moved. Cross-app again lives in the middleware. |

The `tm-studio` policy is worth copying: it is default-deny and pure, so a
direct `curl` reaches the same verdict as the UI, and its spec can call the real
function instead of a copy of its rules.

### Menu visibility is not authorization

The sidebar hides what a user cannot use. That is a UI decision, not a check. A
route that returns data must call a server guard, or a hidden page is still
reachable with a token and a `curl`.

## Verifying a change

The evaluator has unit tests in `packages/tm-core/tests/`:

- `rbac.test.mjs` — grant/flatten/group/route-projection assertions
- `authorization.test.mjs` — root spellings, any/all, cross-app, custom aliases

`pnpm test` in `packages/tm-core` runs them. If you change alias behaviour, add a
case there rather than to an app: the point of the shared table is that one
assertion covers every consumer.

## Not implemented

No policy engine (OPA, Cedar, Casbin) and no attribute-based rules. Permissions
are flat capability codes evaluated by the functions above. A policy library
becomes worth it when a rule needs two entities at once — "an admin may edit
users of their own tenant only" — which is currently hand-written per endpoint.
