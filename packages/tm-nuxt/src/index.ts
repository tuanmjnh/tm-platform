import type { AuthSession } from '@tuanmjnh/tm-auth'
import { ProviderError } from '@tuanmjnh/tm-core'

const PUBLIC_SECRET_KEY_PATTERN =
  /secret|token|password|api[-_]?key|service[-_]?role|private[-_]?key|client[-_]?secret/i

/**
 * Validates that no server secret or credential key was accidentally placed
 * inside `runtimeConfig.public` where Vite/Nuxt would bundle it for browsers.
 */
export function validateTmRuntimeConfig(runtimeConfig: {
  public?: Record<string, unknown>
  [key: string]: unknown
}): void {
  const pub = runtimeConfig.public
  if (!pub || typeof pub !== 'object') return

  const walk = (obj: Record<string, unknown>, path: string) => {
    for (const [key, value] of Object.entries(obj)) {
      const nextPath = path ? `${path}.${key}` : key
      if (value !== undefined && value !== null && value !== '') {
        if (PUBLIC_SECRET_KEY_PATTERN.test(key)) {
          throw new ProviderError(
            'provider.policy_violation',
            `Secret-like key "runtimeConfig.public.${nextPath}" must not be exposed to browser bundles`
          )
        }
        if (typeof value === 'object' && !Array.isArray(value)) {
          walk(value as Record<string, unknown>, nextPath)
        }
      }
    }
  }
  walk(pub, '')
}

export interface TmRouteGuardOptions {
  getSession: () => AuthSession
  hasPermission?: (permission: string) => boolean
  loginPath?: string
  forbiddenPath?: string
}

export type TmRouteGuardDecision =
  | { action: 'allow' }
  | { action: 'wait' }
  | { action: 'redirect'; to: string }

/**
 * Hydration-safe UX route guard. Never triggers redirect loops while auth state
 * is `'loading'`. Remember: UI route guards do not replace server enforcement.
 */
export function createTmRouteGuard(options: TmRouteGuardOptions) {
  const loginPath = options.loginPath ?? '/login'
  const forbiddenPath = options.forbiddenPath ?? '/403'

  return (route: { path: string; public?: boolean; requiredPermission?: string | null }): TmRouteGuardDecision => {
    if (route.public) return { action: 'allow' }
    const session = options.getSession()
    if (session.state === 'loading' || session.state === 'refreshing') {
      return { action: 'wait' }
    }
    if (session.state !== 'authenticated' || !session.user) {
      if (route.path === loginPath) return { action: 'allow' }
      return { action: 'redirect', to: loginPath }
    }
    if (route.requiredPermission && options.hasPermission && !options.hasPermission(route.requiredPermission)) {
      return { action: 'redirect', to: forbiddenPath }
    }
    return { action: 'allow' }
  }
}
