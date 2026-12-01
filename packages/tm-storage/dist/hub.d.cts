import { S as StorageCapabilities, a as StorageListInput, b as StorageListResult } from './types-79UJgRB4.cjs';

interface HubStorageClientLike {
    storage: {
        connections(appId?: string): Promise<Array<{
            id: string;
            provider: string;
            capabilities: {
                multipartUpload: boolean;
                signedUrl?: boolean;
            };
        }>>;
        listObjects(params: {
            connectionId: string;
            prefix?: string;
            cursor?: string;
            limit?: number;
        }, appId?: string): Promise<{
            items: Array<{
                id: string;
                key: string;
                size?: number;
                contentType?: string;
                updatedAt?: string;
            }>;
            prefixes?: string[];
            nextCursor?: string;
            hasMore?: boolean;
        }>;
        deleteObject(objectId: string, appId?: string): Promise<unknown>;
        createFolder(input: {
            connectionId: string;
            prefix: string;
        }, appId?: string): Promise<unknown>;
    };
}
/**
 * Optional adapter over an injected `@tuanmjnh/tm-hub-client` Storage Gateway.
 * Maps Hub-reported capabilities honestly without faking multipart support.
 */
declare function createHubStorageAdapter(hubClient: HubStorageClientLike, options: {
    connectionId: string;
    appId?: string;
    capabilities?: Partial<StorageCapabilities>;
}): {
    id: string;
    protocol: string;
    getCapabilities: () => StorageCapabilities;
    list(input?: StorageListInput): Promise<StorageListResult>;
    deleteByObjectId(objectId: string): Promise<void>;
    createFolder(prefix: string): Promise<void>;
    createMultipartUpload(): Promise<never>;
};

export { type HubStorageClientLike, createHubStorageAdapter };
