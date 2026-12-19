import { AuthError } from './errors.js'
import { unauthenticatedSession } from './session.js'
import type {
  AuthCapabilities,
  AuthProvider,
  AuthSession,
  AuthSignInResult,
  AuthUser,
  MfaChallengeMode,
  MfaConfirmResult,
  MfaCredentials,
  MfaSetupResult,
  MfaStatus,
  PasskeyCredentialSummary,
  PasskeyFinishInput,
  PasskeyStartResult,
  PasswordCredentials
} from './types.js'

export interface HubUserLike {
  id: string
  email?: string
  name?: string
  avatar_url?: string
}

export interface HubSignInResponseLike {
  user?: HubUserLike
  requiresTotp?: boolean
  pendingTotpToken?: string
  pendingChallengeToken?: string
  mfaMode?: MfaChallengeMode
}

export interface HubAuthClientLike {
  auth: {
    login(credentials: { email: string; password: string }): Promise<HubSignInResponseLike>
    me(): Promise<HubUserLike | null>
    refresh(refreshToken: string): Promise<unknown>
    logout?(): Promise<void>
    verifyTotp?(credentials: MfaCredentials): Promise<HubSignInResponseLike>
    getMfaStatus?(): Promise<MfaStatus>
    setupMfa?(options?: { pendingChallengeToken?: string }): Promise<MfaSetupResult>
    confirmMfa?(input: { code: string; pendingChallengeToken?: string }): Promise<MfaConfirmResult>
    disableMfa?(input: { password: string; code?: string; recoveryCode?: string }): Promise<void>
    startPasskeyLogin?(input?: { email?: string }): Promise<PasskeyStartResult>
    finishPasskeyLogin?(input: PasskeyFinishInput): Promise<HubSignInResponseLike>
    startPasskeyRegistration?(): Promise<PasskeyStartResult>
    finishPasskeyRegistration?(input: PasskeyFinishInput): Promise<PasskeyCredentialSummary>
    listPasskeys?(): Promise<PasskeyCredentialSummary[]>
    deletePasskey?(credentialId: string): Promise<void>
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

function unsupported(id: string, method: string): never {
  throw new AuthError('auth.unsupported', `Hub client does not support ${method}`, { providerId: id })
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
  const auth = hubClient.auth
  const capabilities: AuthCapabilities = {
    password: true,
    oauth: false,
    magicLink: false,
    mfa: typeof auth.verifyTotp === 'function',
    passkey:
      typeof auth.startPasskeyLogin === 'function' || typeof auth.startPasskeyRegistration === 'function',
    refresh: typeof options.getRefreshToken === 'function',
    revokeSessions: false
  }

  function mapSignIn(res: HubSignInResponseLike): AuthSignInResult {
    if (res.requiresTotp) {
      return {
        session: unauthenticatedSession(false),
        mfaRequired: true,
        mfaMode: res.mfaMode ?? 'verify',
        pendingChallengeToken: res.pendingTotpToken ?? res.pendingChallengeToken
      }
    }
    if (!res.user) {
      throw new AuthError('auth.invalid_credentials', 'Hub auth did not return a user', { providerId: id })
    }
    return {
      session: {
        user: mapHubUser(res.user, id),
        state: 'authenticated',
        canRefresh: capabilities.refresh
      }
    }
  }

  return {
    id,
    getCapabilities: () => capabilities,
    async getSession(): Promise<AuthSession> {
      try {
        const user = await auth.me()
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
      return mapSignIn(await auth.login(credentials))
    },
    async verifyMfa(credentials: MfaCredentials): Promise<AuthSignInResult> {
      if (typeof auth.verifyTotp !== 'function') return unsupported(id, 'verifyTotp')
      return mapSignIn(await auth.verifyTotp(credentials))
    },
    async getMfaStatus(): Promise<MfaStatus> {
      if (typeof auth.getMfaStatus !== 'function') return unsupported(id, 'getMfaStatus')
      return auth.getMfaStatus()
    },
    async setupMfa(optionsArg?: { pendingChallengeToken?: string }): Promise<MfaSetupResult> {
      if (typeof auth.setupMfa !== 'function') return unsupported(id, 'setupMfa')
      return auth.setupMfa(optionsArg)
    },
    async confirmMfa(input: { code: string; pendingChallengeToken?: string }): Promise<MfaConfirmResult> {
      if (typeof auth.confirmMfa !== 'function') return unsupported(id, 'confirmMfa')
      return auth.confirmMfa(input)
    },
    async disableMfa(input: { password: string; code?: string; recoveryCode?: string }): Promise<void> {
      if (typeof auth.disableMfa !== 'function') return unsupported(id, 'disableMfa')
      await auth.disableMfa(input)
    },
    async startPasskeyLogin(input?: { email?: string }): Promise<PasskeyStartResult> {
      if (typeof auth.startPasskeyLogin !== 'function') return unsupported(id, 'startPasskeyLogin')
      return auth.startPasskeyLogin(input)
    },
    async finishPasskeyLogin(input: PasskeyFinishInput): Promise<AuthSignInResult> {
      if (typeof auth.finishPasskeyLogin !== 'function') return unsupported(id, 'finishPasskeyLogin')
      return mapSignIn(await auth.finishPasskeyLogin(input))
    },
    async startPasskeyRegistration(): Promise<PasskeyStartResult> {
      if (typeof auth.startPasskeyRegistration !== 'function') return unsupported(id, 'startPasskeyRegistration')
      return auth.startPasskeyRegistration()
    },
    async finishPasskeyRegistration(input: PasskeyFinishInput): Promise<PasskeyCredentialSummary> {
      if (typeof auth.finishPasskeyRegistration !== 'function') return unsupported(id, 'finishPasskeyRegistration')
      return auth.finishPasskeyRegistration(input)
    },
    async listPasskeys(): Promise<PasskeyCredentialSummary[]> {
      if (typeof auth.listPasskeys !== 'function') return unsupported(id, 'listPasskeys')
      return auth.listPasskeys()
    },
    async deletePasskey(credentialId: string): Promise<void> {
      if (typeof auth.deletePasskey !== 'function') return unsupported(id, 'deletePasskey')
      await auth.deletePasskey(credentialId)
    },
    async refreshSession(): Promise<AuthSession> {
      const token = await options.getRefreshToken?.()
      if (!token) {
        throw new AuthError('auth.refresh_failed', 'Missing refresh token', { providerId: id })
      }
      await auth.refresh(token)
      return this.getSession()
    },
    async signOut(): Promise<void> {
      await auth.logout?.()
    }
  }
}
