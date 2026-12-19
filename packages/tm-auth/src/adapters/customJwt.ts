import { AuthError } from '../errors.js'
import { unauthenticatedSession } from '../session.js'
import type {
  AuthCapabilities,
  AuthProvider,
  AuthSession,
  AuthSignInResult,
  AuthUser,
  JwtVerificationPolicy,
  MfaConfirmResult,
  MfaCredentials,
  MfaSetupResult,
  MfaStatus,
  PasskeyCredentialSummary,
  PasskeyFinishInput,
  PasskeyStartResult,
  PasswordCredentials,
  TokenVerifier
} from '../types.js'

function base64UrlToUint8Array(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (normalized.length % 4)) % 4
  const padded = normalized + '='.repeat(padLen)
  const binary = atob(padded)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

function decodeJsonSegment<T>(segment: string, label: string): T {
  try {
    const bytes = base64UrlToUint8Array(segment)
    const text = new TextDecoder().decode(bytes)
    return JSON.parse(text) as T
  } catch (err) {
    throw new AuthError('auth.invalid_token', `Malformed JWT ${label}`, { cause: err })
  }
}

export interface HmacJwtVerifierOptions extends JwtVerificationPolicy {
  secret: string | Uint8Array
  providerId?: string
  nowSeconds?: () => number
}

/**
 * Verifies HS256 JWTs using WebCrypto with strict algorithm, issuer, audience,
 * expiration, and not-before validation. Rejects `alg: none` and malformed tokens.
 */
export function createHmacJwtVerifier(options: HmacJwtVerifierOptions): TokenVerifier {
  const allowedAlgs = options.algorithms ?? ['HS256']
  const providerId = options.providerId ?? 'custom-jwt'
  const clockTolerance = options.clockToleranceSeconds ?? 0
  const audiences = Array.isArray(options.audience) ? options.audience : [options.audience]
  const rawKey = typeof options.secret === 'string'
    ? new TextEncoder().encode(options.secret)
    : options.secret

  let cachedKey: Promise<CryptoKey> | null = null
  function getKey(): Promise<CryptoKey> {
    if (!cachedKey) {
      cachedKey = globalThis.crypto.subtle.importKey(
        'raw',
        rawKey as BufferSource,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify']
      )
    }
    return cachedKey
  }

  return async (token: string): Promise<AuthUser> => {
    const parts = String(token || '').trim().split('.')
    if (parts.length !== 3) {
      throw new AuthError('auth.invalid_token', 'JWT must have 3 segments', { providerId })
    }

    const [headerB64, payloadB64, sigB64] = parts as [string, string, string]
    const header = decodeJsonSegment<{ alg?: string; typ?: string }>(headerB64, 'header')
    if (!header.alg || header.alg === 'none' || !allowedAlgs.includes(header.alg as 'HS256')) {
      throw new AuthError('auth.invalid_token', `Unsupported JWT algorithm "${header.alg || 'none'}"`, {
        providerId
      })
    }

    const payload = decodeJsonSegment<Record<string, unknown>>(payloadB64, 'payload')
    const key = await getKey()
    const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    const signature = base64UrlToUint8Array(sigB64)

    const validSig = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      signature as BufferSource,
      signingInput
    )
    if (!validSig) {
      throw new AuthError('auth.invalid_token', 'Invalid JWT signature', { providerId })
    }

    if (payload.iss !== options.issuer) {
      throw new AuthError('auth.invalid_token', 'Invalid JWT issuer', { providerId })
    }

    const tokenAud = payload.aud
    const audMatches = Array.isArray(tokenAud)
      ? tokenAud.some(a => audiences.includes(String(a)))
      : typeof tokenAud === 'string' && audiences.includes(tokenAud)
    if (!audMatches) {
      throw new AuthError('auth.invalid_token', 'Invalid JWT audience', { providerId })
    }

    const now = options.nowSeconds ? options.nowSeconds() : Math.floor(Date.now() / 1000)
    if (typeof payload.exp !== 'number' || now >= payload.exp + clockTolerance) {
      throw new AuthError('auth.expired', 'JWT has expired', { providerId })
    }
    if (typeof payload.nbf === 'number' && now + clockTolerance < payload.nbf) {
      throw new AuthError('auth.invalid_token', 'JWT is not yet valid', { providerId })
    }

    const sub = typeof payload.sub === 'string' && payload.sub.trim() ? payload.sub.trim() : ''
    if (!sub) {
      throw new AuthError('auth.invalid_token', 'JWT missing subject claim', { providerId })
    }

    return {
      id: sub,
      provider: providerId,
      issuer: options.issuer,
      email: typeof payload.email === 'string' ? payload.email : undefined,
      name: typeof payload.name === 'string' ? payload.name : undefined,
      claims: payload
    }
  }
}

/** Extracts and verifies a `Bearer <token>` authorization header. */
export async function verifyBearerToken(
  authorizationHeader: string | null | undefined,
  verifier: TokenVerifier
): Promise<AuthUser> {
  const raw = String(authorizationHeader || '').trim()
  const match = raw.match(/^Bearer\s+(.+)$/i)
  if (!match?.[1]) {
    throw new AuthError('auth.unauthenticated', 'Missing Bearer token')
  }
  return verifier(match[1].trim())
}

export interface CustomTokenAuthProviderOptions {
  id?: string
  verifyToken: TokenVerifier
  getToken: () => Promise<string | null | undefined> | string | null | undefined
  clearToken?: () => Promise<void> | void
  signInHandler?: (credentials: PasswordCredentials) => Promise<{ token: string; expiresAt?: string }>
  refreshHandler?: () => Promise<{ token: string; expiresAt?: string }>

  // 2FA / TOTP
  verifyMfaHandler?: (credentials: MfaCredentials) => Promise<AuthSignInResult>
  getMfaStatusHandler?: () => Promise<MfaStatus>
  setupMfaHandler?: (options?: { pendingChallengeToken?: string }) => Promise<MfaSetupResult>
  confirmMfaHandler?: (input: { code: string; pendingChallengeToken?: string }) => Promise<MfaConfirmResult>
  disableMfaHandler?: (input: { password: string; code?: string; recoveryCode?: string }) => Promise<void>

  // Passkey (WebAuthn)
  startPasskeyLoginHandler?: (input?: { email?: string }) => Promise<PasskeyStartResult>
  finishPasskeyLoginHandler?: (input: PasskeyFinishInput) => Promise<AuthSignInResult>
  startPasskeyRegistrationHandler?: () => Promise<PasskeyStartResult>
  finishPasskeyRegistrationHandler?: (input: PasskeyFinishInput) => Promise<PasskeyCredentialSummary>
  listPasskeysHandler?: () => Promise<PasskeyCredentialSummary[]>
  deletePasskeyHandler?: (credentialId: string) => Promise<void>
}

function bindOptional<TArgs extends unknown[], TResult>(
  id: string,
  method: string,
  handler?: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<TResult> {
  return async (...args: TArgs) => {
    if (!handler) {
      throw new AuthError('auth.unsupported', `${method} is not configured`, { providerId: id })
    }
    return handler(...args)
  }
}

export function createCustomTokenAuthProvider(
  options: CustomTokenAuthProviderOptions
): AuthProvider {
  const id = options.id ?? 'custom-token'

  const capabilities: AuthCapabilities = {
    password: Boolean(options.signInHandler),
    oauth: false,
    magicLink: false,
    mfa: Boolean(
      options.verifyMfaHandler ||
        options.getMfaStatusHandler ||
        options.setupMfaHandler ||
        options.confirmMfaHandler ||
        options.disableMfaHandler
    ),
    passkey: Boolean(
      options.startPasskeyLoginHandler ||
        options.finishPasskeyLoginHandler ||
        options.startPasskeyRegistrationHandler ||
        options.finishPasskeyRegistrationHandler ||
        options.listPasskeysHandler ||
        options.deletePasskeyHandler
    ),
    refresh: Boolean(options.refreshHandler),
    revokeSessions: false
  }

  return {
    id,
    getCapabilities: () => capabilities,
    async getSession(): Promise<AuthSession> {
      const token = await options.getToken()
      if (!token) return unauthenticatedSession(capabilities.refresh)
      const user = await options.verifyToken(token)
      const exp = typeof user.claims?.exp === 'number'
        ? new Date(user.claims.exp * 1000).toISOString()
        : undefined
      const iat = typeof user.claims?.iat === 'number'
        ? new Date(user.claims.iat * 1000).toISOString()
        : undefined
      return {
        user,
        state: 'authenticated',
        expiresAt: exp,
        issuedAt: iat,
        canRefresh: capabilities.refresh
      }
    },
    async signInWithPassword(credentials: PasswordCredentials): Promise<AuthSignInResult> {
      if (!options.signInHandler) {
        throw new AuthError('auth.unsupported', 'Password sign-in is not configured', { providerId: id })
      }
      const res = await options.signInHandler(credentials)
      const user = await options.verifyToken(res.token)
      return {
        session: {
          user,
          state: 'authenticated',
          expiresAt: res.expiresAt,
          canRefresh: capabilities.refresh
        }
      }
    },
    async refreshSession(): Promise<AuthSession> {
      if (!options.refreshHandler) {
        throw new AuthError('auth.unsupported', 'Refresh is not configured', { providerId: id })
      }
      const res = await options.refreshHandler()
      const user = await options.verifyToken(res.token)
      return {
        user,
        state: 'authenticated',
        expiresAt: res.expiresAt,
        canRefresh: capabilities.refresh
      }
    },
    verifyMfa: bindOptional(id, 'verifyMfa', options.verifyMfaHandler),
    getMfaStatus: bindOptional(id, 'getMfaStatus', options.getMfaStatusHandler),
    setupMfa: bindOptional(id, 'setupMfa', options.setupMfaHandler),
    confirmMfa: bindOptional(id, 'confirmMfa', options.confirmMfaHandler),
    disableMfa: bindOptional(id, 'disableMfa', options.disableMfaHandler),
    startPasskeyLogin: bindOptional(id, 'startPasskeyLogin', options.startPasskeyLoginHandler),
    finishPasskeyLogin: bindOptional(id, 'finishPasskeyLogin', options.finishPasskeyLoginHandler),
    startPasskeyRegistration: bindOptional(id, 'startPasskeyRegistration', options.startPasskeyRegistrationHandler),
    finishPasskeyRegistration: bindOptional(id, 'finishPasskeyRegistration', options.finishPasskeyRegistrationHandler),
    listPasskeys: bindOptional(id, 'listPasskeys', options.listPasskeysHandler),
    deletePasskey: bindOptional(id, 'deletePasskey', options.deletePasskeyHandler),
    async signOut(): Promise<void> {
      await options.clearToken?.()
    }
  }
}
