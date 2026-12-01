import { AuthError } from './errors.js'
import { unauthenticatedSession } from './session.js'
import type {
  AuthCapabilities,
  AuthProvider,
  AuthSession,
  AuthSignInResult,
  AuthUser,
  PasswordCredentials
} from './types.js'

export interface HubAuthClientLike {
  auth: {
    login(credentials: { email: string; password: string }): Promise<{
      user?: { id: string; email?: string; name?: string; avatar_url?: string }
      requiresTotp?: boolean
      pendingTotpToken?: string
    }>
    me(): Promise<{ id: string; email?: string; name?: string; avatar_url?: string } | null>
    refresh(refreshToken: string): Promise<unknown>
    logout?(): Promise<void>
  }
}

export interface HubAuthAdapterOptions {
  id?: string
  getRefreshToken?: () => Promise<string | null | undefined> | string | null | undefined
}

function mapHubUser(user: { id: string; email?: string; name?: string; avatar_url?: string }, id: string): AuthUser {
  return {
    id: user.id,
    provider: id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatar_url
  }
}

/**
 * Optional adapter over an injected `@tuanmjnh/tm-hub-client` instance.
 * Imported via `@tuanmjnh/tm-auth/hub` so standalone apps never depend on Hub.
 */
export function createHubAuthProvider(
  hubClient: HubAuthClientLike,
  options: HubAuthAdapterOptions = {}
): AuthProvider {
  const id = options.id ?? 'tm-hub'
  const capabilities: AuthCapabilities = {
    password: true,
    oauth: false,
    magicLink: false,
    mfa: true,
    passkey: true,
    refresh: typeof options.getRefreshToken === 'function',
    revokeSessions: false
  }

  return {
    id,
    getCapabilities: () => capabilities,
    async getSession(): Promise<AuthSession> {
      try {
        const user = await hubClient.auth.me()
        if (!user) return unauthenticatedSession(capabilities.refresh)
        return {
          user: mapHubUser(user, id),
          state: 'authenticated',
          canRefresh: capabilities.refresh
        }
      } catch (err) {
        throw new AuthError('auth.provider_unavailable', 'Failed to fetch Hub session', {
          providerId: id,
          retryable: true,
          cause: err
        })
      }
    },
    async signInWithPassword(credentials: PasswordCredentials): Promise<AuthSignInResult> {
      const res = await hubClient.auth.login(credentials)
      if (res.requiresTotp) {
        return {
          session: unauthenticatedSession(false),
          mfaRequired: true,
          pendingChallengeToken: res.pendingTotpToken
        }
      }
      if (!res.user) {
        throw new AuthError('auth.invalid_credentials', 'Hub login did not return a user', { providerId: id })
      }
      return {
        session: {
          user: mapHubUser(res.user, id),
          state: 'authenticated',
          canRefresh: capabilities.refresh
        }
      }
    },
    async refreshSession(): Promise<AuthSession> {
      const token = await options.getRefreshToken?.()
      if (!token) {
        throw new AuthError('auth.refresh_failed', 'Missing refresh token', { providerId: id })
      }
      await hubClient.auth.refresh(token)
      return this.getSession()
    },
    async signOut(): Promise<void> {
      await hubClient.auth.logout?.()
    }
  }
}
