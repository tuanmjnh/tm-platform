import {
  UnsupportedStorageCapabilityError,
  assertSafeObjectKey
} from "./chunk-ZHLZ6GEO.js";

// src/adapters/hub.ts
function createHubStorageAdapter(hubClient, options) {
  const id = `hub:${options.connectionId}`;
  function getCapabilities() {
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
      provenance: "provider-reported"
    };
  }
  return {
    id,
    protocol: "tm-hub",
    getCapabilities,
    async list(input = {}) {
      const res = await hubClient.storage.listObjects(
        {
          connectionId: options.connectionId,
          prefix: input.prefix,
          cursor: input.cursor,
          limit: input.limit
        },
        options.appId
      );
      const items = res.items.map((i) => ({
        key: i.key,
        size: i.size ?? 0,
        contentType: i.contentType,
        lastModified: i.updatedAt
      }));
      return {
        items,
        prefixes: res.prefixes ?? [],
        nextCursor: res.nextCursor,
        hasMore: Boolean(res.hasMore)
      };
    },
    async deleteByObjectId(objectId) {
      await hubClient.storage.deleteObject(objectId, options.appId);
    },
    async createFolder(prefix) {
      const safe = assertSafeObjectKey(prefix.replace(/\/+$/, ""));
      await hubClient.storage.createFolder({ connectionId: options.connectionId, prefix: safe }, options.appId);
    },
    async createMultipartUpload() {
      throw new UnsupportedStorageCapabilityError("multipartUpload", id);
    }
  };
}
export {
  createHubStorageAdapter
};
//# sourceMappingURL=hub.js.map