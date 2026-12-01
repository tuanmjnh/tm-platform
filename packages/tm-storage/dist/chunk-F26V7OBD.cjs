"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }// src/errors.ts
var StorageError = class extends Error {
  
  
  
  
  constructor(code, message, options = {}) {
    super(message, options.cause !== void 0 ? { cause: options.cause } : void 0);
    this.name = "StorageError";
    this.code = code;
    this.providerId = options.providerId;
    this.status = options.status;
    this.retryable = options.retryable === true;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      status: this.status,
      retryable: this.retryable
    };
  }
};
var UnsupportedStorageCapabilityError = class extends StorageError {
  
  constructor(capability, providerId) {
    super(
      "storage.unsupported_capability",
      `Storage capability "${capability}" is not supported by "${providerId || "unknown"}"`,
      { providerId, retryable: false }
    );
    this.name = "UnsupportedStorageCapabilityError";
    this.capability = capability;
  }
};

// src/security.ts
var CONTROL_CHARS = /[\x00-\x1f\x7f]/;
function assertSafeObjectKey(key, options = {}) {
  const raw = String(_nullishCoalesce(key, () => ( "")));
  if (!raw || raw.trim() !== raw) {
    throw new StorageError("storage.invalid_key", "Object key must be a non-empty trimmed string");
  }
  if (CONTROL_CHARS.test(raw)) {
    throw new StorageError("storage.invalid_key", "Object key contains control characters");
  }
  if (raw.includes("\\") || raw.startsWith("/")) {
    throw new StorageError("storage.invalid_key", "Object key must be relative and use forward slashes");
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch (e) {
    throw new StorageError("storage.invalid_key", "Object key contains malformed percent-encoding");
  }
  const segments = decoded.split("/");
  if (segments.some((s) => s === "" || s === "." || s === "..")) {
    throw new StorageError("storage.invalid_key", "Object key contains invalid or traversal segments");
  }
  const normalized = raw;
  if (options.prefix) {
    const cleanPrefix = options.prefix.replace(/^\/+|\/+$/g, "");
    if (cleanPrefix && !normalized.startsWith(`${cleanPrefix}/`) && normalized !== cleanPrefix) {
      throw new StorageError("storage.forbidden", `Object key must stay within prefix "${cleanPrefix}/"`);
    }
  }
  return normalized;
}
function isPrivateOrLoopbackHost(hostname) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h === "::1" || h === "0.0.0.0" || h.endsWith(".local")) return true;
  if (h.startsWith("fe80:") || h.startsWith("fc") || h.startsWith("fd")) return true;
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;
  const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}
function assertSafeEndpointUrl(rawUrl, options = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (e2) {
    throw new StorageError("storage.invalid_config", "Invalid storage endpoint URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new StorageError("storage.invalid_config", `Unsupported endpoint protocol "${parsed.protocol}"`);
  }
  if (!options.allowPrivate && isPrivateOrLoopbackHost(parsed.hostname)) {
    throw new StorageError(
      "storage.ssrf_blocked",
      `Blocked private or loopback storage endpoint "${parsed.hostname}"`
    );
  }
  return parsed;
}
function toUint8Array(body) {
  if (body instanceof Uint8Array) return body;
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  return new TextEncoder().encode(body);
}







exports.StorageError = StorageError; exports.UnsupportedStorageCapabilityError = UnsupportedStorageCapabilityError; exports.assertSafeObjectKey = assertSafeObjectKey; exports.assertSafeEndpointUrl = assertSafeEndpointUrl; exports.toUint8Array = toUint8Array;
//# sourceMappingURL=chunk-F26V7OBD.cjs.map