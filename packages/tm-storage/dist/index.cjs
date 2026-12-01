"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }





var _chunkF26V7OBDcjs = require('./chunk-F26V7OBD.cjs');

// src/presets.ts
var STORAGE_PROVIDER_PRESETS = [
  { id: "aws-s3", name: "Amazon S3", protocol: "s3", pathStyle: false, defaultRegion: "us-east-1", docsUrl: "https://docs.aws.amazon.com/s3/", maturity: "stable", aliases: ["aws_s3"] },
  { id: "cloudflare-r2", name: "Cloudflare R2", protocol: "s3", pathStyle: true, defaultRegion: "auto", docsUrl: "https://developers.cloudflare.com/r2/", maturity: "stable", aliases: ["cloudflare_r2"] },
  { id: "minio", name: "MinIO", protocol: "s3", pathStyle: true, defaultRegion: "us-east-1", docsUrl: "https://min.io/docs/", maturity: "stable" },
  { id: "wasabi", name: "Wasabi", protocol: "s3", pathStyle: false, defaultRegion: "us-east-1", docsUrl: "https://docs.wasabi.com/", maturity: "stable" },
  { id: "backblaze-b2", name: "Backblaze B2 (S3)", protocol: "s3", pathStyle: true, defaultRegion: "us-west-004", docsUrl: "https://www.backblaze.com/docs/cloud-storage-s3-compatible-api", maturity: "stable", aliases: ["backblaze_b2"] },
  { id: "filebase", name: "Filebase", protocol: "s3", defaultEndpoint: "https://s3.filebase.com", pathStyle: true, defaultRegion: "us-east-1", docsUrl: "https://docs.filebase.com/", maturity: "stable" },
  { id: "storj", name: "Storj DCS (S3 Gateway)", protocol: "s3", defaultEndpoint: "https://gateway.storjshare.io", pathStyle: true, defaultRegion: "global", supportsCopy: false, docsUrl: "https://docs.storj.io/dcs/api-reference/s3-compatible-gateway", maturity: "stable" },
  { id: "digitalocean-spaces", name: "DigitalOcean Spaces", protocol: "s3", pathStyle: false, defaultRegion: "nyc3", docsUrl: "https://docs.digitalocean.com/products/spaces/", maturity: "stable" },
  { id: "vultr-object-storage", name: "Vultr Object Storage", protocol: "s3", pathStyle: false, docsUrl: "https://docs.vultr.com/vultr-object-storage", maturity: "stable" },
  { id: "hetzner-object-storage", name: "Hetzner Object Storage", protocol: "s3", pathStyle: false, docsUrl: "https://docs.hetzner.com/storage/object-storage/", maturity: "stable" },
  { id: "linode-object-storage", name: "Akamai / Linode Object Storage", protocol: "s3", pathStyle: false, docsUrl: "https://techdocs.akamai.com/cloud-computing/docs/object-storage", maturity: "stable" },
  { id: "s3-compatible", name: "Generic S3-Compatible", protocol: "s3", pathStyle: true, defaultRegion: "us-east-1", docsUrl: "https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html", maturity: "stable", aliases: ["s3_compatible", "s3_custom"] },
  { id: "supabase-storage", name: "Supabase Storage", protocol: "supabase", docsUrl: "https://supabase.com/docs/guides/storage", maturity: "stable", aliases: ["supabase_storage"] },
  { id: "uploadthing", name: "UploadThing", protocol: "uploadthing", docsUrl: "https://docs.uploadthing.com/", maturity: "stable" },
  { id: "local-fs", name: "Local Filesystem (Server-only)", protocol: "local", docsUrl: "https://nodejs.org/api/fs.html", maturity: "stable" },
  { id: "gcs", name: "Google Cloud Storage", protocol: "gcs", docsUrl: "https://cloud.google.com/storage/docs", maturity: "planned" },
  { id: "azure-blob", name: "Azure Blob Storage", protocol: "azure", docsUrl: "https://learn.microsoft.com/azure/storage/blobs/", maturity: "planned" },
  { id: "firebase-storage", name: "Firebase Storage", protocol: "firebase", docsUrl: "https://firebase.google.com/docs/storage", maturity: "planned" }
];
function findStoragePreset(idOrAlias) {
  const raw = String(idOrAlias || "").trim().toLowerCase();
  if (!raw) return void 0;
  const kebab = raw.replace(/_/g, "-");
  return STORAGE_PROVIDER_PRESETS.find(
    (p) => p.id === raw || p.id === kebab || _optionalChain([p, 'access', _ => _.aliases, 'optionalAccess', _2 => _2.includes, 'call', _3 => _3(raw)])
  );
}

// src/adapters/memory.ts
function createMemoryStorageAdapter(options = {}) {
  const id = _nullishCoalesce(options.id, () => ( "memory"));
  const objects = /* @__PURE__ */ new Map();
  const uploads = /* @__PURE__ */ new Map();
  let uploadSeq = 0;
  const capabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: true,
    signedUrl: false,
    directUpload: false,
    multipartUpload: true,
    streaming: false,
    copy: true,
    move: true,
    metadata: true,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: "adapter-known"
  };
  return {
    id,
    protocol: "memory",
    getCapabilities: () => capabilities,
    async upload(input) {
      const key = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, input.key, { prefix: options.prefix });
      const bytes = _chunkF26V7OBDcjs.toUint8Array.call(void 0, input.body);
      const meta = {
        key,
        size: bytes.byteLength,
        contentType: _nullishCoalesce(input.contentType, () => ( "application/octet-stream")),
        etag: `"mem-${bytes.byteLength}"`,
        lastModified: (/* @__PURE__ */ new Date()).toISOString(),
        metadata: input.metadata
      };
      objects.set(key, { body: bytes, metadata: meta });
      return meta;
    },
    async download(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const entry = objects.get(safeKey);
      if (!entry) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `Object "${safeKey}" not found`, { providerId: id });
      return {
        key: safeKey,
        body: new Uint8Array(entry.body),
        contentType: entry.metadata.contentType,
        size: entry.body.byteLength,
        etag: entry.metadata.etag,
        metadata: entry.metadata.metadata
      };
    },
    async delete(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      objects.delete(safeKey);
    },
    async list(input = {}) {
      const prefix = input.prefix ? input.prefix.replace(/^\/+/, "") : "";
      const all = Array.from(objects.values()).map((e) => e.metadata).filter((m) => !prefix || m.key.startsWith(prefix)).sort((a, b) => a.key.localeCompare(b.key));
      const start = input.cursor ? Number(input.cursor) : 0;
      const limit = _nullishCoalesce(input.limit, () => ( 100));
      const slice = all.slice(start, start + limit);
      const hasMore = start + limit < all.length;
      return {
        items: slice,
        prefixes: [],
        nextCursor: hasMore ? String(start + limit) : void 0,
        hasMore
      };
    },
    async stat(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      return _nullishCoalesce(_optionalChain([objects, 'access', _4 => _4.get, 'call', _5 => _5(safeKey), 'optionalAccess', _6 => _6.metadata]), () => ( null));
    },
    async exists(key) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      return objects.has(safeKey);
    },
    async copy(sourceKey, destinationKey) {
      const src = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, sourceKey, { prefix: options.prefix });
      const dst = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, destinationKey, { prefix: options.prefix });
      const entry = objects.get(src);
      if (!entry) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `Object "${src}" not found`, { providerId: id });
      const meta = { ...entry.metadata, key: dst, lastModified: (/* @__PURE__ */ new Date()).toISOString() };
      objects.set(dst, { body: new Uint8Array(entry.body), metadata: meta });
      return meta;
    },
    async move(sourceKey, destinationKey) {
      const meta = await this.copy(sourceKey, destinationKey);
      await this.delete(sourceKey);
      return meta;
    },
    async createMultipartUpload(key, opts) {
      const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
      const uploadId = `mem-up-${++uploadSeq}`;
      uploads.set(uploadId, { key: safeKey, contentType: _optionalChain([opts, 'optionalAccess', _7 => _7.contentType]), parts: /* @__PURE__ */ new Map() });
      return { uploadId, key: safeKey };
    },
    async uploadPart(input) {
      const state = uploads.get(input.uploadId);
      if (!state) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `Upload "${input.uploadId}" not found`, { providerId: id });
      state.parts.set(input.partNumber, new Uint8Array(input.body));
      return { partNumber: input.partNumber, etag: `"part-${input.partNumber}"` };
    },
    async completeMultipartUpload(input) {
      const state = uploads.get(input.uploadId);
      if (!state) throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `Upload "${input.uploadId}" not found`, { providerId: id });
      const ordered = [...input.parts].sort((a, b) => a.partNumber - b.partNumber);
      const chunks = ordered.map((p) => _nullishCoalesce(state.parts.get(p.partNumber), () => ( new Uint8Array(0))));
      const total = chunks.reduce((acc, c) => acc + c.byteLength, 0);
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      uploads.delete(input.uploadId);
      return this.upload({ key: state.key, body: merged, contentType: state.contentType });
    },
    async abortMultipartUpload(input) {
      uploads.delete(input.uploadId);
    },
    async testConnection() {
      return { status: "healthy", ok: true, checkedAt: (/* @__PURE__ */ new Date()).toISOString(), latencyMs: 0 };
    },
    async healthCheck() {
      return { status: "healthy", ok: true, checkedAt: (/* @__PURE__ */ new Date()).toISOString(), latencyMs: 0 };
    }
  };
}









exports.STORAGE_PROVIDER_PRESETS = STORAGE_PROVIDER_PRESETS; exports.StorageError = _chunkF26V7OBDcjs.StorageError; exports.UnsupportedStorageCapabilityError = _chunkF26V7OBDcjs.UnsupportedStorageCapabilityError; exports.assertSafeEndpointUrl = _chunkF26V7OBDcjs.assertSafeEndpointUrl; exports.assertSafeObjectKey = _chunkF26V7OBDcjs.assertSafeObjectKey; exports.createMemoryStorageAdapter = createMemoryStorageAdapter; exports.findStoragePreset = findStoragePreset; exports.toUint8Array = _chunkF26V7OBDcjs.toUint8Array;
//# sourceMappingURL=index.cjs.map