import {
  StorageError,
  UnsupportedStorageCapabilityError,
  assertSafeObjectKey,
  toUint8Array
} from "./chunk-ZHLZ6GEO.js";

// src/adapters/supabase.ts
function createSupabaseStorageAdapter(client, options) {
  const id = options.id ?? "supabase-storage";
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
      const key = assertSafeObjectKey(input.key, { prefix: options.prefix });
      const bytes = toUint8Array(input.body);
      const { error } = await bucket.upload(key, bytes, {
        contentType: input.contentType,
        cacheControl: input.cacheControl,
        upsert: true
      });
      if (error) {
        throw new StorageError("storage.unknown", error.message, { providerId: id });
      }
      return { key, size: bytes.byteLength, contentType: input.contentType };
    },
    async download(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      const { data, error } = await bucket.download(safeKey);
      if (error || !data) {
        throw new StorageError("storage.not_found", error?.message || `Object "${safeKey}" not found`, { providerId: id });
      }
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer());
      return { key: safeKey, body: bytes, size: bytes.byteLength };
    },
    async delete(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      const { error } = await bucket.remove([safeKey]);
      if (error) throw new StorageError("storage.unknown", error.message, { providerId: id });
    },
    async list(input = {}) {
      const offset = input.cursor ? Number(input.cursor) : 0;
      const limit = input.limit ?? 100;
      const { data, error } = await bucket.list(input.prefix ?? "", { limit, offset });
      if (error) throw new StorageError("storage.unknown", error.message, { providerId: id });
      const items = (data ?? []).map((item) => ({
        key: input.prefix ? `${input.prefix.replace(/\/+$/, "")}/${item.name}` : item.name,
        size: item.metadata?.size ?? 0,
        contentType: item.metadata?.mimetype,
        lastModified: item.updated_at
      }));
      const hasMore = items.length === limit;
      return { items, prefixes: [], nextCursor: hasMore ? String(offset + limit) : void 0, hasMore };
    },
    async stat() {
      throw new UnsupportedStorageCapabilityError("stat", id);
    },
    async exists(key) {
      const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
      const parts = safeKey.split("/");
      const fileName = parts.pop();
      const folder = parts.join("/");
      const res = await this.list({ prefix: folder, limit: 1e3 });
      return res.items.some((i) => i.key === safeKey || i.key.endsWith(`/${fileName}`));
    },
    async getSignedUrl(input) {
      if (!bucket.createSignedUrl) throw new UnsupportedStorageCapabilityError("signedUrl", id);
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix });
      const expiresIn = input.expiresInSeconds ?? 300;
      const { data, error } = await bucket.createSignedUrl(safeKey, expiresIn);
      if (error || !data?.signedUrl) {
        throw new StorageError("storage.unknown", error?.message || "Failed to create signed URL", { providerId: id });
      }
      return {
        url: data.signedUrl,
        method: "GET",
        expiresAt: new Date(Date.now() + expiresIn * 1e3).toISOString()
      };
    },
    async getUploadUrl(input) {
      if (!bucket.createSignedUploadUrl) throw new UnsupportedStorageCapabilityError("directUpload", id);
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix });
      const { data, error } = await bucket.createSignedUploadUrl(safeKey);
      if (error || !data?.signedUrl) {
        throw new StorageError("storage.unknown", error?.message || "Failed to create signed upload URL", { providerId: id });
      }
      return {
        url: data.signedUrl,
        method: "PUT",
        expiresAt: new Date(Date.now() + (input.expiresInSeconds ?? 300) * 1e3).toISOString()
      };
    },
    async copy(sourceKey, destinationKey) {
      if (!bucket.copy) throw new UnsupportedStorageCapabilityError("copy", id);
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix });
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix });
      const { error } = await bucket.copy(src, dst);
      if (error) throw new StorageError("storage.unknown", error.message, { providerId: id });
      return { key: dst, size: 0 };
    },
    async move(sourceKey, destinationKey) {
      if (!bucket.move) throw new UnsupportedStorageCapabilityError("move", id);
      const src = assertSafeObjectKey(sourceKey, { prefix: options.prefix });
      const dst = assertSafeObjectKey(destinationKey, { prefix: options.prefix });
      const { error } = await bucket.move(src, dst);
      if (error) throw new StorageError("storage.unknown", error.message, { providerId: id });
      return { key: dst, size: 0 };
    }
  };
}
export {
  createSupabaseStorageAdapter
};
//# sourceMappingURL=supabase.js.map