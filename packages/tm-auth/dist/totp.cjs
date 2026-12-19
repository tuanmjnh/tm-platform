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

// src/totp.ts
var totp_exports = {};
__export(totp_exports, {
  buildOtpAuthUri: () => buildOtpAuthUri,
  computeTotpCode: () => computeTotpCode,
  consumeRecoveryCode: () => consumeRecoveryCode,
  decodeBase32: () => decodeBase32,
  encodeBase32: () => encodeBase32,
  generateRecoveryCodes: () => generateRecoveryCodes,
  generateTotpSecret: () => generateTotpSecret,
  hashRecoveryCode: () => hashRecoveryCode,
  verifyTotpCode: () => verifyTotpCode
});
module.exports = __toCommonJS(totp_exports);
var BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
var RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var DEFAULT_PERIOD_SECONDS = 30;
var DEFAULT_DIGITS = 6;
var RECOVERY_GROUP = 5;
function randomBytes(length) {
  const out = new Uint8Array(length);
  globalThis.crypto.getRandomValues(out);
  return out;
}
function encodeBase32(bytes) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of bytes) {
    value = value << 8 | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET.charAt(value >>> bits - 5 & 31);
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET.charAt(value << 5 - bits & 31);
  return out;
}
function decodeBase32(input) {
  const normalized = String(input || "").toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const out = [];
  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) throw new Error(`Invalid base32 character "${char}"`);
    value = value << 5 | index;
    bits += 5;
    if (bits >= 8) {
      out.push(value >>> bits - 8 & 255);
      bits -= 8;
    }
  }
  return Uint8Array.from(out);
}
function generateTotpSecret(bytes = 20) {
  if (!Number.isInteger(bytes) || bytes < 10) throw new RangeError("TOTP secret must be at least 10 bytes");
  return encodeBase32(randomBytes(bytes));
}
function buildOtpAuthUri(options) {
  const issuer = options.issuer?.trim();
  const label = issuer ? `${issuer}:${options.accountName}` : options.accountName;
  const params = new URLSearchParams({
    secret: options.secret,
    algorithm: "SHA1",
    digits: String(options.digits ?? DEFAULT_DIGITS),
    period: String(options.periodSeconds ?? DEFAULT_PERIOD_SECONDS)
  });
  if (issuer) params.set("issuer", issuer);
  return `otpauth://totp/${encodeURIComponent(label)}?${params.toString()}`;
}
async function hmacSha1(key, message) {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, message);
  return new Uint8Array(sig);
}
function counterToBytes(counter) {
  const out = new Uint8Array(8);
  let value = counter;
  for (let i = 7; i >= 0; i--) {
    out[i] = value & 255;
    value = Math.floor(value / 256);
  }
  return out;
}
async function hotp(secretBytes, counter, digits) {
  const digest = await hmacSha1(secretBytes, counterToBytes(counter));
  const offset = digest[digest.length - 1] & 15;
  const binary = (digest[offset] & 127) << 24 | digest[offset + 1] << 16 | digest[offset + 2] << 8 | digest[offset + 3];
  return String(binary % 10 ** digits).padStart(digits, "0");
}
async function computeTotpCode(secret, options = {}) {
  const period = options.periodSeconds ?? DEFAULT_PERIOD_SECONDS;
  const counter = options.counter ?? Math.floor((options.nowMs ?? Date.now()) / 1e3 / period);
  return hotp(decodeBase32(secret), counter, options.digits ?? DEFAULT_DIGITS);
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function verifyTotpCode(input) {
  const digits = input.digits ?? DEFAULT_DIGITS;
  const period = input.periodSeconds ?? DEFAULT_PERIOD_SECONDS;
  const windowSteps = Math.max(0, input.windowSteps ?? 1);
  const code = String(input.code || "").replace(/\s+/g, "");
  if (!new RegExp(`^\\d{${digits}}$`).test(code)) return { valid: false, reason: "malformed" };
  const secretBytes = decodeBase32(input.secret);
  const currentStep = Math.floor((input.nowMs ?? Date.now()) / 1e3 / period);
  let matched = null;
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const step = currentStep + delta;
    if (step < 0) continue;
    const expected = await hotp(secretBytes, step, digits);
    if (constantTimeEqual(code, expected) && !matched) matched = { step, delta };
  }
  if (!matched) return { valid: false, reason: "mismatch" };
  if (typeof input.lastUsedStep === "number" && matched.step <= input.lastUsedStep) {
    return { valid: false, reason: "replayed", step: matched.step, delta: matched.delta };
  }
  return { valid: true, step: matched.step, delta: matched.delta };
}
function generateRecoveryCodes(count = 10) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const raw = randomBytes(RECOVERY_GROUP * 2);
    let text = "";
    for (const byte of raw) text += RECOVERY_ALPHABET.charAt(byte & 31);
    codes.push(`${text.slice(0, RECOVERY_GROUP)}-${text.slice(RECOVERY_GROUP)}`);
  }
  return codes;
}
function normalizeRecoveryCode(code) {
  return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}
async function hashRecoveryCode(code) {
  const normalized = normalizeRecoveryCode(code);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function consumeRecoveryCode(code, hashes) {
  const candidate = await hashRecoveryCode(code);
  if (!normalizeRecoveryCode(code)) return { matched: false, remaining: [...hashes] };
  let matchedIndex = -1;
  for (let i = 0; i < hashes.length; i++) {
    const hit = constantTimeEqual(candidate, String(hashes[i] || ""));
    if (hit && matchedIndex === -1) matchedIndex = i;
  }
  if (matchedIndex === -1) return { matched: false, remaining: [...hashes] };
  return { matched: true, remaining: hashes.filter((_, i) => i !== matchedIndex) };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildOtpAuthUri,
  computeTotpCode,
  consumeRecoveryCode,
  decodeBase32,
  encodeBase32,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode
});
//# sourceMappingURL=totp.cjs.map