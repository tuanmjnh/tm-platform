/**
 * Permission evaluation shared by every TM app.
 *
 * The capability catalog itself is app data (hub has 53 codes, satellites have
 * 43 — tenants and AI-provider codes are hub-only), so it stays in each app's
 * `shared/rbac.ts`. What must not differ is how a granted list is *evaluated*:
 * wildcard, exact match and legacy aliases have to behave the same in the
 * sidebar, the route guard and the API, or the menu offers what the server
 * refuses.
 */

export interface ModulePermission {
  module: string
  actions: string[]
}

/** Minimal route info needed to decide access — explicit permission, never inferred from path. */
export interface RouteAccessEntry {
  id: string
  requiredPermission?: string | null
}

/**
 * Legacy grant (pre-v1.2 code) -> capabilities it satisfies.
 *
 * Dual-read window only (ARCHITECTURE §41 Phase 0.5). One-way on purpose: a new
 * capability never implies a legacy grant. Delete an entry once no stored role
 * or user grant uses the legacy code.
 */
export const LEGACY_PERMISSION_ALIASES: Record<string, readonly string[]> = {
  'media.write': ['media.upload'],
  'users.manage': ['users.create', 'users.update', 'users.delete'],
  'logs.read': ['apps.logs.read'],
  // Website role seeds granted granular content actions before `content.write`
  // existed; keep those sessions working until the roles are re-seeded.
  'content:read': ['content.read'],
  'content.create': ['content.write'],
  'content:create': ['content.write'],
  'content.update': ['content.write'],
  'content:update': ['content.write'],
  'content.delete': ['content.write'],
  'content:delete': ['content.write'],
  'content.publish': ['content.write'],
  'content:publish': ['content.write']
}

/**
 * The single permission check: wildcard, exact capability, or legacy alias.
 * Client menu gating and server enforcement both call this so the menu can
 * never offer something the API rejects.
 */
export function grantsCapability(
  permissions: readonly string[] | null | undefined,
  capability: string,
  aliases: Record<string, readonly string[]> = LEGACY_PERMISSION_ALIASES
): boolean {
  if (!permissions?.length) return false
  if (permissions.includes('*') || permissions.includes(capability)) return true
  return permissions.some(p => aliases[p]?.includes(capability))
}

/** Full access: permissions contain module `*` with action `*` (e.g. seeded root role). */
export function isFullAccessRole(permissions?: ModulePermission[] | null): boolean {
  return (permissions || []).some(p => p.module === '*' && (p.actions.includes('*') || p.actions.length === 0))
}

/** All routes allowed: allowedRoutes contains `*`. */
export function hasAllRoutes(allowedRoutes?: string[] | null): boolean {
  return (allowedRoutes || []).includes('*')
}

/** Flat `module.action` codes from `{ module, actions }` entries (the `*` module is skipped). */
export function flattenPermissions(permissions?: ModulePermission[] | null): string[] {
  const flat: string[] = []
  for (const p of permissions || []) {
    if (p.module === '*') continue
    for (const a of p.actions) flat.push(`${p.module}.${a}`)
  }
  return flat
}

/**
 * Group flat permission codes (`apps.read`, `apps.logs.read`) back into
 * `{ module, actions }` entries. Split at the FIRST dot only — actions may
 * contain dots (e.g. `logs.read`).
 */
export function groupFlatPermissions(flat?: string[] | null): ModulePermission[] {
  const grouped = new Map<string, string[]>()
  for (const code of flat || []) {
    const idx = code.indexOf('.')
    if (idx <= 0) continue
    const module = code.slice(0, idx)
    const action = code.slice(idx + 1)
    const list = grouped.get(module)
    if (!list) grouped.set(module, [action])
    else if (!list.includes(action)) list.push(action)
  }
  return Array.from(grouped.entries()).map(([module, actions]) => ({ module, actions }))
}

/**
 * The claims a grant check reads. Both token shapes in use are accepted:
 * hub tokens carry `roles: ['root', …]`, legacy locally-issued tokens carry
 * `role: 'root'`. Reading only one shape silently ignores the other's root
 * sessions.
 */
export interface GrantClaims {
  role?: string
  roles?: string[] | null
  permissions?: string[] | null
}

/** Root: the role name, or the `*` wildcard. Kept as claims-only so it stays pure. */
export function isRootClaims(claims: GrantClaims | null | undefined): boolean {
  if (!claims) return false
  return claims.role === 'root'
    || (Array.isArray(claims.roles) && claims.roles.includes('root'))
    || (Array.isArray(claims.permissions) && claims.permissions.includes('*'))
}

/**
 * One capability check for a request: root short-circuits, then the shared
 * evaluator. Server routes and client menus call this so a menu can never offer
 * something the API refuses.
 */
export function hasCapability(
  claims: GrantClaims | null | undefined,
  capability: string,
  aliases: Record<string, readonly string[]> = LEGACY_PERMISSION_ALIASES
): boolean {
  if (isRootClaims(claims)) return true
  return grantsCapability(claims?.permissions, capability, aliases)
}

/** Any of `capabilities` granted. */
export function hasAnyCapability(claims: GrantClaims | null | undefined, capabilities: string[]): boolean {
  return capabilities.some(c => hasCapability(claims, c))
}

/** All of `capabilities` granted. */
export function hasAllCapabilities(claims: GrantClaims | null | undefined, capabilities: string[]): boolean {
  return capabilities.every(c => hasCapability(claims, c))
}

/**
 * A token belongs to exactly one app unless it is root/wildcard. Cross-app
 * grants are carried as explicit capabilities, never inferred.
 */
export function canAccessApp(claims: GrantClaims | null | undefined, targetAppId: string, claimsAppId?: string): boolean {
  if (!claims) return false
  if (isRootClaims(claims)) return true
  return !!claimsAppId && claimsAppId === targetAppId
}

/**
 * Accessible Routes are CALCULATED from role permissions + route.requiredPermission —
 * never stored as an independent authorization source (ARCHITECTURE §1/§4).
 *
 * - full-access role -> `['*']`
 * - route without requiredPermission -> accessible within the app (public scope)
 * - route with requiredPermission -> accessible iff the role grants that capability
 *
 * Evaluated through `grantsCapability`, so a legacy grant keeps its routes
 * instead of silently losing them when the role rows are re-seeded.
 */
export function computeAccessibleRouteIds(
  routes: RouteAccessEntry[],
  permissions?: ModulePermission[] | null,
  aliases: Record<string, readonly string[]> = LEGACY_PERMISSION_ALIASES
): string[] {
  if (isFullAccessRole(permissions)) return ['*']
  const flat = flattenPermissions(permissions)
  const ids: string[] = []
  for (const r of routes) {
    if (!r.requiredPermission || grantsCapability(flat, r.requiredPermission, aliases)) ids.push(r.id)
  }
  return ids
}

export * from './authorize.js'
