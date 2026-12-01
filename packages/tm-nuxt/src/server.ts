import { verifyBearerToken, type AuthUser, type TokenVerifier } from '@tuanmjnh/tm-auth'
import {
  requirePermission,
  resolveAccessContext,
  type AccessContext,
  type AuthorizationOptions,
  type ResourceScope
} from '@tuanmjnh/tm-core'

export interface ServerAuthGuardOptions {
  verifyToken: TokenVerifier
  resolvePermissions?: (user: AuthUser) => Promise<readonly string[]> | readonly string[]
  appId?: string
  tenantId?: string
}

export interface ServerRequestLike {
  headers: Record<string, string | string[] | undefined>
}

function readHeader(headers: Record<string, string | string[] | undefined>, name: string): string | undefined {
  const target = name.toLowerCase()
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) {
      return Array.isArray(v) ? v[0] : v
    }
  }
  return undefined
}

/**
 * Creates a stateless, per-request SSR/Nitro authorization guard.
 * Never stores user/session state in module-level globals.
 */
export function createServerAuthGuard(options: ServerAuthGuardOptions) {
  async function authenticate(req: ServerRequestLike): Promise<{ user: AuthUser; access: AccessContext }> {
    const authHeader = readHeader(req.headers, 'authorization')
    const user = await verifyBearerToken(authHeader, options.verifyToken)
    const extraPerms = options.resolvePermissions ? await options.resolvePermissions(user) : undefined
    const access = resolveAccessContext(
      {
        userId: user.id,
        issuer: user.issuer,
        role: typeof user.claims?.role === 'string' ? user.claims.role : undefined,
        roles: Array.isArray(user.claims?.roles) ? (user.claims.roles as string[]) : undefined,
        permissions: Array.isArray(user.claims?.permissions) ? (user.claims.permissions as string[]) : undefined
      },
      {
        appId: options.appId,
        tenantId: options.tenantId,
        permissions: extraPerms
      }
    )
    if (!access) {
      throw new Error('Failed to resolve access context for verified user')
    }
    return { user, access }
  }

  async function require(
    req: ServerRequestLike,
    permission: string,
    resource?: ResourceScope,
    authzOptions?: AuthorizationOptions
  ): Promise<{ user: AuthUser; access: AccessContext }> {
    const ctx = await authenticate(req)
    requirePermission(ctx.access, permission, resource, authzOptions)
    return ctx
  }

  return { authenticate, require }
}
