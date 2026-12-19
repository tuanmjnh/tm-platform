import { g as ConnectorProviderId, m as ConnectorQueryValue, f as ConnectorFetch, b as ConnectorTokens } from './types-sFIdHqlZ.cjs';

interface OAuthStateRecord {
    state: string;
    expiresAt: string;
    metadata?: Record<string, unknown>;
}
interface OAuthStateStore {
    issue(input?: {
        ttlMs?: number;
        metadata?: Record<string, unknown>;
        state?: string;
    }): OAuthStateRecord;
    consume(state: string): OAuthStateRecord | undefined;
    has(state: string): boolean;
    size(): number;
    clear(): void;
}
interface OAuthStateStoreOptions {
    ttlMs?: number;
    maxEntries?: number;
    now?: () => number;
}
declare function createOAuthStateStore(options?: OAuthStateStoreOptions): OAuthStateStore;
declare function createCodeVerifier(byteLength?: number): string;
declare function createCodeChallenge(codeVerifier: string): Promise<string>;
interface PkcePair {
    codeVerifier: string;
    codeChallenge: string;
    codeChallengeMethod: 'S256';
}
declare function createPkcePair(): Promise<PkcePair>;
declare function resolveOAuthCodeChallenge(input: {
    codeChallenge?: string;
    codeVerifier?: string;
}, options?: {
    required?: boolean;
    providerId?: ConnectorProviderId;
}): Promise<string | undefined>;
interface OAuthAuthorizeUrlInput {
    providerId?: ConnectorProviderId;
    authorizeUrl: string;
    allowedHosts: readonly string[];
    clientId: string;
    clientIdParam?: string;
    includeResponseType?: boolean;
    redirectUri: string;
    state: string;
    scopes?: readonly string[];
    scopeSeparator?: string;
    scopeParam?: string;
    codeChallenge?: string;
    codeChallengeMethod?: 'S256';
    extraParams?: Record<string, string | undefined>;
}
declare function buildOAuthAuthorizeUrl(input: OAuthAuthorizeUrlInput): string;
declare function basicAuthorizationHeader(clientId: string, clientSecret: string): string;
interface OAuthTokenRequestInput {
    providerId?: ConnectorProviderId;
    allowedHosts: readonly string[];
    url: string;
    method?: 'GET' | 'POST';
    query?: Record<string, ConnectorQueryValue>;
    form?: Record<string, ConnectorQueryValue>;
    body?: unknown;
    headers?: Record<string, string>;
    clientId?: string;
    clientSecret?: string;
    clientAuth?: 'none' | 'body' | 'basic';
    fetch?: ConnectorFetch;
    now?: () => number;
}
interface OAuthTokenResult {
    tokens: ConnectorTokens;
    raw: Record<string, unknown>;
}
declare function normalizeOAuthTokens(raw: Record<string, unknown>, nowMs: number): ConnectorTokens;
declare function requestOAuthToken(input: OAuthTokenRequestInput): Promise<OAuthTokenResult>;
interface OAuthRevokeInput {
    providerId?: ConnectorProviderId;
    allowedHosts: readonly string[];
    url: string;
    method?: 'POST' | 'DELETE';
    query?: Record<string, ConnectorQueryValue>;
    form?: Record<string, ConnectorQueryValue>;
    body?: unknown;
    headers?: Record<string, string>;
    clientId?: string;
    clientSecret?: string;
    clientAuth?: 'none' | 'basic';
    fetch?: ConnectorFetch;
}
declare function revokeOAuthToken(input: OAuthRevokeInput): Promise<void>;

export { type OAuthAuthorizeUrlInput, type OAuthRevokeInput, type OAuthStateRecord, type OAuthStateStore, type OAuthStateStoreOptions, type OAuthTokenRequestInput, type OAuthTokenResult, type PkcePair, basicAuthorizationHeader, buildOAuthAuthorizeUrl, createCodeChallenge, createCodeVerifier, createOAuthStateStore, createPkcePair, normalizeOAuthTokens, requestOAuthToken, resolveOAuthCodeChallenge, revokeOAuthToken };
