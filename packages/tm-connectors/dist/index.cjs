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
var src_exports = {};
__export(src_exports, {
  CONNECTOR_CAPABILITIES: () => CONNECTOR_CAPABILITIES,
  CONNECTOR_PROVIDER_IDS: () => CONNECTOR_PROVIDER_IDS,
  ConnectorError: () => ConnectorError,
  assertAllowedConnectorUrl: () => assertAllowedConnectorUrl,
  bytesToBase64Url: () => bytesToBase64Url,
  bytesToHex: () => bytesToHex,
  connectorHostFromUrl: () => connectorHostFromUrl,
  constantTimeEqual: () => constantTimeEqual,
  constantTimeEqualText: () => constantTimeEqualText,
  createDeliveryDeduplicator: () => createDeliveryDeduplicator,
  getConnectorCapabilities: () => getConnectorCapabilities,
  getHeader: () => getHeader,
  hmacSha256: () => hmacSha256,
  isConnectorProviderId: () => isConnectorProviderId,
  isPrivateIpOrLoopback: () => isPrivateIpOrLoopback,
  isTimestampWithinWindow: () => isTimestampWithinWindow,
  normalizeConnectorBaseUrl: () => normalizeConnectorBaseUrl,
  parseRetryAfterMs: () => parseRetryAfterMs,
  randomBase64Url: () => randomBase64Url,
  rawBodyBytes: () => rawBodyBytes,
  rawBodyText: () => rawBodyText,
  sha256: () => sha256,
  verifyHmacSha256Signature: () => verifyHmacSha256Signature,
  verifyRs256Jwk: () => verifyRs256Jwk
});
module.exports = __toCommonJS(src_exports);

// src/errors.ts
var CONNECTOR_ERROR_BRAND = /* @__PURE__ */ Symbol.for("@tuanmjnh/tm-connectors/ConnectorError");
var ConnectorError = class extends Error {
  code;
  providerId;
  status;
  retryable;
  retryAfterMs;
  [CONNECTOR_ERROR_BRAND] = true;
  static [Symbol.hasInstance](value) {
    return typeof value === "object" && value !== null && value[CONNECTOR_ERROR_BRAND] === true;
  }
  constructor(code, message, options = {}) {
    super(message, options.cause !== void 0 ? { cause: options.cause } : void 0);
    this.name = "ConnectorError";
    this.code = code;
    this.providerId = options.providerId;
    this.status = options.status;
    this.retryable = options.retryable === true;
    this.retryAfterMs = options.retryAfterMs;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      status: this.status,
      retryable: this.retryable,
      retryAfterMs: this.retryAfterMs
    };
  }
};

// src/capabilities.ts
var CONNECTOR_PROVIDER_IDS = [
  "facebook",
  "zalo",
  "tiktok",
  "telegram",
  "notion",
  "github",
  "google"
];
var CONNECTOR_CAPABILITIES = {
  facebook: {
    publishPost: true,
    publishMedia: true,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: false,
    webhooks: true,
    refreshable: true
  },
  zalo: {
    publishPost: false,
    publishMedia: false,
    sendMessage: true,
    readProfile: true,
    readContent: false,
    readWorkspace: false,
    webhooks: true,
    refreshable: true
  },
  tiktok: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: false,
    webhooks: false,
    refreshable: true
  },
  telegram: {
    publishPost: false,
    publishMedia: false,
    sendMessage: true,
    readProfile: true,
    readContent: false,
    readWorkspace: false,
    webhooks: true,
    refreshable: false
  },
  notion: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: false,
    readWorkspace: true,
    webhooks: true,
    refreshable: false
  },
  github: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: false,
    webhooks: true,
    refreshable: true
  },
  google: {
    publishPost: false,
    publishMedia: false,
    sendMessage: false,
    readProfile: true,
    readContent: true,
    readWorkspace: true,
    webhooks: true,
    refreshable: true
  }
};
function isConnectorProviderId(value) {
  return typeof value === "string" && CONNECTOR_PROVIDER_IDS.includes(value);
}
function getConnectorCapabilities(provider) {
  const caps = CONNECTOR_CAPABILITIES[provider];
  if (!caps) throw new Error(`Unknown connector provider "${String(provider)}"`);
  return { ...caps };
}

// src/http.ts
function isPrivateIpOrLoopback(hostname) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!h) return false;
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local")) return true;
  if (h.includes(":")) {
    if (h === "::" || h === "::1") return true;
    if (/^fe[89ab]/.test(h) || /^f[cd]/.test(h) || /^ff/.test(h)) return true;
    if (h.startsWith("::ffff:")) {
      const mapped = h.slice("::ffff:".length);
      if (mapped.includes(".")) return isPrivateIpOrLoopback(mapped);
      const hex = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped);
      if (hex) {
        const high = Number.parseInt(hex[1], 16);
        const low = Number.parseInt(hex[2], 16);
        return isPrivateIpOrLoopback(`${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`);
      }
    }
    return false;
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (!ipv4) return false;
  const [a, b, c] = ipv4.slice(1).map(Number);
  if (ipv4.slice(1).some((part) => Number(part) > 255)) return false;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a >= 224) return true;
  return false;
}
function normalizeHost(hostname) {
  return hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
}
function normalizeConnectorBaseUrl(input, providerId) {
  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    throw new ConnectorError("connector.invalid_request", "Invalid connector base URL", { providerId });
  }
  if (parsed.protocol !== "https:") {
    throw new ConnectorError("connector.host_blocked", "Connector base URL must use HTTPS", { providerId });
  }
  if (parsed.username || parsed.password) {
    throw new ConnectorError("connector.host_blocked", "Connector base URL must not include credentials", { providerId });
  }
  if (parsed.search || parsed.hash) {
    throw new ConnectorError("connector.invalid_request", "Connector base URL must not include query or hash", { providerId });
  }
  if (isPrivateIpOrLoopback(parsed.hostname)) {
    throw new ConnectorError("connector.host_blocked", "Connector base URL must not target a private or loopback host", { providerId });
  }
  if (parsed.port && parsed.port !== "443") {
    throw new ConnectorError("connector.host_blocked", "Connector base URL must use the default HTTPS port", { providerId });
  }
  return parsed.toString().replace(/\/+$/, "");
}
function connectorHostFromUrl(url, providerId) {
  const normalized = normalizeConnectorBaseUrl(url, providerId);
  return normalizeHost(new URL(normalized).hostname);
}
function assertAllowedConnectorUrl(input, allowedHosts, providerId) {
  let parsed;
  try {
    parsed = input instanceof URL ? new URL(input.toString()) : new URL(input);
  } catch {
    throw new ConnectorError("connector.invalid_request", "Invalid connector request URL", { providerId });
  }
  if (parsed.protocol !== "https:") {
    throw new ConnectorError("connector.host_blocked", "Connector requests must use HTTPS", { providerId });
  }
  if (parsed.username || parsed.password) {
    throw new ConnectorError("connector.host_blocked", "Connector request URL must not include credentials", { providerId });
  }
  if (parsed.port && parsed.port !== "443") {
    throw new ConnectorError("connector.host_blocked", "Connector request URL must use the default HTTPS port", { providerId });
  }
  const host = normalizeHost(parsed.hostname);
  if (isPrivateIpOrLoopback(host)) {
    throw new ConnectorError("connector.host_blocked", "Connector requests must not target private or loopback hosts", { providerId });
  }
  const allowed = new Set(allowedHosts.map(normalizeHost));
  if (!allowed.has(host)) {
    throw new ConnectorError("connector.host_blocked", `Host "${host}" is not allowed for this connector`, { providerId });
  }
  return parsed;
}
function parseRetryAfterMs(value, nowMs = Date.now()) {
  if (!value) return void 0;
  const trimmed = value.trim();
  if (!trimmed) return void 0;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) ? Math.max(0, Math.round(seconds * 1e3)) : void 0;
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isFinite(dateMs)) return void 0;
  return Math.max(0, dateMs - nowMs);
}

// src/crypto.ts
var BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function utf8Bytes(value) {
  return new TextEncoder().encode(value);
}
function bytesToBase64(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const has1 = i + 1 < bytes.length;
    const has2 = i + 2 < bytes.length;
    const b1 = has1 ? bytes[i + 1] : 0;
    const b2 = has2 ? bytes[i + 2] : 0;
    out += BASE64_ALPHABET[b0 >> 2];
    out += BASE64_ALPHABET[(b0 & 3) << 4 | b1 >> 4];
    out += has1 ? BASE64_ALPHABET[(b1 & 15) << 2 | b2 >> 6] : "=";
    out += has2 ? BASE64_ALPHABET[b2 & 63] : "=";
  }
  return out;
}
function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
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
function randomBytes(length) {
  const out = new Uint8Array(length);
  globalThis.crypto.getRandomValues(out);
  return out;
}
function randomBase64Url(byteLength = 32) {
  return bytesToBase64Url(randomBytes(byteLength));
}
async function sha256(bytes) {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return new Uint8Array(digest);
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
async function verifyRs256Jwk(jwk, signingInput, signature) {
  const key = await globalThis.crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  return globalThis.crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    signature,
    utf8Bytes(signingInput)
  );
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
  CONNECTOR_CAPABILITIES,
  CONNECTOR_PROVIDER_IDS,
  ConnectorError,
  assertAllowedConnectorUrl,
  bytesToBase64Url,
  bytesToHex,
  connectorHostFromUrl,
  constantTimeEqual,
  constantTimeEqualText,
  createDeliveryDeduplicator,
  getConnectorCapabilities,
  getHeader,
  hmacSha256,
  isConnectorProviderId,
  isPrivateIpOrLoopback,
  isTimestampWithinWindow,
  normalizeConnectorBaseUrl,
  parseRetryAfterMs,
  randomBase64Url,
  rawBodyBytes,
  rawBodyText,
  sha256,
  verifyHmacSha256Signature,
  verifyRs256Jwk
});
//# sourceMappingURL=index.cjs.map