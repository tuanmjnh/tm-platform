"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/errors.ts
var AIClientError = class extends Error {
  
  
  
  constructor(code, message, extra) {
    super(message);
    this.name = "AIClientError";
    this.code = code;
    this.status = _optionalChain([extra, 'optionalAccess', _ => _.status]);
    this.retryAfterMs = _optionalChain([extra, 'optionalAccess', _2 => _2.retryAfterMs]);
  }
};
function isLocalEndpoint(baseUrl) {
  if (!baseUrl) return false;
  const value = String(baseUrl).trim();
  if (!value) return false;
  try {
    const raw = value.includes("://") ? value : `http://${value}`;
    const host = new URL(raw).hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "0.0.0.0" || host.endsWith(".local") || /^(10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.)/.test(host);
  } catch (e) {
    return /localhost|127\.0\.0\.1|::1|0\.0\.0\.0|\.local/i.test(value);
  }
}




exports.AIClientError = AIClientError; exports.isLocalEndpoint = isLocalEndpoint;
//# sourceMappingURL=chunk-Q3YHYSSQ.cjs.map