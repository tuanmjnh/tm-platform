import { M as MfaChallengeMode, a as MfaCredentials, b as MfaStatus, c as MfaSetupResult, d as MfaConfirmResult, P as PasskeyStartResult, e as PasskeyFinishInput, f as PasskeyCredentialSummary, A as AuthProvider } from './types-CYMa25Fv.cjs';

interface HubUserLike {
    id: string;
    email?: string;
    name?: string;
    avatar_url?: string;
}
interface HubSignInResponseLike {
    user?: HubUserLike;
    requiresTotp?: boolean;
    pendingTotpToken?: string;
    pendingChallengeToken?: string;
    mfaMode?: MfaChallengeMode;
}
interface HubAuthClientLike {
    auth: {
        login(credentials: {
            email: string;
            password: string;
        }): Promise<HubSignInResponseLike>;
        me(): Promise<HubUserLike | null>;
        refresh(refreshToken: string): Promise<unknown>;
        logout?(): Promise<void>;
        verifyTotp?(credentials: MfaCredentials): Promise<HubSignInResponseLike>;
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
        finishPasskeyLogin?(input: PasskeyFinishInput): Promise<HubSignInResponseLike>;
        startPasskeyRegistration?(): Promise<PasskeyStartResult>;
        finishPasskeyRegistration?(input: PasskeyFinishInput): Promise<PasskeyCredentialSummary>;
        listPasskeys?(): Promise<PasskeyCredentialSummary[]>;
        deletePasskey?(credentialId: string): Promise<void>;
    };
}
interface HubAuthAdapterOptions {
    id?: string;
    getRefreshToken?: () => Promise<string | null | undefined> | string | null | undefined;
}
/**
 * Optional adapter over an injected `@tuanmjnh/tm-hub-client` instance.
 * Imported via `@tuanmjnh/tm-auth/hub` so standalone apps never depend on Hub.
 */
declare function createHubAuthProvider(hubClient: HubAuthClientLike, options?: HubAuthAdapterOptions): AuthProvider;

export { type HubAuthAdapterOptions, type HubAuthClientLike, type HubSignInResponseLike, type HubUserLike, createHubAuthProvider };
