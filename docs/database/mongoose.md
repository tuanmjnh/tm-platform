# Mongoose and `tm-mongo`

How a TM app keeps one mongoose copy, one pool per database, and fails fast
instead of hanging.

## Why the app injects mongoose

`@tuanmjnh/tm-mongo` declares **no** dependency on mongoose. Two copies of
mongoose in one process means two `ObjectId` classes: an id from one copy fails
`instanceof` against the other, and the resulting bug reads like corrupt data.

The package therefore takes the connection factory as a parameter:

```ts
import mongoose, { type Connection } from 'mongoose'
import { createMongoConnectionManager } from '@tuanmjnh/tm-mongo'

const mongo = createMongoConnectionManager<Connection>({
  createConnection: (uri, options) => mongoose.createConnection(uri, options)
})
```

The generic is what keeps the package driver-agnostic — it never names mongoose's
types.

## Getting a connection

```ts
const conn = await mongo.get(
  process.env.MONGODB_URI,
  'tm-studio',      // registry key: one pool per name
  'tm-studio',      // database name
  { maxPoolSize: 5 } // passed to createConnection
)

if (!conn?.db) return null   // unset or unreachable — fail soft at the call site
```

`null` is a legitimate answer, not an error: an app whose Mongo is optional must
degrade (local vault only) rather than crash on boot.

`conn.db` is the native `Db`, usable with a structural store such as
`createMongoAIConfigStore`. `conn.getClient()` returns the underlying client for
a driver-level operation.

## Behaviour the package guarantees

| Situation | What happens |
|---|---|
| Two imports of the package | Same pool — the registry lives on `globalThis` |
| Dev HMR re-import | Same pool, no reconnect storm |
| Concurrent first calls | One connect promise, shared |
| Mongo down | `bufferCommands: false` + timeouts → the call fails fast |
| Repeated failure | A cooldown (default 30 s) before the next attempt |
| URI or database changed | Old pool closed, new one opened |
| `error` / `disconnected` event | Cache entry cleared; next call reconnects (cooldown applies) |
| Blank URI | Resolves `null` |

The cooldown is the part that keeps a down database from turning into a connection
storm: without it every request in a burst opens a fresh attempt.

## Registry key collision

Pools are keyed by name. Two managers created with the same name share whichever
pool was created first — including its URI. If an app talks to two databases,
the names must differ.

`__tmMongoRegistry` is deliberately not `__mongoRegistry`, so a transitional
wrapper around the old helper can coexist during a migration, each with its own
pool per name. Do not rename it to "tidy up": doing so silently merges the two
pools.

## Schema and indexing

The package owns no schema. Each app defines its models where it uses them. Two
rules that are not optional:

- **Idempotency needs a unique index**, not an in-memory `Set`.
  `tm-trading`'s `alerts.alertKey` is unique for exactly this reason: a retried
  webhook must not create a second alert.
- **A derived field is computed once, at write.** Storing a projection and
  recomputing it on read is how two readers end up disagreeing.

## Shutdown

```ts
await mongo.close()   // closes every pool this manager opened
```

Call it from the process exit path. An Electron app that quits without closing
leaves sockets the OS has to reap, which shows up as a slow restart.
