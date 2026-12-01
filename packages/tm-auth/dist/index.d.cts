import { a as AuthSession, b as AuthListener, A as AuthProvider, T as TokenVerifier, P as PasswordCredentials, J as JwtVerificationPolicy, c as AuthUser } from './types-D5YLdHIP.cjs';
export { d as AuthCapabilities, e as AuthSignInResult, f as AuthState } from './types-D5YLdHIP.cjs';

type AuthErrorCode = 'auth.invalid_credentials' | 'auth.expired' | 'auth.refresh_failed' | 'auth.network' | 'auth.provider_unavailable' | 'auth.unauthenticated' | 'auth.forbidden' | 'auth.invalid_token' | 'auth.unsupported';
interface AuthErrorOptions {
    providerId?: string;
    retryable?: boolean;
    cause?: unknown;
}
declare class AuthError extends Error {
    readonly code: AuthErrorCode;
    readonly providerId?: string;
    readonly retryable: boolean;
    constructor(code: AuthErrorCode, message: string, options?: AuthErrorOptions);
    toJSON(): Record<string, unknown>;
}

interface AuthSessionManager {
    getState(): AuthSession;
    loadSession(options?: {
        signal?: AbortSignal;
    }): Promise<AuthSession>;
    refresh(): Promise<AuthSession>;
    signOut(): Promise<void>;
    subscribe(listener: AuthListener): () => void;
    dispose(): Promise<void>;
}
declare function unauthenticatedSession(canRefresh?: boolean): AuthSession;
/**
 * Per-instance (SSR-safe) auth session manager with single-flight refresh
 * deduplication and explicit listener cleanup.
 */
declare function createAuthSessionManager(provider: AuthProvider): AuthSessionManager;

interface HmacJwtVerifierOptions extends JwtVerificationPolicy {
    secret: string | Uint8Array;
    providerId?: string;
    nowSeconds?: () => number;
}
/**
 * Verifies HS256 JWTs using WebCrypto with strict algorithm, issuer, audience,
 * expiration, and not-before validation. Rejects `alg: none` and malformed tokens.
 */
declare function createHmacJwtVerifier(options: HmacJwtVerifierOptions): TokenVerifier;
/** Extracts and verifies a `Bearer <token>` authorization header. */
declare function verifyBearerToken(authorizationHeader: string | null | undefined, verifier: TokenVerifier): Promise<AuthUser>;
interface CustomTokenAuthProviderOptions {
    id?: string;
    verifyToken: TokenVerifier;
    getToken: () => Promise<string | null | undefined> | string | null | undefined;
    clearToken?: () => Promise<void> | void;
    signInHandler?: (credentials: PasswordCredentials) => Promise<{
        token: string;
        expiresAt?: string;
    }>;
    refreshHandler?: () => Promise<{
        token: string;
        expiresAt?: string;
    }>;
}
declare function createCustomTokenAuthProvider(options: CustomTokenAuthProviderOptions): AuthProvider;

interface SupabaseUserLike {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
    app_metadata?: Record<string, unknown>;
    email_confirmed_at?: string | null;
}
interface SupabaseSessionLike {
    user: SupabaseUserLike;
    expires_at?: number;
}
interface SupabaseAuthClientLike {
    auth: {
        getSession(): Promise<{
            data: {
                session: SupabaseSessionLike | null;
            };
            error: {
                message: string;
            } | null;
        }>;
        getUser?(jwt?: string): Promise<{
            data: {
                user: SupabaseUserLike | null;
            };
            error: {
                message: string;
            } | null;
        }>;
        signInWithPassword?(credentials: {
            email: string;
            password: string;
        }): Promise<{
            data: {
                session: SupabaseSessionLike | null;
                user: SupabaseUserLike | null;
            };
            error: {
                message: string;
                status?: number;
            } | null;
        }>;
        signOut(): Promise<{
            error: {
                message: string;
            } | null;
        }>;
        refreshSession?(): Promise<{
            data: {
                session: SupabaseSessionLike | null;
            };
            error: {
                message: string;
            } | null;
        }>;
        onAuthStateChange?(callback: (event: string, session: SupabaseSessionLike | null) => void): {
            data: {
                subscription: {
                    unsubscribe(): void;
                };
            };
        };
    };
}
/**
 * Adapts an injected Supabase client (`@supabase/supabase-js`) into the
 * normalized `AuthProvider` contract. Keep service-role clients strictly server-side.
 */
declare function createSupabaseAuthProvider(client: SupabaseAuthClientLike, options?: {
    id?: string;
}): AuthProvider;
/**
 * Server-only helper to verify a Supabase access token against Supabase Auth
 * without trusting client-supplied user IDs or roles.
 */
declare function verifySupabaseServerUser(serverClient: SupabaseAuthClientLike, accessToken: string, providerId?: string): Promise<AuthUser>;

export { AuthError, type AuthErrorCode, type AuthErrorOptions, AuthListener, AuthProvider, AuthSession, type AuthSessionManager, AuthUser, type CustomTokenAuthProviderOptions, type HmacJwtVerifierOptions, JwtVerificationPolicy, PasswordCredentials, type SupabaseAuthClientLike, type SupabaseSessionLike, type SupabaseUserLike, TokenVerifier, createAuthSessionManager, createCustomTokenAuthProvider, createHmacJwtVerifier, createSupabaseAuthProvider, unauthenticatedSession, verifyBearerToken, verifySupabaseServerUser };
