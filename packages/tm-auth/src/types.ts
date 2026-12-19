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
  mfaMode?: MfaChallengeMode
  pendingChallengeToken?: string
}

export type AuthListener = (session: AuthSession) => void

// 2FA / TOTP
export type MfaChallengeMode = 'verify' | 'setup'

export interface MfaCredentials {
  pendingChallengeToken: string
  code?: string
  recoveryCode?: string
}

export interface MfaStatus {
  enabled: boolean
  recoveryCodesRemaining: number
  requiredByPolicy?: boolean
  enrolledAt?: string | null
  lastVerifiedAt?: string | null
}

export interface MfaSetupResult {
  secret: string
  otpauthUri: string
  qrDataUrl?: string
}

export interface MfaConfirmResult {
  enabled: true
  recoveryCodes: string[]
  recoveryCodesRemaining: number
  session?: AuthSession
}

// Passkey (WebAuthn) — JSON-compatible option/response bags keep this package free of @simplewebauthn/* runtime lock-in.
export interface PasskeyCredentialSummary {
  id: string
  credentialId: string
  name?: string
  deviceType?: string
  backedUp?: boolean
  transports?: string[]
  createdAt: string
  lastUsedAt?: string | null
}

export interface PasskeyStartResult<TOptions = Record<string, unknown>> {
  challengeId: string
  options: TOptions
}

export interface PasskeyFinishInput<TResponse = Record<string, unknown>> {
  challengeId: string
  response: TResponse
  name?: string
}

export interface AuthProvider {
  readonly id: string
  getCapabilities(): AuthCapabilities
  getSession(options?: { signal?: AbortSignal }): Promise<AuthSession>
  signInWithPassword?(credentials: PasswordCredentials): Promise<AuthSignInResult>
  signOut(): Promise<void>
  refreshSession?(): Promise<AuthSession>
  subscribe?(listener: AuthListener): () => void
  dispose?(): Promise<void> | void

  // 2FA / TOTP
  verifyMfa?(credentials: MfaCredentials): Promise<AuthSignInResult>
  getMfaStatus?(): Promise<MfaStatus>
  setupMfa?(options?: { pendingChallengeToken?: string }): Promise<MfaSetupResult>
  confirmMfa?(input: { code: string; pendingChallengeToken?: string }): Promise<MfaConfirmResult>
  disableMfa?(input: { password: string; code?: string; recoveryCode?: string }): Promise<void>

  // Passkey (WebAuthn)
  startPasskeyLogin?(input?: { email?: string }): Promise<PasskeyStartResult>
  finishPasskeyLogin?(input: PasskeyFinishInput): Promise<AuthSignInResult>
  startPasskeyRegistration?(): Promise<PasskeyStartResult>
  finishPasskeyRegistration?(input: PasskeyFinishInput): Promise<PasskeyCredentialSummary>
  listPasskeys?(): Promise<PasskeyCredentialSummary[]>
  deletePasskey?(credentialId: string): Promise<void>
}

export interface JwtVerificationPolicy {
  issuer: string
  audience: string | readonly string[]
  algorithms?: readonly ('HS256')[]
  clockToleranceSeconds?: number
}

export type TokenVerifier = (token: string) => Promise<AuthUser> | AuthUser
