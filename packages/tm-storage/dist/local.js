import {
  StorageError,
  assertSafeObjectKey,
  toUint8Array
} from "./chunk-ZHLZ6GEO.js";

// src/adapters/local.ts
import { mkdir, readdir, readFile, rm, stat, writeFile, copyFile, rename } from "fs/promises";
import { dirname, join, resolve } from "path";
function createLocalFsStorageAdapter(options) {
  const id = options.id ?? "local-fs";
  const rootDir = resolve(options.rootDir);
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
    const safeKey = assertSafeObjectKey(key, { prefix: options.prefix });
    const fullPath = resolve(rootDir, safeKey);
    if (!fullPath.startsWith(rootDir + (rootDir.endsWith("\\") || rootDir.endsWith("/") ? "" : "\\")) && !fullPath.startsWith(rootDir + "/")) {
      throw new StorageError("storage.forbidden", "Resolved path escapes storage root directory", { providerId: id });
    }
    return { safeKey, fullPath };
  }
  async function walk(dir, relBase, out) {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch (err) {
      if (err?.code === "ENOENT") return;
      throw err;
    }
    for (const entry of entries) {
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full, rel, out);
      } else if (entry.isFile()) {
        const info = await stat(full);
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
      const bytes = toUint8Array(input.body);
      await mkdir(dirname(fullPath), { recursive: true });
      await writeFile(fullPath, bytes);
      const info = await stat(fullPath);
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
        const buf = await readFile(fullPath);
        const info = await stat(fullPath);
        return {
          key: safeKey,
          body: new Uint8Array(buf),
          size: info.size
        };
      } catch (err) {
        if (err?.code === "ENOENT") {
          throw new StorageError("storage.not_found", `Object "${safeKey}" not found`, { providerId: id, cause: err });
        }
        throw new StorageError("storage.unknown", `Failed to read "${safeKey}"`, { providerId: id, cause: err });
      }
    },
    async delete(key) {
      const { fullPath } = resolveTarget(key);
      await rm(fullPath, { force: true });
    },
    async list(input = {}) {
      const all = [];
      await walk(rootDir, "", all);
      const prefix = input.prefix ? input.prefix.replace(/^\/+/, "") : "";
      const filtered = all.filter((m) => !prefix || m.key.startsWith(prefix)).sort((a, b) => a.key.localeCompare(b.key));
      const start = input.cursor ? Number(input.cursor) : 0;
      const limit = input.limit ?? 100;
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
        const info = await stat(fullPath);
        return { key: safeKey, size: info.size, lastModified: info.mtime.toISOString() };
      } catch (err) {
        if (err?.code === "ENOENT") return null;
        throw new StorageError("storage.unknown", `Failed to stat "${safeKey}"`, { providerId: id, cause: err });
      }
    },
    async exists(key) {
      return await this.stat(key) !== null;
    },
    async copy(sourceKey, destinationKey) {
      const src = resolveTarget(sourceKey);
      const dst = resolveTarget(destinationKey);
      await mkdir(dirname(dst.fullPath), { recursive: true });
      await copyFile(src.fullPath, dst.fullPath);
      const info = await stat(dst.fullPath);
      return { key: dst.safeKey, size: info.size, lastModified: info.mtime.toISOString() };
    },
    async move(sourceKey, destinationKey) {
      const src = resolveTarget(sourceKey);
      const dst = resolveTarget(destinationKey);
      await mkdir(dirname(dst.fullPath), { recursive: true });
      await rename(src.fullPath, dst.fullPath);
      const info = await stat(dst.fullPath);
      return { key: dst.safeKey, size: info.size, lastModified: info.mtime.toISOString() };
    },
    async createFolder(prefix) {
      const { fullPath } = resolveTarget(prefix.replace(/\/+$/, ""));
      await mkdir(fullPath, { recursive: true });
    },
    async testConnection() {
      const started = Date.now();
      await mkdir(rootDir, { recursive: true });
      return { status: "healthy", ok: true, checkedAt: (/* @__PURE__ */ new Date()).toISOString(), latencyMs: Date.now() - started };
    },
    async healthCheck() {
      return this.testConnection();
    }
  };
}
export {
  createLocalFsStorageAdapter
};
//# sourceMappingURL=local.js.map