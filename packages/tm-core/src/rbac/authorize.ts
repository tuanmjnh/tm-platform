import {
  canAccessApp,
  hasCapability,
  isRootClaims,
  LEGACY_PERMISSION_ALIASES,
  type GrantClaims
} from './index.js'

export interface AccessContext {
  userId: string
  issuer?: string
  appId?: string
  tenantId?: string
  roles: readonly string[]
  permissions: readonly string[]
  isRoot: boolean
}

export interface ResourceScope {
  appId?: string
  tenantId?: string
  resourceType?: string
  resourceId?: string
  ownerId?: string
}

export interface AuditDecision {
  allowed: boolean
  permission: string
  reason: string
  userId?: string
  appId?: string
  tenantId?: string
  resourceType?: string
  resourceId?: string
}

export interface AuthorizationOptions {
  aliases?: Record<string, readonly string[]>
  onAuditDecision?: (decision: AuditDecision) => void
}

export class AuthorizationError extends Error {
  readonly code = 'authz.forbidden' as const
  readonly status = 403
  readonly permission: string

  constructor(permission: string, message = `Forbidden: missing "${permission}"`) {
    super(message)
    this.name = 'AuthorizationError'
    this.permission = permission
  }
}

export interface PrincipalInput extends GrantClaims {
  userId?: string
  id?: string
  sub?: string
  issuer?: string
  appId?: string
  tenantId?: string
}

/**
 * Resolves a verified server principal into a normalized `AccessContext`.
 * Returns `null` (default-deny) if the principal is missing or has no user ID.
 */
export function resolveAccessContext(
  principal: PrincipalInput | null | undefined,
  source?: { appId?: string; tenantId?: string; permissions?: readonly string[] }
): AccessContext | null {
  if (!principal) return null
  const userId = String(principal.userId || principal.id || principal.sub || '').trim()
  if (!userId) return null

  const roles: string[] = []
  if (typeof principal.role === 'string' && principal.role.trim()) {
    roles.push(principal.role.trim())
  }
  if (Array.isArray(principal.roles)) {
    for (const r of principal.roles) {
      if (typeof r === 'string' && r.trim() && !roles.includes(r.trim())) {
        roles.push(r.trim())
      }
    }
  }

  // Union of role/principal permissions and verified external permission source.
  const permSet = new Set<string>()
  for (const p of principal.permissions ?? []) {
    if (typeof p === 'string' && p.trim()) permSet.add(p.trim())
  }
  for (const p of source?.permissions ?? []) {
    if (typeof p === 'string' && p.trim()) permSet.add(p.trim())
  }

  const permissions = Array.from(permSet)
  const isRoot = isRootClaims({ role: principal.role, roles, permissions })

  return {
    userId,
    issuer: principal.issuer,
    appId: source?.appId ?? principal.appId,
    tenantId: source?.tenantId ?? principal.tenantId,
    roles,
    permissions,
    isRoot
  }
}

function checkScope(ctx: AccessContext, resource?: ResourceScope): string | null {
  if (ctx.isRoot) return null
  if (resource?.appId && !canAccessApp({ roles: [...ctx.roles], permissions: [...ctx.permissions] }, resource.appId, ctx.appId)) {
    return 'app_scope_mismatch'
  }
  if (resource?.tenantId && ctx.tenantId !== resource.tenantId) {
    return 'tenant_scope_mismatch'
  }
  if (resource?.ownerId && resource.ownerId !== ctx.userId) {
    return 'resource_owner_mismatch'
  }
  return null
}

/** Evaluates whether `ctx` is authorized for `permission` within optional `resource` scope. */
export function can(
  ctx: AccessContext | null | undefined,
  permission: string,
  resource?: ResourceScope,
  options: AuthorizationOptions = {}
): boolean {
  const emit = (allowed: boolean, reason: string): boolean => {
    options.onAuditDecision?.({
      allowed,
      permission,
      reason,
      userId: ctx?.userId,
      appId: resource?.appId ?? ctx?.appId,
      tenantId: resource?.tenantId ?? ctx?.tenantId,
      resourceType: resource?.resourceType,
      resourceId: resource?.resourceId
    })
    return allowed
  }

  if (!ctx || !ctx.userId) return emit(false, 'missing_context')

  const scopeFailure = checkScope(ctx, resource)
  if (scopeFailure) return emit(false, scopeFailure)

  const granted = hasCapability(
    { roles: [...ctx.roles], permissions: [...ctx.permissions] },
    permission,
    options.aliases ?? LEGACY_PERMISSION_ALIASES
  )
  return emit(granted, granted ? 'granted' : 'missing_permission')
}

export function hasAny(
  ctx: AccessContext | null | undefined,
  permissions: readonly string[],
  resource?: ResourceScope,
  options: AuthorizationOptions = {}
): boolean {
  return permissions.some(p => can(ctx, p, resource, options))
}

export function hasAll(
  ctx: AccessContext | null | undefined,
  permissions: readonly string[],
  resource?: ResourceScope,
  options: AuthorizationOptions = {}
): boolean {
  return permissions.every(p => can(ctx, p, resource, options))
}

/** Enforces authorization on a server boundary; throws `AuthorizationError` (403) on denial. */
export function requirePermission(
  ctx: AccessContext | null | undefined,
  permission: string,
  resource?: ResourceScope,
  options: AuthorizationOptions = {}
): AccessContext {
  if (!can(ctx, permission, resource, options) || !ctx) {
    throw new AuthorizationError(permission)
  }
  return ctx
}
