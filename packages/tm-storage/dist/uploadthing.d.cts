import { c as StorageAdapter } from './types-79UJgRB4.cjs';

interface UploadThingTokenInfo {
    appId?: string;
    regions?: string[];
    publicBaseUrl: string;
}
interface UploadThingApiLike {
    uploadFiles(file: File): Promise<{
        data: {
            key: string;
            url?: string;
            ufsUrl?: string;
            size?: number;
        } | null;
        error: {
            message: string;
        } | null;
    }>;
    deleteFiles(keys: string | string[]): Promise<{
        success?: boolean;
    }>;
    getUsageInfo?(): Promise<unknown>;
    listFiles?(options?: {
        limit?: number;
        offset?: number;
    }): Promise<{
        files: Array<{
            key: string;
            name?: string;
            size?: number;
            status?: string;
        }>;
        hasMore?: boolean;
    }>;
}
interface UploadThingStorageOptions {
    id?: string;
    token: string;
    /** Injected `new UTApi({ token })` from `uploadthing/server`. */
    utapi: UploadThingApiLike;
    prefix?: string;
    fetchImpl?: typeof fetch;
}
/**
 * Parses an `UPLOADTHING_TOKEN` (v7 base64 JSON `{ apiKey, appId, regions }` or
 * legacy JWT payload) without exposing secret keys.
 */
declare function parseUploadThingToken(token: string): UploadThingTokenInfo;
/**
 * Adapts an injected UploadThing `UTApi` client (`uploadthing/server`) into `StorageAdapter`.
 * Keeps `uploadthing` as an optional consumer dependency.
 */
declare function createUploadThingStorageAdapter(options: UploadThingStorageOptions): StorageAdapter;

export { type UploadThingApiLike, type UploadThingStorageOptions, type UploadThingTokenInfo, createUploadThingStorageAdapter, parseUploadThingToken };
