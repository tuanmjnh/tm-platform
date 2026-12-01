"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }




var _chunkF26V7OBDcjs = require('./chunk-F26V7OBD.cjs');

// src/adapters/supabase.ts
function createSupabaseStorageAdapter(client, options) {
  const id = _nullishCoalesce(options.id, () => ( "supabase-storage"));
  const bucket = client.storage.from(options.bucket);
  const capabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: false,
    signedUrl: typeof bucket.createSignedUrl === "function",
    directUpload: typeof bucket.createSignedUploadUrl === "function",
    multipartUpload: false,
    streaming: false,
    copy: typeof bucket.copy === "function",
    move: typeof bucket.move === "function",
    metadata: false,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: "adapter-known"
  };
  return {
    id,
    protocol: "supabase",
    getCapabilities: () => capabilities,
    async upload(input) {
      const key = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const bytes = _chunkF26V7OBDcjs.toUint8Array.call(void 0, input.body);
      const { error } = await bucket.upload(key, bytes, {
        contentType: input.contentType,
        cacheControl: input.cacheControl,
        upsert: true
      });
      if (error) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", error.message, { providerId: id });
      }
      return { key, size: bytes.byteLength, contentType: input.contentType };
    },
    async download(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const { data, error } = await bucket.download(safeKey);
      if (error || !data) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", _optionalChain([error, 'optionalAccess', _ => _.message]) || `Object "${safeKey}" not found`, { providerId: id });
      }
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer());
      return { key: safeKey, body: bytes, size: bytes.byteLength };
    },
    async delete(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const { error } = await bucket.remove([safeKey]);
      if (error) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", error.message, { providerId: id });
    },
    async list(input = {}) {
      const offset = input.cursor ? Number(input.cursor) : 0;
      const limit = _nullishCoalesce(input.limit, () => ( 100));
      const { data, error } = await bucket.list(_nullishCoalesce(input.prefix, () => ( "")), { limit, offset });
      if (error) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", error.message, { providerId: id });
      const items = (_nullishCoalesce(data, () => ( []))).map((item) => ({
        key: input.prefix ? `${input.prefix.replace(/\/+$/, "")}/${item.name}` : item.name,
        size: _nullishCoalesce(_optionalChain([item, 'access', _2 => _2.metadata, 'optionalAccess', _3 => _3.size]), () => ( 0)),
        contentType: _optionalChain([item, 'access', _4 => _4.metadata, 'optionalAccess', _5 => _5.mimetype]),
        lastModified: item.updated_at
      }));
      const hasMore = items.length === limit;
      return { items, prefixes: [], nextCursor: hasMore ? String(offset + limit) : void 0, hasMore };
    },
    async stat() {
      throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("stat", id);
    },
    async exists(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const parts = safeKey.split("/");
      const fileName = parts.pop();
      const folder = parts.join("/");
      const res = await this.list({ prefix: folder, limit: 1e3 });
      return res.items.some((i) => i.key === safeKey || i.key.endsWith(`/${fileName}`));
    },
    async getSignedUrl(input) {
      if (!bucket.createSignedUrl) throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("signedUrl", id);
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const expiresIn = _nullishCoalesce(input.expiresInSeconds, () => ( 300));
      const { data, error } = await bucket.createSignedUrl(safeKey, expiresIn);
      if (error || !_optionalChain([data, 'optionalAccess', _6 => _6.signedUrl])) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", _optionalChain([error, 'optionalAccess', _7 => _7.message]) || "Failed to create signed URL", { providerId: id });
      }
      return {
        url: data.signedUrl,
        method: "GET",
        expiresAt: new Date(Date.now() + expiresIn * 1e3).toISOString()
      };
    },
    async getUploadUrl(input) {
      if (!bucket.createSignedUploadUrl) throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("directUpload", id);
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const { data, error } = await bucket.createSignedUploadUrl(safeKey);
      if (error || !_optionalChain([data, 'optionalAccess', _8 => _8.signedUrl])) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", _optionalChain([error, 'optionalAccess', _9 => _9.message]) || "Failed to create signed upload URL", { providerId: id });
      }
      return {
        url: data.signedUrl,
        method: "PUT",
        expiresAt: new Date(Date.now() + (_nullishCoalesce(input.expiresInSeconds, () => ( 300))) * 1e3).toISOString()
      };
    },
    async copy(sourceKey, destinationKey) {
      if (!bucket.copy) throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("copy", id);
      const src = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, sourceKey, { prefix: options.prefix });
      const dst = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, destinationKey, { prefix: options.prefix });
      const { error } = await bucket.copy(src, dst);
      if (error) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", error.message, { providerId: id });
      return { key: dst, size: 0 };
    },
    async move(sourceKey, destinationKey) {
      if (!bucket.move) throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("move", id);
      const src = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, sourceKey, { prefix: options.prefix });
      const dst = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, destinationKey, { prefix: options.prefix });
      const { error } = await bucket.move(src, dst);
      if (error) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", error.message, { providerId: id });
      return { key: dst, size: 0 };
    }
  };
}


exports.createSupabaseStorageAdapter = createSupabaseStorageAdapter;
//# sourceMappingURL=supabase.cjs.map