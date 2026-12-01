import { c as StorageAdapter } from './types-79UJgRB4.cjs';

interface S3CompatibleStorageOptions {
    id?: string;
    endpoint: string;
    region?: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    sessionToken?: string;
    pathStyle?: boolean;
    prefix?: string;
    allowPrivateEndpoint?: boolean;
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
    now?: () => Date;
}
/**
 * Zero-dependency WebCrypto SigV4 + fetch adapter for AWS S3, Cloudflare R2,
 * MinIO, Wasabi, Backblaze B2 S3, DigitalOcean Spaces, and other S3 endpoints.
 */
declare function createS3CompatibleStorageAdapter(options: S3CompatibleStorageOptions): StorageAdapter;

export { type S3CompatibleStorageOptions, createS3CompatibleStorageAdapter };
