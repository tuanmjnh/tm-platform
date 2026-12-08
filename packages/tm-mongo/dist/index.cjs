"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  createMongoConnectionManager: () => createMongoConnectionManager,
  redactMongoUriCredentials: () => redactMongoUriCredentials
});
module.exports = __toCommonJS(index_exports);

// src/connection.ts
var DEFAULT_COOLDOWN_MS = 3e4;
function redactMongoUriCredentials(message) {
  return message.replace(/(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi, "$1[REDACTED]@");
}
function registry() {
  const g = globalThis;
  if (!g.__tmMongoRegistry) g.__tmMongoRegistry = {};
  return g.__tmMongoRegistry;
}
function defaultLog(level, message) {
  if (level === "warn") console.warn(message);
  else console.log(message);
}
function createMongoConnectionManager(managerOptions) {
  const createConnection = managerOptions.createConnection;
  const cooldownMs = managerOptions.cooldownMs ?? DEFAULT_COOLDOWN_MS;
  const rawLog = managerOptions.log ?? defaultLog;
  const log = (level, message) => rawLog(level, redactMongoUriCredentials(message));
  async function get(uri, dbName, name = "default", options = {}) {
    const targetUri = (uri || "").trim();
    if (!targetUri) return null;
    const entries = registry();
    if (!entries[name]) {
      entries[name] = { conn: null, uri: targetUri, db: dbName, promise: null, lastAttempt: 0, generation: 0 };
    }
    const entry = entries[name];
    if (entry.uri !== targetUri || entry.db !== dbName) {
      entry.generation += 1;
      if (entry.conn) await entry.conn.close().catch(() => {
      });
      entry.conn = null;
      entry.promise = null;
      entry.lastAttempt = 0;
      entry.uri = targetUri;
      entry.db = dbName;
    }
    if (entry.conn && entry.conn.readyState === 1) return entry.conn;
    if (entry.promise) return entry.promise;
    if (entry.lastAttempt && Date.now() - entry.lastAttempt < cooldownMs) return null;
    entry.lastAttempt = Date.now();
    const generation = entry.generation;
    const attempt = (async () => {
      let conn = null;
      try {
        conn = createConnection(targetUri, {
          dbName,
          bufferCommands: false,
          maxPoolSize: options.maxPoolSize ?? 2,
          serverSelectionTimeoutMS: options.serverSelectionTimeoutMS ?? 5e3,
          socketTimeoutMS: options.socketTimeoutMS ?? 15e3,
          connectTimeoutMS: options.connectTimeoutMS ?? 1e4,
          heartbeatFrequencyMS: options.heartbeatFrequencyMS ?? 1e4,
          retryWrites: true,
          authSource: options.authSource ?? "admin"
        });
        await conn.asPromise();
        if (entry.generation !== generation) {
          await conn.close().catch(() => {
          });
          return null;
        }
        conn.on("error", (err) => {
          log("warn", `[Mongo:${name}] connection error: ${err?.message ?? "unknown"}`);
          if (entry.conn === conn) entry.conn = null;
        });
        conn.on("disconnected", () => {
          if (entry.conn === conn) entry.conn = null;
        });
        entry.conn = conn;
        log("info", `[Mongo:${name}] connected \u2192 db "${dbName}"`);
        return conn;
      } catch (error) {
        log("warn", `[Mongo:${name}] connect failed: ${error?.message ?? String(error)}`);
        if (entry.conn === conn) entry.conn = null;
        return null;
      } finally {
        if (entry.generation === generation) entry.promise = null;
      }
    })();
    entry.promise = attempt;
    return attempt;
  }
  async function close(name) {
    const entries = registry();
    const names = name ? [name] : Object.keys(entries);
    for (const key of names) {
      const entry = entries[key];
      if (!entry) continue;
      entry.generation += 1;
      try {
        if (entry.conn && entry.conn.readyState !== 0) {
          await entry.conn.close();
        }
      } catch {
      }
      entry.conn = null;
      entry.promise = null;
      entry.lastAttempt = 0;
      if (!name) delete entries[key];
    }
  }
  function isConnected(name = "default") {
    const entry = registry()[name];
    return Boolean(entry?.conn && entry.conn.readyState === 1);
  }
  return { get, isConnected, close };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createMongoConnectionManager,
  redactMongoUriCredentials
});
//# sourceMappingURL=index.cjs.map