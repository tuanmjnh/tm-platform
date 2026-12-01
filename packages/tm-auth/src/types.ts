export type AuthState =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'refreshing'
  | 'error'

export interface AuthUser {
  id: string
  provider: string
  issuer?: string
  email?: string
  name?: string
  avatarUrl?: string
  emailVerified?: boolean
  claims?: Record<string, unknown>
}

export interface AuthSession {
  user: AuthUser | null
  state: AuthState
  expiresAt?: string
  issuedAt?: string
  canRefresh: boolean
}

export interface AuthCapabilities {
  password: boolean
  oauth: boolean
  magicLink: boolean
  mfa: boolean
  passkey: boolean
  refresh: boolean
  revokeSessions: boolean
}

export interface PasswordCredentials {
  email: string
  password: string
}

export interface AuthSignInResult {
  session: AuthSession
  mfaRequired?: boolean
  pendingChallengeToken?: string
}

export type AuthListener = (session: AuthSession) => void

export interface AuthProvider {
  readonly id: string
  getCapabilities(): AuthCapabilities
  getSession(options?: { signal?: AbortSignal }): Promise<AuthSession>
  signInWithPassword?(credentials: PasswordCredentials): Promise<AuthSignInResult>
  signOut(): Promise<void>
  refreshSession?(): Promise<AuthSession>
  subscribe?(listener: AuthListener): () => void
  dispose?(): Promise<void> | void
}

export interface JwtVerificationPolicy {
  issuer: string
  audience: string | readonly string[]
  algorithms?: readonly ('HS256')[]
  clockToleranceSeconds?: number
}

export type TokenVerifier = (token: string) => Promise<AuthUser> | AuthUser
