# @tuanmjnh/tm-auth

Standalone-first authentication contracts, SSR-isolated session manager, and
adapters for app-owned JWTs, Supabase Auth, and optional TM Hub (`./hub`).

Zero runtime dependencies. Does not import `@tuanmjnh/tm-hub-client` in the
standalone entrypoint.

## Install

```bash
pnpm add @tuanmjnh/tm-auth
```

## Adapters

- `createCustomTokenAuthProvider` + `createHmacJwtVerifier` + `verifyBearerToken` (standalone app-owned JWT/session)
- `createSupabaseAuthProvider` + `verifySupabaseServerUser` (injected Supabase client; keep service-role server-only)
- `createHubAuthProvider` via `@tuanmjnh/tm-auth/hub` (optional Hub adapter)
