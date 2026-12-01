import { AuthError } from './errors.js'
import type { AuthListener, AuthProvider, AuthSession } from './types.js'

export interface AuthSessionManager {
  getState(): AuthSession
  loadSession(options?: { signal?: AbortSignal }): Promise<AuthSession>
  refresh(): Promise<AuthSession>
  signOut(): Promise<void>
  subscribe(listener: AuthListener): () => void
  dispose(): Promise<void>
}

export function unauthenticatedSession(canRefresh = false): AuthSession {
  return {
    user: null,
    state: 'unauthenticated',
    canRefresh
  }
}

/**
 * Per-instance (SSR-safe) auth session manager with single-flight refresh
 * deduplication and explicit listener cleanup.
 */
export function createAuthSessionManager(provider: AuthProvider): AuthSessionManager {
  let current: AuthSession = {
    user: null,
    state: 'loading',
    canRefresh: provider.getCapabilities().refresh
  }
  const listeners = new Set<AuthListener>()
  let inflightRefresh: Promise<AuthSession> | null = null
  let providerUnsubscribe: (() => void) | null = null

  function emit(next: AuthSession): AuthSession {
    current = next
    for (const listener of listeners) {
      listener(current)
    }
    return current
  }

  if (provider.subscribe) {
    providerUnsubscribe = provider.subscribe((session) => {
      emit(session)
    })
  }

  async function loadSession(options?: { signal?: AbortSignal }): Promise<AuthSession> {
    emit({ ...current, state: 'loading' })
    try {
      const next = await provider.getSession(options)
      return emit(next)
    } catch (err) {
      emit({
        user: null,
        state: 'error',
        canRefresh: provider.getCapabilities().refresh
      })
      throw err
    }
  }

  async function refresh(): Promise<AuthSession> {
    if (!provider.refreshSession) {
      throw new AuthError('auth.unsupported', `Provider "${provider.id}" does not support session refresh`, {
        providerId: provider.id
      })
    }
    if (inflightRefresh) return inflightRefresh

    emit({ ...current, state: 'refreshing' })
    inflightRefresh = (async () => {
      try {
        const next = await provider.refreshSession!()
        return emit(next)
      } catch (err) {
        emit(unauthenticatedSession(false))
        if (err instanceof AuthError) throw err
        throw new AuthError('auth.refresh_failed', 'Failed to refresh session', {
          providerId: provider.id,
          retryable: true,
          cause: err
        })
      } finally {
        inflightRefresh = null
      }
    })()

    return inflightRefresh
  }

  async function signOut(): Promise<void> {
    await provider.signOut()
    emit(unauthenticatedSession(false))
  }

  function subscribe(listener: AuthListener): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  async function dispose(): Promise<void> {
    listeners.clear()
    providerUnsubscribe?.()
    providerUnsubscribe = null
    await provider.dispose?.()
  }

  return {
    getState: () => current,
    loadSession,
    refresh,
    signOut,
    subscribe,
    dispose
  }
}
