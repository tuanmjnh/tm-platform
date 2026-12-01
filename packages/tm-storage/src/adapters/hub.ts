import { UnsupportedStorageCapabilityError } from '../errors.js'
import { assertSafeObjectKey } from '../security.js'
import type {
  StorageCapabilities,
  StorageListInput,
  StorageListResult,
  StorageObjectMetadata
} from '../types.js'

export interface HubStorageClientLike {
  storage: {
    connections(appId?: string): Promise<Array<{ id: string; provider: string; capabilities: { multipartUpload: boolean; signedUrl?: boolean } }>>
    listObjects(params: { connectionId: string; prefix?: string; cursor?: string; limit?: number }, appId?: string): Promise<{
      items: Array<{ id: string; key: string; size?: number; contentType?: string; updatedAt?: string }>
      prefixes?: string[]
      nextCursor?: string
      hasMore?: boolean
    }>
    deleteObject(objectId: string, appId?: string): Promise<unknown>
    createFolder(input: { connectionId: string; prefix: string }, appId?: string): Promise<unknown>
  }
}

/**
 * Optional adapter over an injected `@tuanmjnh/tm-hub-client` Storage Gateway.
 * Maps Hub-reported capabilities honestly without faking multipart support.
 */
export function createHubStorageAdapter(
  hubClient: HubStorageClientLike,
  options: { connectionId: string; appId?: string; capabilities?: Partial<StorageCapabilities> }
) {
  const id = `hub:${options.connectionId}`

  function getCapabilities(): StorageCapabilities {
    return {
      upload: true,
      download: true,
      delete: true,
      list: true,
      stat: true,
      signedUrl: options.capabilities?.signedUrl ?? true,
      directUpload: true,
      multipartUpload: options.capabilities?.multipartUpload ?? false,
      streaming: false,
      copy: true,
      move: false,
      metadata: true,
      versioning: false,
      resumableUpload: false,
      checksums: false,
      provenance: 'provider-reported'
    }
  }

  return {
    id,
    protocol: 'tm-hub',
    getCapabilities,
    async list(input: StorageListInput = {}): Promise<StorageListResult> {
      const res = await hubClient.storage.listObjects(
        {
          connectionId: options.connectionId,
          prefix: input.prefix,
          cursor: input.cursor,
          limit: input.limit
        },
        options.appId
      )
      const items: StorageObjectMetadata[] = res.items.map(i => ({
        key: i.key,
        size: i.size ?? 0,
        contentType: i.contentType,
        lastModified: i.updatedAt
      }))
      return {
        items,
        prefixes: res.prefixes ?? [],
        nextCursor: res.nextCursor,
        hasMore: Boolean(res.hasMore)
      }
    },
    async deleteByObjectId(objectId: string): Promise<void> {
      await hubClient.storage.deleteObject(objectId, options.appId)
    },
    async createFolder(prefix: string): Promise<void> {
      const safe = assertSafeObjectKey(prefix.replace(/\/+$/, ''))
      await hubClient.storage.createFolder({ connectionId: options.connectionId, prefix: safe }, options.appId)
    },
    async createMultipartUpload(): Promise<never> {
      throw new UnsupportedStorageCapabilityError('multipartUpload', id)
    }
  }
}
