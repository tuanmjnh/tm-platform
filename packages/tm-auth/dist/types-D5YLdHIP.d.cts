type AuthState = 'loading' | 'authenticated' | 'unauthenticated' | 'refreshing' | 'error';
interface AuthUser {
    id: string;
    provider: string;
    issuer?: string;
    email?: string;
    name?: string;
    avatarUrl?: string;
    emailVerified?: boolean;
    claims?: Record<string, unknown>;
}
interface AuthSession {
    user: AuthUser | null;
    state: AuthState;
    expiresAt?: string;
    issuedAt?: string;
    canRefresh: boolean;
}
interface AuthCapabilities {
    password: boolean;
    oauth: boolean;
    magicLink: boolean;
    mfa: boolean;
    passkey: boolean;
    refresh: boolean;
    revokeSessions: boolean;
}
interface PasswordCredentials {
    email: string;
    password: string;
}
interface AuthSignInResult {
    session: AuthSession;
    mfaRequired?: boolean;
    pendingChallengeToken?: string;
}
type AuthListener = (session: AuthSession) => void;
interface AuthProvider {
    readonly id: string;
    getCapabilities(): AuthCapabilities;
    getSession(options?: {
        signal?: AbortSignal;
    }): Promise<AuthSession>;
    signInWithPassword?(credentials: PasswordCredentials): Promise<AuthSignInResult>;
    signOut(): Promise<void>;
    refreshSession?(): Promise<AuthSession>;
    subscribe?(listener: AuthListener): () => void;
    dispose?(): Promise<void> | void;
}
interface JwtVerificationPolicy {
    issuer: string;
    audience: string | readonly string[];
    algorithms?: readonly ('HS256')[];
    clockToleranceSeconds?: number;
}
type TokenVerifier = (token: string) => Promise<AuthUser> | AuthUser;

export type { AuthProvider as A, JwtVerificationPolicy as J, PasswordCredentials as P, TokenVerifier as T, AuthSession as a, AuthListener as b, AuthUser as c, AuthCapabilities as d, AuthSignInResult as e, AuthState as f };
