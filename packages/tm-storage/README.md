# @tuanmjnh/tm-storage

Standalone-first object storage contracts, capability model, SSRF/path-traversal
security guards, and protocol adapters.

## Subpaths

- `@tuanmjnh/tm-storage` — contracts, errors, security guards, complete `STORAGE_PROVIDER_PRESETS` catalog & lookup/filter helpers, `mergeStorageCatalog` (Hub + App storage catalog), `createMemoryStorageAdapter`
- `@tuanmjnh/tm-storage/s3` — WebCrypto SigV4 + `fetch` adapter for AWS S3, Cloudflare R2, MinIO, Wasabi, B2 S3, Spaces, etc.
- `@tuanmjnh/tm-storage/local` — server-only local filesystem adapter confined to `rootDir`
- `@tuanmjnh/tm-storage/supabase` — adapter for an injected Supabase Storage client (`multipartUpload: false`)
- `@tuanmjnh/tm-storage/hub` — optional adapter for `@tuanmjnh/tm-hub-client` Storage Gateway
