# @tuanmjnh/tm-core

Framework-free runtime helpers shared by every TM app: formatting, slugs, text,
encoding, image/Markdown utilities, route and menu trees, and the RBAC evaluator.

No dependencies. No Vue, no Nuxt, no Node builtin, no Electron. It loads in a
browser bundle, a Nitro server and an Electron main process unchanged.

## Install

```bash
pnpm add @tuanmjnh/tm-core
```

## Groups

| Area | Examples |
|---|---|
| Format | `formatDate`, `formatNumber`, `formatTimeAgo`, `formatCurrencyAmount` |
| Localization | `resolveLocalized`, `normalizeLocalizedRecord`, `isSafeLocaleKey` |
| Web / SEO / Pagination | `sanitizePublicHref`, `normalizeRedirectFromPath`, `normalizeRedirectToPath`, `formatSeoTitle`, `clampPagination` |
| Slug / text | `slugify`, `toSlug`, `toCamelCase`, `toSnakeCase`, `removeVietnameseAccents`, `countStats`, `sortLinesAsc`, `removeDuplicateLines` |
| Encoding | `encodeBase64`, `decodeBase64Safe`, `encodeHex`, `encodeJwt`, `decodeJwt`, `b64urlToBuf`, `bufToB64url` |
| Hashing | `md5`, `sha256`, `runHash` |
| Media | `sanitizeSvg`, `minifySvg`, `isImage`, `isIconify`, `cleanImageUrl` |
| Random | `generatePassword`, `generateUuid`, `generateApiKey`, `generatePin`, `generateRealisticFingerprint` |
| Async | `createInflight`, `runBatchPool` |
| Errors | `getErrorMessage`, `getApiErrorStatus`, `getErrorKey` |
| Trees | `buildRouteTree`, `filterMenuTree` |
| RBAC | `grantsCapability`, `isRootClaims`, `hasCapability`, `hasAnyCapability`, `hasAllCapabilities`, `canAccessApp`, `computeAccessibleRouteIds`, `flattenPermissions`, `groupFlatPermissions`, `isFullAccessRole`, `hasAllRoutes`, `LEGACY_PERMISSION_ALIASES` |
| Providers | `createPlatform`, `ProviderRegistry`, `resolveConfigLayers`, `validateProviderConfig`, `createEnvSecretResolver`, `createMapSecretResolver`, `redactSecrets`, `redactHeaders`, `assertNoSecretsInPublicConfig`, `ProviderError`, `UnsupportedCapabilityError` |

## The two pieces other packages depend on

### Menu filtering

```ts
import { filterMenuTree } from '@tuanmjnh/tm-core'

// A group survives only through a surviving child; a node with no
// requiredPermission is visible to any signed-in user.
const visible = filterMenuTree(nav, capability => grantsCapability(permissions, capability))
```

`hasPermission` is injected on purpose: resolving a capability belongs to whoever
owns the grant table. `@tuanmjnh/tm-ui`'s `useMenuTree` is the reactive wrapper.

### Permission evaluation

```ts
import { grantsCapability, isRootClaims } from '@tuanmjnh/tm-core'

grantsCapability(['media.write'], 'media.upload')   // true, via the legacy alias
isRootClaims({ roles: ['root'] })                   // true  (hub token)
isRootClaims({ role: 'root' })                      // true  (legacy token)
```

The **catalog** of capabilities is app data and does not live here — the hub has
53 codes, the satellites 43. Only the evaluation is shared, so a grant means the
same thing in the sidebar, the route guard and the API.

Full model: `docs/rbac.md` in the repository root.

## Platform notes

`downloadFile` (in `src/io`) is the one browser-only export: it drives `document`
and `URL`. It guards with `typeof document !== 'undefined'` and returns early on a
server, so calling it from Nitro is a no-op rather than a crash — but do not rely
on it to save a file server-side.

## Build

`tsup` emits ESM + CJS + declarations into `dist/`, which is committed so a
GitHub install needs no build step. Changing a public interface is a versioned
change: see `docs/migration.md` at the repository root.
