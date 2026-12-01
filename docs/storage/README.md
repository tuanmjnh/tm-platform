# Storage Foundation (`@tuanmjnh/tm-storage`)

`@tuanmjnh/tm-storage` provides standalone-first object storage contracts,
SSRF and path-traversal security guards, and protocol-first adapters.

## Package Subpaths

| Subpath | Runtime | Adapter |
|---|---|---|
| `@tuanmjnh/tm-storage` | Browser / Node / Edge | Contracts, `StorageError`, `assertSafeObjectKey`, `assertSafeEndpointUrl`, `STORAGE_PROVIDER_PRESETS`, `findStoragePreset`, `createMemoryStorageAdapter` |
| `@tuanmjnh/tm-storage/s3` | Node / Edge / Workers | `createS3CompatibleStorageAdapter` (WebCrypto SigV4 + `fetch` for AWS S3, R2, B2, MinIO, Wasabi, Filebase, Storj, Spaces, etc.) |
| `@tuanmjnh/tm-storage/supabase` | Browser (RLS) / Server | `createSupabaseStorageAdapter` (injected Supabase Storage client; `multipartUpload: false`) |
| `@tuanmjnh/tm-storage/uploadthing` | Server-only | `createUploadThingStorageAdapter` + `parseUploadThingToken` (injected `UTApi` using `UPLOADTHING_TOKEN`) |
| `@tuanmjnh/tm-storage/local` | Server-only (`node:fs`) | `createLocalFsStorageAdapter` (confined strictly to `rootDir`) |
| `@tuanmjnh/tm-storage/hub` | Server / App | `createHubStorageAdapter` (optional `@tuanmjnh/tm-hub-client` Storage Gateway wrapper) |

See [provider-matrix.md](./provider-matrix.md) for the complete provider catalog and capability matrix.
