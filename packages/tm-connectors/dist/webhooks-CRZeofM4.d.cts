declare function bytesToBase64Url(bytes: Uint8Array): string;
declare function bytesToHex(bytes: Uint8Array): string;
declare function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean;
declare function constantTimeEqualText(a: string, b: string): boolean;
declare function randomBase64Url(byteLength?: number): string;
declare function sha256(bytes: Uint8Array): Promise<Uint8Array>;
declare function hmacSha256(key: Uint8Array, message: Uint8Array): Promise<Uint8Array>;
declare function verifyRs256Jwk(jwk: JsonWebKey, signingInput: string, signature: Uint8Array): Promise<boolean>;

interface ConnectorHeaders {
    [name: string]: string | undefined;
}
declare function getHeader(headers: ConnectorHeaders, name: string): string | undefined;
declare function rawBodyBytes(rawBody: string | Uint8Array): Uint8Array;
declare function rawBodyText(rawBody: string | Uint8Array): string;

interface VerifyHmacSha256SignatureInput {
    rawBody: string | Uint8Array;
    secret: string;
    signature: string | null | undefined;
    prefix?: string;
    encoding?: 'hex' | 'base64';
}
declare function verifyHmacSha256Signature(input: VerifyHmacSha256SignatureInput): Promise<boolean>;
declare function isTimestampWithinWindow(timestampMs: number, nowMs: number, toleranceMs: number): boolean;
interface WebhookDeliveryDeduplicator {
    accept(deliveryId: string): boolean;
    has(deliveryId: string): boolean;
    size(): number;
    clear(): void;
}
interface DeliveryDeduplicatorOptions {
    ttlMs?: number;
    maxEntries?: number;
    now?: () => number;
}
declare function createDeliveryDeduplicator(options?: DeliveryDeduplicatorOptions): WebhookDeliveryDeduplicator;

export { type ConnectorHeaders as C, type DeliveryDeduplicatorOptions as D, type VerifyHmacSha256SignatureInput as V, type WebhookDeliveryDeduplicator as W, bytesToHex as a, bytesToBase64Url as b, constantTimeEqual as c, constantTimeEqualText as d, createDeliveryDeduplicator as e, rawBodyBytes as f, getHeader as g, hmacSha256 as h, isTimestampWithinWindow as i, rawBodyText as j, verifyRs256Jwk as k, randomBase64Url as r, sha256 as s, verifyHmacSha256Signature as v };
