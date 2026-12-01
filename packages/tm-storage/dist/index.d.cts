import { c as StorageAdapter } from './types-79UJgRB4.cjs';
export { S as StorageCapabilities, d as StorageCapabilityProvenance, e as StorageDiagnostics, f as StorageDownloadResult, a as StorageListInput, b as StorageListResult, g as StorageMultipartInitResult, h as StorageMultipartPart, i as StorageObjectMetadata, j as StorageSignedUrlInput, k as StorageSignedUrlResult, l as StorageUploadInput } from './types-79UJgRB4.cjs';

type StorageErrorCode = 'storage.not_found' | 'storage.invalid_key' | 'storage.invalid_config' | 'storage.auth_failed' | 'storage.forbidden' | 'storage.unsupported_capability' | 'storage.timeout' | 'storage.network' | 'storage.ssrf_blocked' | 'storage.conflict' | 'storage.unknown';
interface StorageErrorOptions {
    providerId?: string;
    status?: number;
    retryable?: boolean;
    cause?: unknown;
}
declare class StorageError extends Error {
    readonly code: StorageErrorCode;
    readonly providerId?: string;
    readonly status?: number;
    readonly retryable: boolean;
    constructor(code: StorageErrorCode, message: string, options?: StorageErrorOptions);
    toJSON(): Record<string, unknown>;
}
declare class UnsupportedStorageCapabilityError extends StorageError {
    readonly capability: string;
    constructor(capability: string, providerId?: string);
}

/**
 * Validates and normalizes an object storage key, rejecting path traversal,
 * encoded dot-segments, backslashes, leading slashes, and control characters.
 * When `prefix` is supplied, enforces tenant/app prefix isolation.
 */
declare function assertSafeObjectKey(key: string, options?: {
    prefix?: string;
}): string;
/**
 * Validates custom storage endpoint URLs against SSRF targets (loopback,
 * private RFC1918 ranges, cloud metadata 169.254.169.254) unless explicitly
 * permitted by trusted server configuration (`allowPrivate: true`).
 */
declare function assertSafeEndpointUrl(rawUrl: string, options?: {
    allowPrivate?: boolean;
}): URL;
declare function toUint8Array(body: Uint8Array | ArrayBuffer | string): Uint8Array;

interface StorageProviderPreset {
    id: string;
    name: string;
    protocol: 's3' | 'supabase' | 'local' | 'uploadthing' | 'gcs' | 'azure' | 'firebase' | 'hub';
    defaultEndpoint?: string;
    pathStyle?: boolean;
    defaultRegion?: string;
    supportsCopy?: boolean;
    docsUrl: string;
    maturity: 'stable' | 'beta' | 'planned';
    aliases?: readonly string[];
}
declare const STORAGE_PROVIDER_PRESETS: readonly StorageProviderPreset[];
/** Finds a storage preset by canonical ID or Hub-style snake_case alias. */
declare function findStoragePreset(idOrAlias: string): StorageProviderPreset | undefined;

/** In-memory storage adapter for unit tests and conformance suites. */
declare function createMemoryStorageAdapter(options?: {
    id?: string;
    prefix?: string;
}): StorageAdapter;

export { STORAGE_PROVIDER_PRESETS, StorageAdapter, StorageError, type StorageErrorCode, type StorageErrorOptions, type StorageProviderPreset, UnsupportedStorageCapabilityError, assertSafeEndpointUrl, assertSafeObjectKey, createMemoryStorageAdapter, findStoragePreset, toUint8Array };
