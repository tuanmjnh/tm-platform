import { g as ConnectorProviderId, h as ConnectorCapabilities } from './types-sFIdHqlZ.cjs';
export { c as ConnectorAuthKind, d as ConnectorAuthorizeInput, i as ConnectorConnection, a as ConnectorDriver, C as ConnectorDriverOptions, j as ConnectorExchangeCodeInput, k as ConnectorHttpMethod, l as ConnectorProfile, m as ConnectorQueryValue, n as ConnectorRequestInput, b as ConnectorTokens, e as ConnectorWebhookInput, o as assertAllowedConnectorUrl, p as connectorHostFromUrl, q as isPrivateIpOrLoopback, r as normalizeConnectorBaseUrl, s as parseRetryAfterMs } from './types-sFIdHqlZ.cjs';
export { C as ConnectorHeaders, D as DeliveryDeduplicatorOptions, V as VerifyHmacSha256SignatureInput, W as WebhookDeliveryDeduplicator, b as bytesToBase64Url, a as bytesToHex, c as constantTimeEqual, d as constantTimeEqualText, e as createDeliveryDeduplicator, g as getHeader, h as hmacSha256, i as isTimestampWithinWindow, r as randomBase64Url, f as rawBodyBytes, j as rawBodyText, s as sha256, v as verifyHmacSha256Signature, k as verifyRs256Jwk } from './webhooks-CRZeofM4.cjs';

type ConnectorErrorCode = 'connector.unsupported' | 'connector.scope_missing' | 'connector.host_blocked' | 'connector.state_invalid' | 'connector.webhook_invalid' | 'connector.rate_limited' | 'connector.token_missing' | 'connector.provider_unavailable' | 'connector.provider_error' | 'connector.auth_failed' | 'connector.refresh_failed' | 'connector.invalid_request' | 'connector.invalid_response' | 'connector.not_found' | 'connector.network';
interface ConnectorErrorOptions {
    providerId?: string;
    status?: number;
    retryable?: boolean;
    retryAfterMs?: number;
    cause?: unknown;
}
declare const CONNECTOR_ERROR_BRAND: unique symbol;
declare class ConnectorError extends Error {
    readonly code: ConnectorErrorCode;
    readonly providerId?: string;
    readonly status?: number;
    readonly retryable: boolean;
    readonly retryAfterMs?: number;
    readonly [CONNECTOR_ERROR_BRAND] = true;
    static [Symbol.hasInstance](value: unknown): boolean;
    constructor(code: ConnectorErrorCode, message: string, options?: ConnectorErrorOptions);
    toJSON(): Record<string, unknown>;
}

declare const CONNECTOR_PROVIDER_IDS: readonly ConnectorProviderId[];
declare const CONNECTOR_CAPABILITIES: Readonly<Record<ConnectorProviderId, ConnectorCapabilities>>;
declare function isConnectorProviderId(value: unknown): value is ConnectorProviderId;
declare function getConnectorCapabilities(provider: ConnectorProviderId): ConnectorCapabilities;

export { CONNECTOR_CAPABILITIES, CONNECTOR_PROVIDER_IDS, ConnectorCapabilities, ConnectorError, type ConnectorErrorCode, type ConnectorErrorOptions, ConnectorProviderId, getConnectorCapabilities, isConnectorProviderId };
