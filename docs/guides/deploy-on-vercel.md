# Deploying on Vercel with Standalone Providers

## 1. Server-Only Environment Variables

Place all provider credentials in Vercel **Server Environment Variables** (never `NUXT_PUBLIC_*`):

```dotenv
# Auth (standalone custom JWT or Supabase)
AUTH_JWT_SECRET=replace-with-32-byte-secret
AUTH_JWT_ISSUER=https://app.example.com
AUTH_JWT_AUDIENCE=my-app

# Storage (S3 / Cloudflare R2)
STORAGE_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
STORAGE_REGION=auto
STORAGE_BUCKET=app-assets
STORAGE_ACCESS_KEY_ID=replace-with-key-id
STORAGE_SECRET_ACCESS_KEY=replace-with-secret-key

# AI Remote Endpoint
AI_BASE_URL=https://ai-gateway.example.com/v1
AI_API_KEY=replace-with-ai-key
CF_ACCESS_CLIENT_ID=optional-tunnel-client-id
CF_ACCESS_CLIENT_SECRET=optional-tunnel-client-secret
```

## 2. Vercel Server Route Checklist

1. Authenticate the incoming request (`verifyBearerToken` or `verifySupabaseServerUser`).
2. Authorize the operation (`resolveAccessContext` + `requirePermission`).
3. Resolve endpoint & secrets server-side (`createEnvSecretResolver`).
4. Validate endpoint URL (`assertSafeRemoteAiEndpoint`).
5. Enforce request timeout (`AbortSignal` + `AI_REQUEST_TIMEOUT_MS`) and model allowlist.
6. Redact secrets/headers before logging (`redactSecrets`, `redactHeaders`).
