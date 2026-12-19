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

// src/telegram.ts
var telegram_exports = {};
__export(telegram_exports, {
  createTelegramDriver: () => createTelegramDriver,
  verifyTelegramLoginWidget: () => verifyTelegramLoginWidget
});
module.exports = __toCommonJS(telegram_exports);

// src/capabilities.ts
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
function appendQuery(url, query) {
  if (!query) return;
  for (const [key, value] of Object.entries(query)) {
    if (value === void 0 || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, String(item));
    } else {
      url.searchParams.append(key, String(value));
    }
  }
}
function isFormDataBody(value) {
  return typeof FormData !== "undefined" && value instanceof FormData;
}
function httpErrorForStatus(status, providerId, headers, nowMs) {
  const opts = { providerId, status, retryable: false };
  if (status === 401) {
    return new ConnectorError("connector.auth_failed", "Provider rejected the connector credentials (HTTP 401)", opts);
  }
  if (status === 403) {
    return new ConnectorError(
      "connector.scope_missing",
      "Provider denied the request (HTTP 403); check scopes or account permissions",
      opts
    );
  }
  if (status === 404) {
    return new ConnectorError("connector.not_found", "Provider resource was not found (HTTP 404)", opts);
  }
  if (status === 429) {
    return new ConnectorError("connector.rate_limited", "Provider rate limit hit (HTTP 429)", {
      ...opts,
      retryable: true,
      retryAfterMs: parseRetryAfterMs(headers.get("retry-after"), nowMs)
    });
  }
  if (status >= 500) {
    return new ConnectorError("connector.provider_unavailable", `Provider is unavailable (HTTP ${status})`, {
      ...opts,
      retryable: true,
      retryAfterMs: parseRetryAfterMs(headers.get("retry-after"), nowMs)
    });
  }
  if (status === 400 || status === 409 || status === 422) {
    return new ConnectorError("connector.invalid_request", `Provider rejected the request (HTTP ${status})`, opts);
  }
  return new ConnectorError("connector.provider_error", `Provider request failed (HTTP ${status})`, opts);
}
function createConnectorHttpClient(options) {
  if (!options || !Array.isArray(options.allowedHosts) || options.allowedHosts.length === 0) {
    throw new ConnectorError("connector.invalid_request", "Connector HTTP client requires an allowed host list", {
      providerId: options?.providerId
    });
  }
  const allowedHosts = options.allowedHosts.map(normalizeHost);
  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new ConnectorError("connector.unsupported", "No fetch implementation is available for connector requests", {
      providerId: options.providerId
    });
  }
  const now = options.now ?? Date.now;
  return {
    allowedHosts,
    async request(input) {
      let url;
      try {
        url = new URL(input.url);
      } catch {
        throw new ConnectorError("connector.invalid_request", "Invalid connector request URL", {
          providerId: options.providerId
        });
      }
      appendQuery(url, input.query);
      assertAllowedConnectorUrl(url, allowedHosts, options.providerId);
      const headers = {};
      for (const [key, value] of Object.entries(input.headers ?? {})) {
        headers[key.toLowerCase()] = value;
      }
      if (!("accept" in headers)) headers.accept = "application/json";
      let body;
      if (input.form !== void 0) {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(input.form)) {
          if (value === void 0 || value === null) continue;
          if (Array.isArray(value)) {
            for (const item of value) params.append(key, String(item));
          } else {
            params.append(key, String(value));
          }
        }
        body = params.toString();
        if (!("content-type" in headers)) headers["content-type"] = "application/x-www-form-urlencoded";
      } else if (input.body !== void 0) {
        if (isFormDataBody(input.body) || input.body instanceof URLSearchParams) {
          body = input.body;
        } else if (typeof input.body === "string" || input.body instanceof Uint8Array || input.body instanceof ArrayBuffer) {
          body = input.body;
        } else {
          body = JSON.stringify(input.body);
          if (!("content-type" in headers)) headers["content-type"] = "application/json";
        }
      }
      let response;
      try {
        response = await fetchImpl(url.toString(), {
          method: input.method ?? "GET",
          headers,
          body,
          redirect: "manual",
          credentials: "omit"
        });
      } catch (err) {
        if (err instanceof ConnectorError) throw err;
        throw new ConnectorError("connector.network", "Provider request failed before receiving a response", {
          providerId: options.providerId,
          retryable: true,
          cause: err
        });
      }
      const status = response.status;
      const isNonOk = status < 200 || status >= 300;
      if (status === 0 || status >= 300 && status < 400) {
        throw new ConnectorError("connector.host_blocked", "Provider redirects are refused by the connector client", {
          providerId: options.providerId,
          status
        });
      }
      if (isNonOk && !input.allowNonOkStatus) {
        throw httpErrorForStatus(status, options.providerId, response.headers, now());
      }
      let text = "";
      if (status !== 204) {
        try {
          text = await response.text();
        } catch (err) {
          throw new ConnectorError("connector.network", "Failed to read the provider response body", {
            providerId: options.providerId,
            retryable: true,
            cause: err
          });
        }
      }
      const expect = input.expect ?? "json";
      let data;
      if (expect === "empty" || text.length === 0) {
        data = void 0;
      } else if (expect === "text") {
        data = text;
      } else {
        try {
          data = JSON.parse(text);
        } catch (err) {
          if (!isNonOk) {
            throw new ConnectorError("connector.invalid_response", "Provider returned a non-JSON response", {
              providerId: options.providerId,
              status,
              cause: err
            });
          }
          data = void 0;
        }
      }
      return { status, headers: response.headers, data };
    }
  };
}

// src/webhooks.ts
function getHeader(headers, name) {
  const target = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) return headers[key];
  }
  return void 0;
}

// src/telegram.ts
var TELEGRAM_ALLOWED_HOSTS = ["api.telegram.org"];
var TELEGRAM_API_BASE = "https://api.telegram.org";
var TELEGRAM_AUTH_KINDS = ["static_token"];
function getTelegramCapabilities() {
  return { ...CONNECTOR_CAPABILITIES.telegram };
}
function assertBotToken(token) {
  if (typeof token !== "string" || !/^[A-Za-z0-9:_-]+$/.test(token)) {
    throw new ConnectorError("connector.token_missing", "Telegram bot token is missing or malformed", {
      providerId: "telegram"
    });
  }
  return token;
}
function normalizeTelegramMethod(path) {
  const method = path.startsWith("/") ? path.slice(1) : path;
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(method)) {
    throw new ConnectorError("connector.invalid_request", "Telegram Bot API method name is invalid", {
      providerId: "telegram"
    });
  }
  return method;
}
function createTelegramDriver(options = {}) {
  const client = createConnectorHttpClient({
    allowedHosts: TELEGRAM_ALLOWED_HOSTS,
    providerId: "telegram",
    fetch: options.fetch
  });
  async function callBotApi(accessToken, method, input = {}) {
    const token = assertBotToken(accessToken);
    const normalizedMethod = normalizeTelegramMethod(method);
    const response = await client.request({
      url: `${TELEGRAM_API_BASE}/bot${token}/${normalizedMethod}`,
      method: "POST",
      query: input.query,
      body: input.body ?? {}
    });
    const payload = response.data;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new ConnectorError("connector.invalid_response", "Telegram Bot API returned a non-object response", {
        providerId: "telegram",
        status: response.status
      });
    }
    const data = payload;
    if (data.ok !== true) {
      const description = typeof data.description === "string" ? data.description.slice(0, 200) : "Telegram Bot API request failed";
      throw new ConnectorError("connector.provider_error", description, {
        providerId: "telegram",
        status: response.status
      });
    }
    return data.result;
  }
  return {
    id: "telegram",
    authKinds: TELEGRAM_AUTH_KINDS,
    allowedHosts: TELEGRAM_ALLOWED_HOSTS,
    getCapabilities: getTelegramCapabilities,
    async getProfile(accessToken) {
      const result = await callBotApi(accessToken, "getMe");
      if (typeof result?.id !== "number" && typeof result?.id !== "string") {
        throw new ConnectorError("connector.invalid_response", "Telegram getMe response is missing id", {
          providerId: "telegram"
        });
      }
      const firstName = typeof result.first_name === "string" ? result.first_name : void 0;
      const lastName = typeof result.last_name === "string" ? result.last_name : void 0;
      const name = [firstName, lastName].filter(Boolean).join(" ") || void 0;
      return {
        id: String(result.id),
        ...name ? { name } : {},
        ...typeof result.username === "string" ? { username: result.username } : {}
      };
    },
    async verifyWebhook(input) {
      if (!input.secret) return false;
      const header = getHeader(input.headers ?? {}, "X-Telegram-Bot-Api-Secret-Token");
      if (typeof header !== "string" || !header) return false;
      return constantTimeEqualText(header, input.secret);
    },
    async request(input) {
      return callBotApi(input.connection.tokens.accessToken, input.path, {
        query: input.query,
        body: input.body
      });
    }
  };
}
async function verifyTelegramLoginWidget(input) {
  if (!input || !input.data || typeof input.data !== "object" || !input.botToken) return false;
  const hashValue = input.data.hash;
  if (typeof hashValue !== "string" || !/^[0-9a-fA-F]{64}$/.test(hashValue)) return false;
  const authDateRaw = input.data.auth_date;
  const authDate = typeof authDateRaw === "number" ? authDateRaw : Number(authDateRaw);
  if (!Number.isFinite(authDate) || authDate <= 0) return false;
  const nowMs = input.nowMs ?? Date.now();
  const maxAgeSeconds = input.maxAgeSeconds ?? 24 * 60 * 60;
  const authDateMs = authDate * 1e3;
  if (authDateMs < nowMs - maxAgeSeconds * 1e3) return false;
  if (authDateMs > nowMs + 5 * 60 * 1e3) return false;
  const lines = [];
  for (const key of Object.keys(input.data).sort()) {
    if (key === "hash") continue;
    const value = input.data[key];
    if (value === void 0) continue;
    lines.push(`${key}=${String(value)}`);
  }
  const secretKey = await sha256(utf8Bytes(input.botToken));
  const expected = bytesToHex(await hmacSha256(secretKey, utf8Bytes(lines.join("\n"))));
  return constantTimeEqualText(expected, hashValue.toLowerCase());
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createTelegramDriver,
  verifyTelegramLoginWidget
});
//# sourceMappingURL=telegram.cjs.map