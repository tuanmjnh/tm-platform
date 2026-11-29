# Supabase (PostgreSQL)

Supabase-specific setup, access rules and failure behaviour. The hub is the only
app in this platform that owns a Supabase project.

## Setup

1. Create the project, then put the URL and **service** key in the hub's `.env`:
   ```
   SUPABASE_URL=https://<project>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
   ```
   The service key bypasses row-level security, so it belongs to the server
   process only. Never expose it to a Nuxt public runtime config.
2. Run the hub's seed to create the schema and default rows:
   ```bash
   pnpm seed --app=hub
   ```
3. Verify with `pnpm dev` — a missing table surfaces as a `throwDbError` with the
   call site in the log, not as a silent empty list.

## Client and error handling

`getSupabaseAdmin()` in `server/modules/database/supabase.ts` returns the
service client. `isSupabaseConfigured()` guards code that must degrade instead of
crash (the app-secret check returns 503 rather than a stack trace).

Every failed query goes through `throwDbError(error, contextPath)`. The context
path is what makes a log line actionable — `modules/config/service.ts` tells you
where to look; a bare Supabase error does not.

## Semantics that bite

- **`.maybeSingle()` returns `data: null` and `error: null`** when no row matches.
  Treating that as "database error" turns every missing optional row into a 500.
- **`.eq('app_id', appId)` is not optional.** The service client sees every app's
  rows. A query that forgets the app filter leaks across tenants, and nothing in
  Postgres will stop it.
- **`upsert(..., { onConflict: 'app_id,key' })`** is how config rows are written;
  the conflict target must match the unique index or the write duplicates.
- **Empty string is a stored value.** Distinguish "row absent" from "row set to
  empty" before falling back to a tenant or default row.

## Security posture

The service key means **the application is the authorization boundary**. Row-level
security is a second net that catches a mistake; it is not the primary check.

Rules that follow from that:

1. An endpoint that reads another app's rows calls `canAccessApp` /
   `hasCapability` first — being on the server is not permission.
2. Secrets are encrypted before write (`encryptSecret`, AES-256-GCM under
   `AUTH_JWT_SECRET`) and decrypted only on an authorized read. There is no API
   path that returns a secret to a browser.
3. `secret_key` on `apps` authenticates server-to-server calls and is compared in
   constant time.
4. Transport is TLS-only; `SUPABASE_URL` must be `https://`.

## Known limits

- **No offline mode.** A hub with an unreachable database cannot authenticate
  anyone. Satellites keep working until their access token expires, because they
  verify the signature offline.
- **No migration tool in this repo.** Schema changes are applied by the seed CLI;
  a destructive change needs a hand-written migration and a backup first.
- **No connection pooler in front of it.** Each serverless invocation opens its
  own client. If hub invocation volume grows, add Supavisor/pgBouncer rather than
  a client-side pool — a Node pool does not survive a cold start.
