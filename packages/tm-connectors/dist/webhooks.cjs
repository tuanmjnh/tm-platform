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

// src/webhooks.ts
var webhooks_exports = {};
__export(webhooks_exports, {
  bytesToHex: () => bytesToHex,
  constantTimeEqualText: () => constantTimeEqualText,
  createDeliveryDeduplicator: () => createDeliveryDeduplicator,
  getHeader: () => getHeader,
  isTimestampWithinWindow: () => isTimestampWithinWindow,
  rawBodyBytes: () => rawBodyBytes,
  rawBodyText: () => rawBodyText,
  verifyHmacSha256Signature: () => verifyHmacSha256Signature
});
module.exports = __toCommonJS(webhooks_exports);

// src/crypto.ts
function utf8Bytes(value) {
  return new TextEncoder().encode(value);
}
function bytesToHex(bytes) {
  let out = "";
  for (const byte of bytes) out += byte.toString(16).padStart(2, "0");
  return out;
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function constantTimeEqualText(a, b) {
  return constantTimeEqual(utf8Bytes(a), utf8Bytes(b));
}
async function hmacSha256(key, message) {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, message);
  return new Uint8Array(signature);
}

// src/webhooks.ts
function getHeader(headers, name) {
  const target = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) return headers[key];
  }
  return void 0;
}
function rawBodyBytes(rawBody) {
  return typeof rawBody === "string" ? utf8Bytes(rawBody) : rawBody;
}
function rawBodyText(rawBody) {
  return typeof rawBody === "string" ? rawBody : new TextDecoder().decode(rawBody);
}
async function verifyHmacSha256Signature(input) {
  const prefix = input.prefix ?? "sha256=";
  const encoding = input.encoding ?? "hex";
  if (!input.secret || typeof input.signature !== "string") return false;
  const signature = input.signature.trim();
  if (!signature.startsWith(prefix)) return false;
  const providedText = signature.slice(prefix.length);
  if (!providedText) return false;
  let providedBytes;
  if (encoding === "hex") {
    if (!/^[0-9a-fA-F]{64}$/.test(providedText)) return false;
    providedBytes = Uint8Array.from(
      { length: 32 },
      (_, index) => Number.parseInt(providedText.slice(index * 2, index * 2 + 2), 16)
    );
  } else {
    try {
      providedBytes = decodeBase64Strict(providedText);
    } catch {
      return false;
    }
    if (providedBytes.length !== 32) return false;
  }
  const expected = await hmacSha256(utf8Bytes(input.secret), rawBodyBytes(input.rawBody));
  return constantTimeEqual(expected, providedBytes);
}
function decodeBase64Strict(value) {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error("Invalid base64");
  const binary = atob(value);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}
function isTimestampWithinWindow(timestampMs, nowMs, toleranceMs) {
  if (!Number.isFinite(timestampMs) || !Number.isFinite(nowMs) || toleranceMs < 0) return false;
  return Math.abs(nowMs - timestampMs) <= toleranceMs;
}
function createDeliveryDeduplicator(options = {}) {
  const ttlMs = options.ttlMs ?? 24 * 60 * 60 * 1e3;
  const maxEntries = options.maxEntries ?? 1e3;
  const now = options.now ?? Date.now;
  const seen = /* @__PURE__ */ new Map();
  const prune = (currentMs) => {
    for (const [id, expiresAt] of seen) {
      if (expiresAt <= currentMs) seen.delete(id);
    }
  };
  return {
    accept(deliveryId) {
      if (!deliveryId) return false;
      const currentMs = now();
      prune(currentMs);
      const existing = seen.get(deliveryId);
      if (existing !== void 0 && existing > currentMs) return false;
      if (seen.size >= maxEntries) {
        const oldest = seen.keys().next().value;
        if (oldest !== void 0) seen.delete(oldest);
      }
      seen.set(deliveryId, currentMs + ttlMs);
      return true;
    },
    has(deliveryId) {
      if (!deliveryId) return false;
      const expiresAt = seen.get(deliveryId);
      return expiresAt !== void 0 && expiresAt > now();
    },
    size() {
      prune(now());
      return seen.size;
    },
    clear() {
      seen.clear();
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  bytesToHex,
  constantTimeEqualText,
  createDeliveryDeduplicator,
  getHeader,
  isTimestampWithinWindow,
  rawBodyBytes,
  rawBodyText,
  verifyHmacSha256Signature
});
//# sourceMappingURL=webhooks.cjs.map