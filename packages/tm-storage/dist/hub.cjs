"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }


var _chunkF26V7OBDcjs = require('./chunk-F26V7OBD.cjs');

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
      signedUrl: _nullishCoalesce(_optionalChain([options, 'access', _ => _.capabilities, 'optionalAccess', _2 => _2.signedUrl]), () => ( true)),
      directUpload: true,
      multipartUpload: _nullishCoalesce(_optionalChain([options, 'access', _3 => _3.capabilities, 'optionalAccess', _4 => _4.multipartUpload]), () => ( false)),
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
        size: _nullishCoalesce(i.size, () => ( 0)),
        contentType: i.contentType,
        lastModified: i.updatedAt
      }));
      return {
        items,
        prefixes: _nullishCoalesce(res.prefixes, () => ( [])),
        nextCursor: res.nextCursor,
        hasMore: Boolean(res.hasMore)
      };
    },
    async deleteByObjectId(objectId) {
      await hubClient.storage.deleteObject(objectId, options.appId);
    },
    async createFolder(prefix) {
      const safe = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, prefix.replace(/\/+$/, ""));
      await hubClient.storage.createFolder({ connectionId: options.connectionId, prefix: safe }, options.appId);
    },
    async createMultipartUpload() {
      throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("multipartUpload", id);
    }
  };
}


exports.createHubStorageAdapter = createHubStorageAdapter;
//# sourceMappingURL=hub.cjs.map