import { c as StorageAdapter } from './types-79UJgRB4.cjs';

interface SupabaseStorageBucketLike {
    upload(path: string, fileBody: Uint8Array, options?: {
        contentType?: string;
        cacheControl?: string;
        upsert?: boolean;
    }): Promise<{
        data: {
            path: string;
        } | null;
        error: {
            message: string;
            statusCode?: string;
        } | null;
    }>;
    download(path: string): Promise<{
        data: Blob | Uint8Array | null;
        error: {
            message: string;
            statusCode?: string;
        } | null;
    }>;
    remove(paths: string[]): Promise<{
        data: unknown[] | null;
        error: {
            message: string;
        } | null;
    }>;
    list(path?: string, options?: {
        limit?: number;
        offset?: number;
    }): Promise<{
        data: Array<{
            name: string;
            metadata?: {
                size?: number;
                mimetype?: string;
            };
            updated_at?: string;
        }> | null;
        error: {
            message: string;
        } | null;
    }>;
    createSignedUrl?(path: string, expiresIn: number): Promise<{
        data: {
            signedUrl: string;
        } | null;
        error: {
            message: string;
        } | null;
    }>;
    createSignedUploadUrl?(path: string): Promise<{
        data: {
            signedUrl: string;
        } | null;
        error: {
            message: string;
        } | null;
    }>;
    copy?(fromPath: string, toPath: string): Promise<{
        error: {
            message: string;
        } | null;
    }>;
    move?(fromPath: string, toPath: string): Promise<{
        error: {
            message: string;
        } | null;
    }>;
}
interface SupabaseStorageClientLike {
    storage: {
        from(bucket: string): SupabaseStorageBucketLike;
    };
}
interface SupabaseStorageOptions {
    id?: string;
    bucket: string;
    prefix?: string;
}
/**
 * Adapts an injected Supabase Storage client into `StorageAdapter`.
 * Explicitly declares `multipartUpload: false` until a resumable TUS driver is verified.
 */
declare function createSupabaseStorageAdapter(client: SupabaseStorageClientLike, options: SupabaseStorageOptions): StorageAdapter;

export { type SupabaseStorageBucketLike, type SupabaseStorageClientLike, type SupabaseStorageOptions, createSupabaseStorageAdapter };
