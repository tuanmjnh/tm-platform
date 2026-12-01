import {
  StorageError,
  UnsupportedStorageCapabilityError,
  assertSafeObjectKey,
  toUint8Array
} from "./chunk-ZHLZ6GEO.js";

// src/adapters/uploadthing.ts
function parseUploadThingToken(token) {
  const raw = String(token || "").trim();
  if (!raw) {
    throw new StorageError("storage.invalid_config", "UPLOADTHING_TOKEN is required");
  }
  let appId;
  let regions;
  const tryDecode = (b64) => {
    try {
      const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
      const pad = (4 - normalized.length % 4) % 4;
      const json = JSON.parse(atob(normalized + "=".repeat(pad)));
      if (json && typeof json === "object") {
        appId = json.appId ?? json.app;
        if (Array.isArray(json.regions)) regions = json.regions;
        return Boolean(appId);
      }
    } catch {
    }
    return false;
  };
  if (!tryDecode(raw) && raw.includes(".")) {
    tryDecode(raw.split(".")[1] ?? "");
  }
  return {
    appId,
    regions,
    publicBaseUrl: appId ? `https://${appId}.ufs.sh` : "https://ufs.sh"
  };
}
function createUploadThingStorageAdapter(options) {
  const id = options.id ?? "uploadthing";
  const tokenInfo = parseUploadThingToken(options.token);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const capabilities = {
    upload: true,
    download: true,
    delete: true,
    list: typeof options.utapi.listFiles === "function",
    stat: false,
    signedUrl: false,
    directUpload: false,
    multipartUpload: false,
    streaming: false,
    copy: false,
    move: false,
    metadata: false,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: "adapter-known"
  };
  function normalizeFileKey(key) {
    return key.startsWith("uploadthing:") ? key.slice("uploadthing:".length) : key;
  }
  return {
    id,
    protocol: "uploadthing",
    getCapabilities: () => capabilities,
    async upload(input) {
      const safeKey = assertSafeObjectKey(input.key, { prefix: options.prefix });
      const bytes = toUint8Array(input.body);
      const fileName = safeKey.split("/").pop() || "upload";
      const file = new File([bytes], fileName, {
        type: input.contentType ?? "application/octet-stream"
      });
      const res = await options.utapi.uploadFiles(file);
      if (res.error || !res.data) {
        throw new StorageError("storage.unknown", res.error?.message || "UploadThing upload failed", {
          providerId: id
        });
      }
      const fileKey = res.data.key;
      return {
        key: fileKey,
        size: res.data.size ?? bytes.byteLength,
        contentType: input.contentType,
        metadata: {
          publicUrl: res.data.ufsUrl || res.data.url || `${tokenInfo.publicBaseUrl}/f/${fileKey}`
        }
      };
    },
    async download(key, opts) {
      const fileKey = normalizeFileKey(key);
      const url = `${tokenInfo.publicBaseUrl}/f/${encodeURIComponent(fileKey)}`;
      const res = await fetchImpl(url, { signal: opts?.signal });
      if (res.status === 404) {
        throw new StorageError("storage.not_found", `UploadThing file "${fileKey}" not found`, { providerId: id, status: 404 });
      }
      if (!res.ok) {
        throw new StorageError("storage.unknown", `UploadThing download failed (${res.status})`, { providerId: id, status: res.status });
      }
      const body = new Uint8Array(await res.arrayBuffer());
      return {
        key: fileKey,
        body,
        size: body.byteLength,
        contentType: res.headers.get("content-type") ?? void 0
      };
    },
    async delete(key) {
      const fileKey = normalizeFileKey(key);
      await options.utapi.deleteFiles([fileKey]);
    },
    async list(input = {}) {
      if (!options.utapi.listFiles) {
        throw new UnsupportedStorageCapabilityError("list", id);
      }
      const offset = input.cursor ? Number(input.cursor) : 0;
      const limit = input.limit ?? 100;
      const res = await options.utapi.listFiles({ limit, offset });
      const items = (res.files ?? []).map((f) => ({
        key: f.key,
        size: f.size ?? 0
      }));
      const hasMore = Boolean(res.hasMore);
      return {
        items,
        prefixes: [],
        nextCursor: hasMore ? String(offset + limit) : void 0,
        hasMore
      };
    },
    async stat() {
      throw new UnsupportedStorageCapabilityError("stat", id);
    },
    async exists(key) {
      if (!options.utapi.listFiles) return false;
      const res = await this.list({ limit: 100 });
      const target = normalizeFileKey(key);
      return res.items.some((i) => i.key === target);
    },
    async testConnection() {
      const started = Date.now();
      try {
        if (options.utapi.getUsageInfo) {
          await options.utapi.getUsageInfo();
        } else if (options.utapi.listFiles) {
          await options.utapi.listFiles({ limit: 1 });
        }
        return {
          status: "healthy",
          ok: true,
          checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
          latencyMs: Date.now() - started
        };
      } catch (err) {
        return {
          status: "auth_failed",
          ok: false,
          checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
          latencyMs: Date.now() - started,
          errorCode: "storage.auth_failed",
          message: String(err?.message || "UploadThing check failed")
        };
      }
    },
    async healthCheck() {
      return this.testConnection();
    }
  };
}
export {
  createUploadThingStorageAdapter,
  parseUploadThingToken
};
//# sourceMappingURL=uploadthing.js.map