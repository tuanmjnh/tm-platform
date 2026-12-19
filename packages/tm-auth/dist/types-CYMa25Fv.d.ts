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
    mfaMode?: MfaChallengeMode;
    pendingChallengeToken?: string;
}
type AuthListener = (session: AuthSession) => void;
type MfaChallengeMode = 'verify' | 'setup';
interface MfaCredentials {
    pendingChallengeToken: string;
    code?: string;
    recoveryCode?: string;
}
interface MfaStatus {
    enabled: boolean;
    recoveryCodesRemaining: number;
    requiredByPolicy?: boolean;
    enrolledAt?: string | null;
    lastVerifiedAt?: string | null;
}
interface MfaSetupResult {
    secret: string;
    otpauthUri: string;
    qrDataUrl?: string;
}
interface MfaConfirmResult {
    enabled: true;
    recoveryCodes: string[];
    recoveryCodesRemaining: number;
    session?: AuthSession;
}
interface PasskeyCredentialSummary {
    id: string;
    credentialId: string;
    name?: string;
    deviceType?: string;
    backedUp?: boolean;
    transports?: string[];
    createdAt: string;
    lastUsedAt?: string | null;
}
interface PasskeyStartResult<TOptions = Record<string, unknown>> {
    challengeId: string;
    options: TOptions;
}
interface PasskeyFinishInput<TResponse = Record<string, unknown>> {
    challengeId: string;
    response: TResponse;
    name?: string;
}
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
    verifyMfa?(credentials: MfaCredentials): Promise<AuthSignInResult>;
    getMfaStatus?(): Promise<MfaStatus>;
    setupMfa?(options?: {
        pendingChallengeToken?: string;
    }): Promise<MfaSetupResult>;
    confirmMfa?(input: {
        code: string;
        pendingChallengeToken?: string;
    }): Promise<MfaConfirmResult>;
    disableMfa?(input: {
        password: string;
        code?: string;
        recoveryCode?: string;
    }): Promise<void>;
    startPasskeyLogin?(input?: {
        email?: string;
    }): Promise<PasskeyStartResult>;
    finishPasskeyLogin?(input: PasskeyFinishInput): Promise<AuthSignInResult>;
    startPasskeyRegistration?(): Promise<PasskeyStartResult>;
    finishPasskeyRegistration?(input: PasskeyFinishInput): Promise<PasskeyCredentialSummary>;
    listPasskeys?(): Promise<PasskeyCredentialSummary[]>;
    deletePasskey?(credentialId: string): Promise<void>;
}
interface JwtVerificationPolicy {
    issuer: string;
    audience: string | readonly string[];
    algorithms?: readonly ('HS256')[];
    clockToleranceSeconds?: number;
}
type TokenVerifier = (token: string) => Promise<AuthUser> | AuthUser;

export type { AuthProvider as A, JwtVerificationPolicy as J, MfaChallengeMode as M, PasskeyStartResult as P, TokenVerifier as T, MfaCredentials as a, MfaStatus as b, MfaSetupResult as c, MfaConfirmResult as d, PasskeyFinishInput as e, PasskeyCredentialSummary as f, AuthSession as g, AuthListener as h, PasswordCredentials as i, AuthSignInResult as j, AuthUser as k, AuthCapabilities as l, AuthState as m };
