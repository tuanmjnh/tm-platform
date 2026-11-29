# Database

The persistence model across the platform: which store each app uses, what is
shared, and what a driver package may and may not do.

## There is no shared ORM, on purpose

A lowest-common-denominator ORM costs more than it saves here. The applications
use two engines with different strengths, and each keeps the idioms of its own:

| Engine | Apps | Used for |
|---|---|---|
| Supabase (PostgreSQL) | `tm-hub` | identities, roles, routes, configs, connections, audit, push subscriptions |
| MongoDB | `tm-tools`, `tm-studio`, `tm-trading` (own DBs) | app-local AI config, media/workspace records, engine results |
| SQLite / files | Electron desktop apps | local-only vault and settings |

Cross-engine sharing happens at **the shape**, not at the driver: DTOs live in
`@tuanmjnh/tm-types`, validation in `@tuanmjnh/tm-validators`, and each app maps
them onto its own client.

## `tm-mongo`: a pool, not an adapter

`@tuanmjnh/tm-mongo` has no mongoose dependency. The app passes a
`createConnection` function, so every app keeps exactly one mongoose copy
(two copies is the classic "different `ObjectId` class" bug).

What it standardises is the failure behaviour:

- pools are cached on `globalThis` by name, so dev HMR and repeated imports
  reuse one connection
- concurrent callers share a single connect promise
- `bufferCommands: false` plus timeouts → a request fails fast when Mongo is down
- a failed attempt starts a cooldown (default 30 s) before the next try
- changing the URI or database name closes the old pool and reconnects
- an empty or blank URI resolves `null` instead of throwing

Two managers that use the same pool name share whichever pool was created first.
The registry key is `__tmMongoRegistry`, separate from tm-hub's legacy
`__mongoRegistry`, so a transitional wrapper can coexist.

```ts
const mongo = createMongoConnectionManager<Connection>({
  createConnection: (uri, options) => mongoose.createConnection(uri, options)
})
const conn = await mongo.get(process.env.MONGODB_URI, 'tm-studio', 'tm-studio', { maxPoolSize: 5 })
if (!conn?.db) return null        // fail soft, not a crash
```

## Supabase in `tm-hub`

- Queries use `getSupabaseAdmin()` (the service key); the app is the authorization
  boundary, not row-level security alone. An endpoint must still check the
  capability — RLS is a second net, not the only one.
- Errors go through `throwDbError(error, contextPath)` so the response shape and
  the log context stay uniform.
- Secrets in `connections` and secret `app_configs` rows are encrypted with
  AES-256-GCM before write.

### The tables that matter

| Table | Holds | Notes |
|---|---|---|
| `apps` | app id, tenant, `secret_key` | `secret_key` authenticates server-to-server calls |
| `users`, `user_app_roles` | identity, per-app role assignment | `roles: ['root']` for a super admin with no explicit role |
| `roles` | `{ module, actions }[]`, `allowed_routes` | `allowed_routes` is derived by the seed, not authored |
| `system_routes` | the menu projection | never the source; the seed rewrites it from the app's nav file |
| `app_configs` | typed config rows, app or tenant scope | secrets encrypted, publics served unauthenticated |
| `connections` | provider credentials | natural key `(app_id, provider, name)` |
| `refresh_tokens` | rotation state | `expires_at` from `AUTH_REFRESH_TOKEN_EXPIRY` |

## Capability matrix

What each driver can actually do — measured, not assumed.

| Capability | Supabase (`tm-hub`) | Mongo (`tm-mongo`) | Local file / SQLite |
|---|---|---|---|
| Joins | yes (SQL) | manual (`$lookup`, or two reads) | no |
| Transactions | yes | multi-document sessions only | SQLite only |
| Encryption at rest | provider-managed | provider-managed | app-managed (`sealSecret`) |
| Tenant-scoped rows | yes (`tenant_id`) | per-database isolation | per-profile directory |
| Serverless-friendly pooling | pgbouncer / Data API | needs the pool cache above | n/a |
| Migrations | SQL, applied by the seed CLI | schema-on-write | n/a |

"Serverless-friendly" is the reason the AI config stores take an injected
`Db`/client rather than opening their own connection: a Vercel function must not
create a pool per invocation.

## Not implemented

**Planned:** `tm-db-supabase` / `tm-db-mongo`, database adapters behind one
interface with conformance tests.

What exists instead is four small, honest pieces: `tm-mongo` for pooling,
`tm-ai-client`'s three config-store drivers
(`createMongoAIConfigStore`, `createSupabaseAIConfigStore`,
`createLocalStorageAIConfigStore`), and each app's own repository module. An
app that needs a second engine adds a driver in its own `server/`, not in the
platform, until a second consumer proves the interface.

If you need a schema right now, the drivers above are the reference: each takes
an already-open client and a collection/table name, so you can copy its shape
without adopting a framework.

See also: [`database/supabase.md`](./supabase.md),
[`database/mongoose.md`](./mongoose.md).
