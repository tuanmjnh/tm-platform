import { S as StorageCapabilities, c as StorageAdapter } from './types-79UJgRB4.cjs';
export { d as StorageCapabilityProvenance, e as StorageDiagnostics, f as StorageDownloadResult, a as StorageListInput, b as StorageListResult, g as StorageMultipartInitResult, h as StorageMultipartPart, i as StorageObjectMetadata, j as StorageSignedUrlInput, k as StorageSignedUrlResult, l as StorageUploadInput } from './types-79UJgRB4.cjs';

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

type StorageProviderProtocol = 's3' | 'supabase' | 'local' | 'uploadthing' | 'gcs' | 'azure' | 'firebase' | 'hub' | 'cloudinary' | 'bunny' | 'vercel' | 'opfs' | 'custom';
type StorageProviderCategory = 'object_s3' | 'managed_cloud' | 'media_cdn' | 'local' | 'hub';
type StorageConfigFieldKey = 'endpoint' | 'bucket' | 'region' | 'prefix' | 'accessKeyId' | 'secretAccessKey' | 'token' | 'rootDir' | 'pathStyle' | 'allowPrivateEndpoint';
interface StorageConfigFieldSpec {
    key: StorageConfigFieldKey;
    label: string;
    type: 'text' | 'secret' | 'url' | 'boolean';
    required: boolean;
    secret?: boolean;
    placeholder?: string;
    envHint?: string;
    description?: string;
}
interface StorageProviderPreset {
    id: string;
    name: string;
    protocol: StorageProviderProtocol;
    category: StorageProviderCategory;
    vendor: string;
    icon: string;
    defaultEndpoint?: string;
    endpointPlaceholder?: string;
    pathStyle?: boolean;
    defaultRegion?: string;
    defaultPrefix?: string;
    supportsCopy?: boolean;
    requiresEndpoint: boolean;
    requiresBucket: boolean;
    requiresCredentials: boolean;
    credentialPlaceholder?: string;
    envHint?: string | null;
    isLocal?: boolean;
    allowPrivateEndpointRecommended?: boolean;
    capabilities: Partial<StorageCapabilities>;
    docsUrl: string;
    description: string;
    maturity: 'stable' | 'beta' | 'planned';
    featured?: boolean;
    aliases?: readonly string[];
    configFields?: readonly StorageConfigFieldSpec[];
}
/**
 * Canonical catalog of object, media-CDN, managed-cloud, local, and Hub storage presets
 * for TM applications. Capability defaults match the built-in protocol adapters honestly.
 */
declare const STORAGE_PROVIDER_PRESETS: readonly StorageProviderPreset[];
declare function resolveStoragePresetKey(raw: unknown): string | null;
declare function findStoragePreset(idOrAlias: string): StorageProviderPreset | undefined;
declare function storageProviderDisplayName(idOrAlias: unknown): string;
declare function storageProviderIconFor(idOrAlias: unknown, protocol?: StorageProviderProtocol): string;
declare function storagePresetCapabilities(idOrAlias: unknown): StorageCapabilities;
interface StoragePresetFilterOptions {
    category?: StorageProviderCategory;
    protocol?: StorageProviderProtocol;
    maturity?: StorageProviderPreset['maturity'];
    onlyAvailable?: boolean;
    isLocal?: boolean;
    requiresCredentials?: boolean;
    capability?: keyof Omit<StorageCapabilities, 'provenance'>;
    featuredOnly?: boolean;
    query?: string;
}
declare function filterStoragePresets(options?: StoragePresetFilterOptions): StorageProviderPreset[];

type StorageCatalogSource = 'hub' | 'app';
declare const STORAGE_APP_ID_PREFIX = "app:";
declare function appStorageCatalogId(connectionId: string): string;
declare function stripAppStorageCatalogId(catalogId: string): string;
declare function storageEndpointHost(endpoint?: string | null): string;
interface StorageCatalogConnection {
    connectionId: string;
    providerKey: string;
    providerName: string;
    providerIcon: string;
    protocol: StorageProviderProtocol;
    name: string;
    label?: string | null;
    source: StorageCatalogSource;
    origin?: 'own' | 'granted' | 'app';
    environment?: string;
    endpoint?: string | null;
    bucket?: string | null;
    region?: string | null;
    prefix?: string | null;
    isLocal: boolean;
    hasSecret: boolean;
    enabled: boolean;
    capabilities: StorageCapabilities;
    /** True when an app-configured connection targets the same provider+bucket+endpoint. */
    shadowed?: boolean;
}
interface HubStorageCatalogEntry {
    connectionId: string;
    provider: string;
    name: string;
    label?: string | null;
    environment?: string;
    origin?: 'own' | 'granted';
    endpoint?: string | null;
    bucket?: string | null;
    region?: string | null;
    prefix?: string | null;
    enabled?: boolean;
    capabilities?: Partial<StorageCapabilities>;
}
interface AppStorageConnectionInput {
    connectionId: string;
    providerKey: string;
    name?: string;
    endpoint?: string;
    bucket?: string;
    region?: string;
    prefix?: string;
    enabled?: boolean;
    hasSecret?: boolean;
    isLocal?: boolean;
    capabilities?: Partial<StorageCapabilities>;
}
/**
 * Formats an app-managed storage connection for unified catalog rendering.
 * App connections use the `app:` prefix so they never collide with Hub ids.
 */
declare function toAppStorageCatalogConnection(conn: AppStorageConnectionInput): StorageCatalogConnection;
/**
 * Merges app-owned storage connections ahead of Hub-managed storage connections.
 * When both target the same provider + bucket + endpoint host, the Hub copy is
 * marked `shadowed: true` so pickers avoid duplicate destinations while preserving
 * the raw connection list for admin inspection.
 */
declare function mergeStorageCatalog(hubConnections: readonly HubStorageCatalogEntry[], appConnections: readonly StorageCatalogConnection[]): StorageCatalogConnection[];
declare function selectableStorageConnections(catalog: readonly StorageCatalogConnection[], options?: {
    requireCapability?: keyof Omit<StorageCapabilities, 'provenance'>;
    includeDisabled?: boolean;
}): StorageCatalogConnection[];

/** In-memory storage adapter for unit tests and conformance suites. */
declare function createMemoryStorageAdapter(options?: {
    id?: string;
    prefix?: string;
}): StorageAdapter;

export { type AppStorageConnectionInput, type HubStorageCatalogEntry, STORAGE_APP_ID_PREFIX, STORAGE_PROVIDER_PRESETS, StorageAdapter, StorageCapabilities, type StorageCatalogConnection, type StorageCatalogSource, type StorageConfigFieldKey, type StorageConfigFieldSpec, StorageError, type StorageErrorCode, type StorageErrorOptions, type StoragePresetFilterOptions, type StorageProviderCategory, type StorageProviderPreset, type StorageProviderProtocol, UnsupportedStorageCapabilityError, appStorageCatalogId, assertSafeEndpointUrl, assertSafeObjectKey, createMemoryStorageAdapter, filterStoragePresets, findStoragePreset, mergeStorageCatalog, resolveStoragePresetKey, selectableStorageConnections, storageEndpointHost, storagePresetCapabilities, storageProviderDisplayName, storageProviderIconFor, stripAppStorageCatalogId, toAppStorageCatalogConnection, toUint8Array };
