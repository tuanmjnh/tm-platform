# @tuanmjnh/tm-hub-client


## 1.2.3

### Patch Changes

- `capabilities.has()` now resolves legacy grants one-way (mirrors tm-hub `shared/rbac.ts`): `content:read` / `content.create|update|delete|publish` were missing, and a new grant no longer satisfied a legacy code.
- `Capability` now lists `content.*`, `ai.*` and `tenants.create|update|delete`; `tenants.manage` is marked deprecated (never existed in the hub catalog).

## 1.2.2

### Patch Changes

- Rebuild for the next pinned release.
