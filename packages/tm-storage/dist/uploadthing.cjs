"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }




var _chunkF26V7OBDcjs = require('./chunk-F26V7OBD.cjs');

// src/adapters/uploadthing.ts
function parseUploadThingToken(token) {
  const raw = String(token || "").trim();
  if (!raw) {
    throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.invalid_config", "UPLOADTHING_TOKEN is required");
  }
  let appId;
  let regions;
  const tryDecode = (b64) => {
    try {
      const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
      const pad = (4 - normalized.length % 4) % 4;
      const json = JSON.parse(atob(normalized + "=".repeat(pad)));
      if (json && typeof json === "object") {
        appId = _nullishCoalesce(json.appId, () => ( json.app));
        if (Array.isArray(json.regions)) regions = json.regions;
        return Boolean(appId);
      }
    } catch (e) {
    }
    return false;
  };
  if (!tryDecode(raw) && raw.includes(".")) {
    tryDecode(_nullishCoalesce(raw.split(".")[1], () => ( "")));
  }
  return {
    appId,
    regions,
    publicBaseUrl: appId ? `https://${appId}.ufs.sh` : "https://ufs.sh"
  };
}
function createUploadThingStorageAdapter(options) {
  const id = _nullishCoalesce(options.id, () => ( "uploadthing"));
  const tokenInfo = parseUploadThingToken(options.token);
  const fetchImpl = _nullishCoalesce(options.fetchImpl, () => ( globalThis.fetch));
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
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const bytes = _chunkF26V7OBDcjs.toUint8Array.call(void 0, input.body);
      const fileName = safeKey.split("/").pop() || "upload";
      const file = new File([bytes], fileName, {
        type: _nullishCoalesce(input.contentType, () => ( "application/octet-stream"))
      });
      const res = await options.utapi.uploadFiles(file);
      if (res.error || !res.data) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", _optionalChain([res, 'access', _ => _.error, 'optionalAccess', _2 => _2.message]) || "UploadThing upload failed", {
          providerId: id
        });
      }
      const fileKey = res.data.key;
      return {
        key: fileKey,
        size: _nullishCoalesce(res.data.size, () => ( bytes.byteLength)),
        contentType: input.contentType,
        metadata: {
          publicUrl: res.data.ufsUrl || res.data.url || `${tokenInfo.publicBaseUrl}/f/${fileKey}`
        }
      };
    },
    async download(key, opts) {
      const fileKey = normalizeFileKey(key);
      const url = `${tokenInfo.publicBaseUrl}/f/${encodeURIComponent(fileKey)}`;
      const res = await fetchImpl(url, { signal: _optionalChain([opts, 'optionalAccess', _3 => _3.signal]) });
      if (res.status === 404) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `UploadThing file "${fileKey}" not found`, { providerId: id, status: 404 });
      }
      if (!res.ok) {
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", `UploadThing download failed (${res.status})`, { providerId: id, status: res.status });
      }
      const body = new Uint8Array(await res.arrayBuffer());
      return {
        key: fileKey,
        body,
        size: body.byteLength,
        contentType: _nullishCoalesce(res.headers.get("content-type"), () => ( void 0))
      };
    },
    async delete(key) {
      const fileKey = normalizeFileKey(key);
      await options.utapi.deleteFiles([fileKey]);
    },
    async list(input = {}) {
      if (!options.utapi.listFiles) {
        throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("list", id);
      }
      const offset = input.cursor ? Number(input.cursor) : 0;
      const limit = _nullishCoalesce(input.limit, () => ( 100));
      const res = await options.utapi.listFiles({ limit, offset });
      const items = (_nullishCoalesce(res.files, () => ( []))).map((f) => ({
        key: f.key,
        size: _nullishCoalesce(f.size, () => ( 0))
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
      throw new (0, _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError)("stat", id);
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
          message: String(_optionalChain([err, 'optionalAccess', _4 => _4.message]) || "UploadThing check failed")
        };
      }
    },
    async healthCheck() {
      return this.testConnection();
    }
  };
}



exports.createUploadThingStorageAdapter = createUploadThingStorageAdapter; exports.parseUploadThingToken = parseUploadThingToken;
//# sourceMappingURL=uploadthing.cjs.map