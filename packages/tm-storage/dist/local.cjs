"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }



var _chunkF26V7OBDcjs = require('./chunk-F26V7OBD.cjs');

// src/adapters/local.ts
var _promises = require('fs/promises');
var _path = require('path');
function createLocalFsStorageAdapter(options) {
  const id = _nullishCoalesce(options.id, () => ( "local-fs"));
  const rootDir = _path.resolve.call(void 0, options.rootDir);
  const capabilities = {
    upload: true,
    download: true,
    delete: true,
    list: true,
    stat: true,
    signedUrl: false,
    directUpload: false,
    multipartUpload: false,
    streaming: false,
    copy: true,
    move: true,
    metadata: false,
    versioning: false,
    resumableUpload: false,
    checksums: false,
    provenance: "adapter-known"
  };
  function resolveTarget(key) {
    const safeKey = _chunkF26V7OBDcjs.assertSafeObjectKey.call(void 0, key, { prefix: options.prefix });
    const fullPath = _path.resolve.call(void 0, rootDir, safeKey);
    if (!fullPath.startsWith(rootDir + (rootDir.endsWith("\\") || rootDir.endsWith("/") ? "" : "\\")) && !fullPath.startsWith(rootDir + "/")) {
      throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.forbidden", "Resolved path escapes storage root directory", { providerId: id });
    }
    return { safeKey, fullPath };
  }
  async function walk(dir, relBase, out) {
    let entries;
    try {
      entries = await _promises.readdir.call(void 0, dir, { withFileTypes: true });
    } catch (err) {
      if (_optionalChain([err, 'optionalAccess', _ => _.code]) === "ENOENT") return;
      throw err;
    }
    for (const entry of entries) {
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      const full = _path.join.call(void 0, dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full, rel, out);
      } else if (entry.isFile()) {
        const info = await _promises.stat.call(void 0, full);
        out.push({ key: rel, size: info.size, lastModified: info.mtime.toISOString() });
      }
    }
  }
  return {
    id,
    protocol: "local",
    getCapabilities: () => capabilities,
    async upload(input) {
      const { safeKey, fullPath } = resolveTarget(input.key);
      const bytes = _chunkF26V7OBDcjs.toUint8Array.call(void 0, input.body);
      await _promises.mkdir.call(void 0, _path.dirname.call(void 0, fullPath), { recursive: true });
      await _promises.writeFile.call(void 0, fullPath, bytes);
      const info = await _promises.stat.call(void 0, fullPath);
      return {
        key: safeKey,
        size: info.size,
        contentType: input.contentType,
        lastModified: info.mtime.toISOString()
      };
    },
    async download(key) {
      const { safeKey, fullPath } = resolveTarget(key);
      try {
        const buf = await _promises.readFile.call(void 0, fullPath);
        const info = await _promises.stat.call(void 0, fullPath);
        return {
          key: safeKey,
          body: new Uint8Array(buf),
          size: info.size
        };
      } catch (err) {
        if (_optionalChain([err, 'optionalAccess', _2 => _2.code]) === "ENOENT") {
          throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.not_found", `Object "${safeKey}" not found`, { providerId: id, cause: err });
        }
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", `Failed to read "${safeKey}"`, { providerId: id, cause: err });
      }
    },
    async delete(key) {
      const { fullPath } = resolveTarget(key);
      await _promises.rm.call(void 0, fullPath, { force: true });
    },
    async list(input = {}) {
      const all = [];
      await walk(rootDir, "", all);
      const prefix = input.prefix ? input.prefix.replace(/^\/+/, "") : "";
      const filtered = all.filter((m) => !prefix || m.key.startsWith(prefix)).sort((a, b) => a.key.localeCompare(b.key));
      const start = input.cursor ? Number(input.cursor) : 0;
      const limit = _nullishCoalesce(input.limit, () => ( 100));
      const slice = filtered.slice(start, start + limit);
      const hasMore = start + limit < filtered.length;
      return {
        items: slice,
        prefixes: [],
        nextCursor: hasMore ? String(start + limit) : void 0,
        hasMore
      };
    },
    async stat(key) {
      const { safeKey, fullPath } = resolveTarget(key);
      try {
        const info = await _promises.stat.call(void 0, fullPath);
        return { key: safeKey, size: info.size, lastModified: info.mtime.toISOString() };
      } catch (err) {
        if (_optionalChain([err, 'optionalAccess', _3 => _3.code]) === "ENOENT") return null;
        throw new (0, _chunkF26V7OBDcjs.StorageError)("storage.unknown", `Failed to stat "${safeKey}"`, { providerId: id, cause: err });
      }
    },
    async exists(key) {
      return await this.stat(key) !== null;
    },
    async copy(sourceKey, destinationKey) {
      const src = resolveTarget(sourceKey);
      const dst = resolveTarget(destinationKey);
      await _promises.mkdir.call(void 0, _path.dirname.call(void 0, dst.fullPath), { recursive: true });
      await _promises.copyFile.call(void 0, src.fullPath, dst.fullPath);
      const info = await _promises.stat.call(void 0, dst.fullPath);
      return { key: dst.safeKey, size: info.size, lastModified: info.mtime.toISOString() };
    },
    async move(sourceKey, destinationKey) {
      const src = resolveTarget(sourceKey);
      const dst = resolveTarget(destinationKey);
      await _promises.mkdir.call(void 0, _path.dirname.call(void 0, dst.fullPath), { recursive: true });
      await _promises.rename.call(void 0, src.fullPath, dst.fullPath);
      const info = await _promises.stat.call(void 0, dst.fullPath);
      return { key: dst.safeKey, size: info.size, lastModified: info.mtime.toISOString() };
    },
    async createFolder(prefix) {
      const { fullPath } = resolveTarget(prefix.replace(/\/+$/, ""));
      await _promises.mkdir.call(void 0, fullPath, { recursive: true });
    },
    async testConnection() {
      const started = Date.now();
      await _promises.mkdir.call(void 0, rootDir, { recursive: true });
      return { status: "healthy", ok: true, checkedAt: (/* @__PURE__ */ new Date()).toISOString(), latencyMs: Date.now() - started };
    },
    async healthCheck() {
      return this.testConnection();
    }
  };
}


exports.createLocalFsStorageAdapter = createLocalFsStorageAdapter;
//# sourceMappingURL=local.cjs.map