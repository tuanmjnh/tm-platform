import { A as AuthProvider } from './types-D5YLdHIP.cjs';

interface HubAuthClientLike {
    auth: {
        login(credentials: {
            email: string;
            password: string;
        }): Promise<{
            user?: {
                id: string;
                email?: string;
                name?: string;
                avatar_url?: string;
            };
            requiresTotp?: boolean;
            pendingTotpToken?: string;
        }>;
        me(): Promise<{
            id: string;
            email?: string;
            name?: string;
            avatar_url?: string;
        } | null>;
        refresh(refreshToken: string): Promise<unknown>;
        logout?(): Promise<void>;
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

export { type HubAuthAdapterOptions, type HubAuthClientLike, createHubAuthProvider };
