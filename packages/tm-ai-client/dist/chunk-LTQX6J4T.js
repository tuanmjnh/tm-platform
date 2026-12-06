// src/errors.ts
var AIClientError = class extends Error {
  code;
  status;
  retryAfterMs;
  constructor(code, message, extra) {
    super(message);
    this.name = "AIClientError";
    this.code = code;
    this.status = extra?.status;
    this.retryAfterMs = extra?.retryAfterMs;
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
  } catch {
    return /localhost|127\.0\.0\.1|::1|0\.0\.0\.0|\.local/i.test(value);
  }
}

export {
  AIClientError,
  isLocalEndpoint
};
//# sourceMappingURL=chunk-LTQX6J4T.js.map