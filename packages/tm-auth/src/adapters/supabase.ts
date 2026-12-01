import { AuthError } from '../errors.js'
import { unauthenticatedSession } from '../session.js'
import type {
  AuthCapabilities,
  AuthListener,
  AuthProvider,
  AuthSession,
  AuthSignInResult,
  AuthUser,
  PasswordCredentials
} from '../types.js'

export interface SupabaseUserLike {
  id: string
  email?: string
  user_metadata?: Record<string, unknown>
  app_metadata?: Record<string, unknown>
  email_confirmed_at?: string | null
}

export interface SupabaseSessionLike {
  user: SupabaseUserLike
  expires_at?: number
}

export interface SupabaseAuthClientLike {
  auth: {
    getSession(): Promise<{ data: { session: SupabaseSessionLike | null }; error: { message: string } | null }>
    getUser?(jwt?: string): Promise<{ data: { user: SupabaseUserLike | null }; error: { message: string } | null }>
    signInWithPassword?(credentials: { email: string; password: string }): Promise<{
      data: { session: SupabaseSessionLike | null; user: SupabaseUserLike | null }
      error: { message: string; status?: number } | null
    }>
    signOut(): Promise<{ error: { message: string } | null }>
    refreshSession?(): Promise<{ data: { session: SupabaseSessionLike | null }; error: { message: string } | null }>
    onAuthStateChange?(callback: (event: string, session: SupabaseSessionLike | null) => void): {
      data: { subscription: { unsubscribe(): void } }
    }
  }
}

function mapSupabaseUser(user: SupabaseUserLike, providerId: string): AuthUser {
  const meta = user.user_metadata ?? {}
  return {
    id: user.id,
    provider: providerId,
    email: user.email,
    name: typeof meta.full_name === 'string'
      ? meta.full_name
      : typeof meta.name === 'string'
        ? meta.name
        : undefined,
    avatarUrl: typeof meta.avatar_url === 'string' ? meta.avatar_url : undefined,
    emailVerified: Boolean(user.email_confirmed_at),
    claims: {
      ...(user.app_metadata ?? {}),
      user_metadata: meta
    }
  }
}

function mapSupabaseSession(session: SupabaseSessionLike | null, providerId: string, canRefresh: boolean): AuthSession {
  if (!session?.user) return unauthenticatedSession(canRefresh)
  return {
    user: mapSupabaseUser(session.user, providerId),
    state: 'authenticated',
    expiresAt: typeof session.expires_at === 'number'
      ? new Date(session.expires_at * 1000).toISOString()
      : undefined,
    canRefresh
  }
}

/**
 * Adapts an injected Supabase client (`@supabase/supabase-js`) into the
 * normalized `AuthProvider` contract. Keep service-role clients strictly server-side.
 */
export function createSupabaseAuthProvider(
  client: SupabaseAuthClientLike,
  options: { id?: string } = {}
): AuthProvider {
  const id = options.id ?? 'supabase'
  const capabilities: AuthCapabilities = {
    password: typeof client.auth.signInWithPassword === 'function',
    oauth: true,
    magicLink: true,
    mfa: true,
    passkey: false,
    refresh: typeof client.auth.refreshSession === 'function',
    revokeSessions: false
  }

  let activeUnsubscribe: (() => void) | null = null

  return {
    id,
    getCapabilities: () => capabilities,
    async getSession(): Promise<AuthSession> {
      const { data, error } = await client.auth.getSession()
      if (error) {
        throw new AuthError('auth.provider_unavailable', error.message, { providerId: id, retryable: true })
      }
      return mapSupabaseSession(data.session, id, capabilities.refresh)
    },
    async signInWithPassword(credentials: PasswordCredentials): Promise<AuthSignInResult> {
      if (!client.auth.signInWithPassword) {
        throw new AuthError('auth.unsupported', 'signInWithPassword not supported', { providerId: id })
      }
      const { data, error } = await client.auth.signInWithPassword(credentials)
      if (error) {
        throw new AuthError('auth.invalid_credentials', error.message, { providerId: id })
      }
      return {
        session: mapSupabaseSession(data.session, id, capabilities.refresh)
      }
    },
    async refreshSession(): Promise<AuthSession> {
      if (!client.auth.refreshSession) {
        throw new AuthError('auth.unsupported', 'refreshSession not supported', { providerId: id })
      }
      const { data, error } = await client.auth.refreshSession()
      if (error) {
        throw new AuthError('auth.refresh_failed', error.message, { providerId: id, retryable: true })
      }
      return mapSupabaseSession(data.session, id, capabilities.refresh)
    },
    async signOut(): Promise<void> {
      const { error } = await client.auth.signOut()
      if (error) {
        throw new AuthError('auth.provider_unavailable', error.message, { providerId: id, retryable: true })
      }
    },
    subscribe(listener: AuthListener): () => void {
      if (!client.auth.onAuthStateChange) return () => {}
      // Prevent duplicate listeners across HMR/navigation.
      activeUnsubscribe?.()
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        listener(mapSupabaseSession(session, id, capabilities.refresh))
      })
      activeUnsubscribe = () => data.subscription.unsubscribe()
      return () => {
        activeUnsubscribe?.()
        activeUnsubscribe = null
      }
    },
    dispose(): void {
      activeUnsubscribe?.()
      activeUnsubscribe = null
    }
  }
}

/**
 * Server-only helper to verify a Supabase access token against Supabase Auth
 * without trusting client-supplied user IDs or roles.
 */
export async function verifySupabaseServerUser(
  serverClient: SupabaseAuthClientLike,
  accessToken: string,
  providerId = 'supabase'
): Promise<AuthUser> {
  if (!serverClient.auth.getUser) {
    throw new AuthError('auth.unsupported', 'Supabase client does not expose auth.getUser()', { providerId })
  }
  const token = String(accessToken || '').trim()
  if (!token) {
    throw new AuthError('auth.unauthenticated', 'Missing access token', { providerId })
  }
  const { data, error } = await serverClient.auth.getUser(token)
  if (error || !data.user) {
    throw new AuthError('auth.invalid_token', error?.message || 'Invalid Supabase access token', {
      providerId
    })
  }
  return mapSupabaseUser(data.user, providerId)
}
