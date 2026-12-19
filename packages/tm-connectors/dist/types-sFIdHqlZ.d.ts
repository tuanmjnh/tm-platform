type ConnectorFetch = (url: string, init: RequestInit) => Promise<Response>;
declare function isPrivateIpOrLoopback(hostname: string): boolean;
declare function normalizeConnectorBaseUrl(input: string, providerId?: ConnectorProviderId): string;
declare function connectorHostFromUrl(url: string, providerId?: ConnectorProviderId): string;
declare function assertAllowedConnectorUrl(input: string | URL, allowedHosts: readonly string[], providerId?: ConnectorProviderId): URL;
declare function parseRetryAfterMs(value: string | null | undefined, nowMs?: number): number | undefined;

type ConnectorProviderId = 'facebook' | 'zalo' | 'tiktok' | 'telegram' | 'notion' | 'github' | 'google';
type ConnectorAuthKind = 'oauth2' | 'oauth2_pkce' | 'static_token' | 'app_installation' | 'service_account' | 'oidc';
type ConnectorHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type ConnectorQueryValue = string | number | boolean | null | undefined | Array<string | number>;
interface ConnectorCapabilities {
    publishPost: boolean;
    publishMedia: boolean;
    sendMessage: boolean;
    readProfile: boolean;
    readContent: boolean;
    readWorkspace: boolean;
    webhooks: boolean;
    refreshable: boolean;
}
interface ConnectorTokens {
    accessToken: string;
    refreshToken?: string;
    tokenType?: string;
    scopes?: string[];
    expiresAt?: string;
    refreshExpiresAt?: string;
    idToken?: string;
}
interface ConnectorConnection {
    provider: ConnectorProviderId;
    externalAccountId: string;
    displayName?: string;
    tokens: ConnectorTokens;
    metadata?: Record<string, unknown>;
    connectedAt: string;
}
interface ConnectorProfile {
    id: string;
    name?: string;
    username?: string;
}
interface ConnectorAuthorizeInput {
    redirectUri: string;
    state: string;
    authKind?: ConnectorAuthKind;
    codeVerifier?: string;
    codeChallenge?: string;
    scopes?: string[];
    accessType?: 'offline' | 'online';
    prompt?: string;
    loginHint?: string;
    hd?: string;
    nonce?: string;
    includeGrantedScopes?: boolean;
    extraParams?: Record<string, string | undefined>;
}
interface ConnectorExchangeCodeInput {
    code: string;
    redirectUri: string;
    codeVerifier?: string;
}
interface ConnectorWebhookInput {
    headers: Record<string, string | undefined>;
    rawBody: string | Uint8Array;
    secret: string;
}
interface ConnectorRequestInput {
    connection: ConnectorConnection;
    baseUrl?: string;
    path: string;
    method?: ConnectorHttpMethod;
    query?: Record<string, ConnectorQueryValue>;
    body?: unknown;
}
interface ConnectorDriver {
    readonly id: ConnectorProviderId;
    readonly authKinds: readonly ConnectorAuthKind[];
    readonly allowedHosts: readonly string[];
    getCapabilities(): ConnectorCapabilities;
    buildAuthorizeUrl?(input: ConnectorAuthorizeInput): Promise<string> | string;
    exchangeCode?(input: ConnectorExchangeCodeInput): Promise<ConnectorTokens>;
    refreshTokens?(current: ConnectorTokens): Promise<ConnectorTokens>;
    revoke?(connection: ConnectorConnection): Promise<void>;
    getProfile?(accessToken: string): Promise<ConnectorProfile>;
    verifyWebhook?(input: ConnectorWebhookInput): Promise<boolean>;
    request?<T = unknown>(input: ConnectorRequestInput): Promise<T>;
}
interface ConnectorDriverOptions {
    fetch?: ConnectorFetch;
}

export { type ConnectorDriverOptions as C, type ConnectorDriver as a, type ConnectorTokens as b, type ConnectorAuthKind as c, type ConnectorAuthorizeInput as d, type ConnectorWebhookInput as e, type ConnectorFetch as f, type ConnectorProviderId as g, type ConnectorCapabilities as h, type ConnectorConnection as i, type ConnectorExchangeCodeInput as j, type ConnectorHttpMethod as k, type ConnectorProfile as l, type ConnectorQueryValue as m, type ConnectorRequestInput as n, assertAllowedConnectorUrl as o, connectorHostFromUrl as p, isPrivateIpOrLoopback as q, normalizeConnectorBaseUrl as r, parseRetryAfterMs as s };
