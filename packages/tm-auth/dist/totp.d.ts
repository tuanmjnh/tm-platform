declare function encodeBase32(bytes: Uint8Array): string;
declare function decodeBase32(input: string): Uint8Array;
declare function generateTotpSecret(bytes?: number): string;
interface OtpAuthUriOptions {
    secret: string;
    accountName: string;
    issuer?: string;
    digits?: number;
    periodSeconds?: number;
}
declare function buildOtpAuthUri(options: OtpAuthUriOptions): string;
interface TotpComputeOptions {
    nowMs?: number;
    counter?: number;
    periodSeconds?: number;
    digits?: number;
}
declare function computeTotpCode(secret: string, options?: TotpComputeOptions): Promise<string>;
interface TotpVerifyInput {
    secret: string;
    code: string;
    nowMs?: number;
    windowSteps?: number;
    periodSeconds?: number;
    digits?: number;
    /** Highest counter already consumed for this secret; rejects same/older codes. */
    lastUsedStep?: number | null;
}
interface TotpVerifyResult {
    valid: boolean;
    reason?: 'malformed' | 'mismatch' | 'replayed';
    step?: number;
    delta?: number;
}
declare function verifyTotpCode(input: TotpVerifyInput): Promise<TotpVerifyResult>;
/** Backup codes: `XXXXX-XXXXX`, shown once; alphabet is 32 chars so modulo 256 is unbiased. */
declare function generateRecoveryCodes(count?: number): string[];
declare function hashRecoveryCode(code: string): Promise<string>;
interface ConsumeRecoveryCodeResult {
    matched: boolean;
    /** Stored hashes that remain; the consumed hash is removed. */
    remaining: string[];
}
declare function consumeRecoveryCode(code: string, hashes: readonly string[]): Promise<ConsumeRecoveryCodeResult>;

export { type ConsumeRecoveryCodeResult, type OtpAuthUriOptions, type TotpComputeOptions, type TotpVerifyInput, type TotpVerifyResult, buildOtpAuthUri, computeTotpCode, consumeRecoveryCode, decodeBase32, encodeBase32, generateRecoveryCodes, generateTotpSecret, hashRecoveryCode, verifyTotpCode };
