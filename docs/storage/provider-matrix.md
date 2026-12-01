# Storage Provider Catalog & Capability Matrix

Reconciled against `tm-hub/server/modules/storage/registry.ts` and `tm-lingo/server/providers/registry.ts`.

## Supported & Planned Providers

| Preset ID | Hub Alias | Protocol / Subpath | Status | Multipart | Signed URL | Notes |
|---|---|---|---|---|---|---|
| `aws-s3` | `aws_s3` | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | Virtual-hosted or path-style |
| `cloudflare-r2` | `cloudflare_r2` | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | `region: 'auto'`, `pathStyle: true` |
| `backblaze-b2` | `backblaze_b2` | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | Bare hostnames auto-prefixed with `https://`; `pathStyle: true` |
| `minio` | — | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | Set `allowPrivateEndpoint: true` for local/LAN MinIO |
| `filebase` | `filebase` | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | `https://s3.filebase.com`, `region: 'us-east-1'`, `pathStyle: true` |
| `storj` | `storj` | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | `https://gateway.storjshare.io`; `supportsCopy: false` on Storj gateway |
| `wasabi` | — | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | S3-compatible |
| `digitalocean-spaces` | — | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | S3-compatible |
| `vultr-object-storage` | — | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | S3-compatible |
| `hetzner-object-storage` | — | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | S3-compatible |
| `linode-object-storage` | — | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | S3-compatible |
| `s3-compatible` | `s3_compatible`, `s3_custom` | `s3` (`./s3`) | `implemented-and-tested` | Yes | Yes | Generic custom S3 endpoint |
| `supabase-storage` | `supabase_storage` | `supabase` (`./supabase`) | `implemented-and-tested` | No | Yes | Also works over S3 endpoint via `./s3` if S3 keys are configured |
| `uploadthing` | `uploadthing` | `uploadthing` (`./uploadthing`) | `implemented-and-tested` | No | No | Uses `UPLOADTHING_TOKEN` + injected `UTApi`; `stat` unsupported |
| `local-fs` | — | `local` (`./local`) | `implemented-and-tested` | No | No | Server-only, strictly confined to `rootDir` |
| `gcs` | — | `gcs` | `planned` | — | — | Native GCS driver planned post-MVP |
| `azure-blob` | — | `azure` | `planned` | — | — | Native Azure Blob driver planned post-MVP |
| `firebase-storage` | — | `firebase` | `planned` | — | — | Native Firebase Storage driver planned post-MVP |
