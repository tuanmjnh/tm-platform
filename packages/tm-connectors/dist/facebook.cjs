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

// src/facebook.ts
var facebook_exports = {};
__export(facebook_exports, {
  createFacebookDriver: () => createFacebookDriver
});
module.exports = __toCommonJS(facebook_exports);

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
function joinConnectorPath(baseUrl, path, providerId) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("?") || path.includes("#") || path.split("/").some((segment) => segment === "." || segment === "..")) {
    throw new ConnectorError("connector.invalid_request", "Connector request path is invalid", { providerId });
  }
  return baseUrl.replace(/\/+$/, "") + path;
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

// src/oauth.ts
var STATE_TTL_MS = 10 * 60 * 1e3;
var PKCE_VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;
var CODE_CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;
var OAUTH_AUTH_ERROR_RE = /invalid_grant|invalid_client|access_denied|unauthorized|bad_verification_code/i;
async function createCodeChallenge(codeVerifier) {
  if (typeof codeVerifier !== "string" || !PKCE_VERIFIER_RE.test(codeVerifier)) {
    throw new ConnectorError(
      "connector.invalid_request",
      "PKCE code_verifier must be 43-128 unreserved characters",
      { providerId: void 0 }
    );
  }
  return bytesToBase64Url(await sha256(utf8Bytes(codeVerifier)));
}
async function resolveOAuthCodeChallenge(input, options = {}) {
  if (input.codeChallenge) {
    if (!CODE_CHALLENGE_RE.test(input.codeChallenge)) {
      throw new ConnectorError("connector.invalid_request", "PKCE code_challenge is malformed", {
        providerId: options.providerId
      });
    }
    return input.codeChallenge;
  }
  if (input.codeVerifier) return createCodeChallenge(input.codeVerifier);
  if (options.required) {
    throw new ConnectorError("connector.invalid_request", "PKCE code_verifier is required for this provider", {
      providerId: options.providerId
    });
  }
  return void 0;
}
function buildOAuthAuthorizeUrl(input) {
  if (!input.clientId) {
    throw new ConnectorError("connector.invalid_request", "OAuth client id is required", {
      providerId: input.providerId
    });
  }
  if (!input.redirectUri) {
    throw new ConnectorError("connector.invalid_request", "OAuth redirectUri is required", {
      providerId: input.providerId
    });
  }
  if (!input.state) {
    throw new ConnectorError("connector.invalid_request", "OAuth state is required", {
      providerId: input.providerId
    });
  }
  const url = assertAllowedConnectorUrl(input.authorizeUrl, input.allowedHosts, input.providerId);
  url.searchParams.set(input.clientIdParam ?? "client_id", input.clientId);
  url.searchParams.set("redirect_uri", input.redirectUri);
  if (input.includeResponseType !== false) url.searchParams.set("response_type", "code");
  url.searchParams.set("state", input.state);
  if (input.scopes && input.scopes.length > 0) {
    url.searchParams.set(input.scopeParam ?? "scope", input.scopes.join(input.scopeSeparator ?? " "));
  }
  if (input.codeChallenge) {
    url.searchParams.set("code_challenge", input.codeChallenge);
    url.searchParams.set("code_challenge_method", input.codeChallengeMethod ?? "S256");
  }
  for (const [key, value] of Object.entries(input.extraParams ?? {})) {
    if (value !== void 0) url.searchParams.set(key, value);
  }
  return url.toString();
}
function basicAuthorizationHeader(clientId, clientSecret) {
  return `Basic ${bytesToBase64(utf8Bytes(`${clientId}:${clientSecret}`))}`;
}
function hasHeader(headers, name) {
  const target = name.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === target);
}
function appendFormValue(form, key, value) {
  if (value === void 0 || value === null) return;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    form[key] = value;
  }
}
function parseScopes(value) {
  if (Array.isArray(value)) {
    const parts = value.filter((item) => typeof item === "string");
    return parts.length > 0 ? parts : void 0;
  }
  if (typeof value === "string") {
    const parts = value.split(/[\s,]+/).filter(Boolean);
    return parts.length > 0 ? parts : void 0;
  }
  return void 0;
}
function parseSeconds(value) {
  const numeric = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(numeric) || numeric <= 0) return void 0;
  return numeric;
}
function normalizeOAuthTokens(raw, nowMs) {
  const accessToken = raw.access_token;
  if (typeof accessToken !== "string" || !accessToken) {
    throw new ConnectorError("connector.invalid_response", "OAuth token response is missing access_token");
  }
  const tokens = { accessToken };
  if (typeof raw.refresh_token === "string" && raw.refresh_token) tokens.refreshToken = raw.refresh_token;
  if (typeof raw.token_type === "string" && raw.token_type) tokens.tokenType = raw.token_type;
  const scopes = parseScopes(raw.scope);
  if (scopes) tokens.scopes = scopes;
  const expiresIn = parseSeconds(raw.expires_in);
  if (expiresIn !== void 0) tokens.expiresAt = new Date(nowMs + expiresIn * 1e3).toISOString();
  const refreshExpiresIn = parseSeconds(raw.refresh_expires_in) ?? parseSeconds(raw.refresh_token_expires_in);
  if (refreshExpiresIn !== void 0) {
    tokens.refreshExpiresAt = new Date(nowMs + refreshExpiresIn * 1e3).toISOString();
  }
  return tokens;
}
async function requestOAuthToken(input) {
  if (!Array.isArray(input.allowedHosts) || input.allowedHosts.length === 0) {
    throw new ConnectorError("connector.invalid_request", "OAuth token requests require allowed hosts", {
      providerId: input.providerId
    });
  }
  const headers = { accept: "application/json", ...input.headers ?? {} };
  const clientAuth = input.clientAuth ?? "none";
  if (clientAuth === "basic") {
    if (!input.clientId || !input.clientSecret) {
      throw new ConnectorError("connector.invalid_request", "OAuth client credentials are required", {
        providerId: input.providerId
      });
    }
    if (!hasHeader(headers, "authorization")) {
      headers.authorization = basicAuthorizationHeader(input.clientId, input.clientSecret);
    }
  }
  let form = input.form;
  if (clientAuth === "body") {
    if (!input.clientId || !input.clientSecret) {
      throw new ConnectorError("connector.invalid_request", "OAuth client credentials are required", {
        providerId: input.providerId
      });
    }
    form = { ...form ?? {} };
    if (!("client_id" in form)) appendFormValue(form, "client_id", input.clientId);
    if (!("client_secret" in form)) appendFormValue(form, "client_secret", input.clientSecret);
  }
  const client = createConnectorHttpClient({
    allowedHosts: input.allowedHosts,
    providerId: input.providerId,
    fetch: input.fetch,
    now: input.now
  });
  const response = await client.request({
    url: input.url,
    method: input.method ?? "POST",
    headers,
    query: input.query,
    form,
    body: input.body,
    allowNonOkStatus: true
  });
  if (response.status < 200 || response.status >= 300) {
    const raw2 = response.data;
    if ((response.status === 400 || response.status === 401) && raw2 && typeof raw2 === "object" && !Array.isArray(raw2) && isOAuthAuthErrorCode(raw2.error)) {
      throw new ConnectorError(
        "connector.auth_failed",
        oauthProviderError(raw2, "OAuth token request was rejected"),
        { providerId: input.providerId, status: response.status }
      );
    }
    throw httpErrorForStatus(response.status, input.providerId, response.headers, (input.now ?? Date.now)());
  }
  if (!response.data || typeof response.data !== "object" || Array.isArray(response.data)) {
    throw new ConnectorError("connector.invalid_response", "OAuth token endpoint returned a non-object response", {
      providerId: input.providerId,
      status: response.status
    });
  }
  const raw = response.data;
  const nowMs = (input.now ?? Date.now)();
  if (typeof raw.access_token !== "string" || !raw.access_token) {
    const providerError = oauthProviderError(raw, "OAuth token endpoint did not return an access token");
    const isAuthError = isOAuthAuthErrorCode(raw.error);
    throw new ConnectorError(isAuthError ? "connector.auth_failed" : "connector.invalid_response", providerError, {
      providerId: input.providerId,
      status: response.status
    });
  }
  return { tokens: normalizeOAuthTokens(raw, nowMs), raw };
}
function isOAuthAuthErrorCode(value) {
  return typeof value === "string" && OAUTH_AUTH_ERROR_RE.test(value);
}
function oauthProviderError(raw, fallback) {
  const providerError = typeof raw.error === "string" ? raw.error : typeof raw.error_description === "string" ? raw.error_description : fallback;
  return sanitizeProviderMessage(providerError);
}
function sanitizeProviderMessage(message) {
  return message.replace(/\s+/g, " ").slice(0, 200);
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

// src/facebook.ts
var FACEBOOK_ALLOWED_HOSTS = ["www.facebook.com", "graph.facebook.com"];
var FACEBOOK_DIALOG_HOST = "https://www.facebook.com";
var FACEBOOK_GRAPH_HOST = "https://graph.facebook.com";
var FACEBOOK_DEFAULT_VERSION = "v27.0";
var FACEBOOK_AUTH_KINDS = ["oauth2", "oauth2_pkce"];
function getFacebookCapabilities() {
  return { ...CONNECTOR_CAPABILITIES.facebook };
}
function requireFacebookCredentials(options) {
  if (!options || !options.appId || !options.appSecret) {
    throw new ConnectorError("connector.invalid_request", "Facebook appId and appSecret are required", {
      providerId: "facebook"
    });
  }
  return { appId: options.appId, appSecret: options.appSecret };
}
function assertFacebookError(data, status) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return;
  const error = data.error;
  if (error && typeof error === "object") {
    const message = error.message;
    throw new ConnectorError(
      "connector.provider_error",
      typeof message === "string" && message ? message.slice(0, 200) : "Facebook Graph API returned an error",
      { providerId: "facebook", status }
    );
  }
}
function createFacebookDriver(options) {
  const { appId, appSecret } = requireFacebookCredentials(options);
  const graphVersion = options.graphVersion ?? FACEBOOK_DEFAULT_VERSION;
  if (!/^v\d+\.\d+$/.test(graphVersion)) {
    throw new ConnectorError("connector.invalid_request", "Facebook Graph API version must look like v27.0", {
      providerId: "facebook"
    });
  }
  const graphBase = `${FACEBOOK_GRAPH_HOST}/${graphVersion}`;
  const tokenUrl = `${graphBase}/oauth/access_token`;
  const client = createConnectorHttpClient({
    allowedHosts: FACEBOOK_ALLOWED_HOSTS,
    providerId: "facebook",
    fetch: options.fetch,
    now: options.now
  });
  const appsecretProof = async (accessToken) => bytesToHex(await hmacSha256(utf8Bytes(appSecret), utf8Bytes(accessToken)));
  async function graphRequest(accessToken, method, path, query, body) {
    const proof = await appsecretProof(accessToken);
    const response = await client.request({
      url: joinConnectorPath(graphBase, path, "facebook"),
      method: method ?? "GET",
      query: { ...query ?? {}, access_token: accessToken, appsecret_proof: proof },
      body
    });
    assertFacebookError(response.data, response.status);
    return response.data;
  }
  async function exchangeForLongLived(shortLivedToken) {
    const result = await requestOAuthToken({
      providerId: "facebook",
      allowedHosts: FACEBOOK_ALLOWED_HOSTS,
      url: tokenUrl,
      method: "GET",
      query: {
        grant_type: "fb_exchange_token",
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: shortLivedToken
      },
      fetch: options.fetch,
      now: options.now
    });
    return result.tokens;
  }
  return {
    id: "facebook",
    authKinds: FACEBOOK_AUTH_KINDS,
    allowedHosts: FACEBOOK_ALLOWED_HOSTS,
    getCapabilities: getFacebookCapabilities,
    async buildAuthorizeUrl(input) {
      const codeChallenge = await resolveOAuthCodeChallenge(input, { providerId: "facebook" });
      return buildOAuthAuthorizeUrl({
        providerId: "facebook",
        authorizeUrl: `${FACEBOOK_DIALOG_HOST}/${graphVersion}/dialog/oauth`,
        allowedHosts: FACEBOOK_ALLOWED_HOSTS,
        clientId: appId,
        redirectUri: input.redirectUri,
        state: input.state,
        scopes: input.scopes ?? ["public_profile"],
        scopeSeparator: ",",
        codeChallenge
      });
    },
    async exchangeCode(input) {
      const shortLived = await requestOAuthToken({
        providerId: "facebook",
        allowedHosts: FACEBOOK_ALLOWED_HOSTS,
        url: tokenUrl,
        method: "GET",
        query: {
          client_id: appId,
          client_secret: appSecret,
          redirect_uri: input.redirectUri,
          code: input.code,
          ...input.codeVerifier ? { code_verifier: input.codeVerifier } : {}
        },
        fetch: options.fetch,
        now: options.now
      });
      return exchangeForLongLived(shortLived.tokens.accessToken);
    },
    async refreshTokens(current) {
      if (!current.accessToken) {
        throw new ConnectorError("connector.refresh_failed", "Facebook access token is missing", {
          providerId: "facebook"
        });
      }
      try {
        return await exchangeForLongLived(current.accessToken);
      } catch (err) {
        if (err instanceof ConnectorError && err.code === "connector.network") throw err;
        throw new ConnectorError("connector.refresh_failed", "Facebook token refresh failed", {
          providerId: "facebook",
          cause: err
        });
      }
    },
    async revoke(connection) {
      await graphRequest(connection.tokens.accessToken, "DELETE", "/me/permissions");
    },
    async getProfile(accessToken) {
      const data = await graphRequest(accessToken, "GET", "/me", { fields: "id,name" });
      if (typeof data.id !== "string" || !data.id) {
        throw new ConnectorError("connector.invalid_response", "Facebook profile response is missing id", {
          providerId: "facebook"
        });
      }
      return {
        id: data.id,
        ...typeof data.name === "string" && data.name ? { name: data.name } : {}
      };
    },
    async verifyWebhook(input) {
      return verifyHmacSha256Signature({
        rawBody: input.rawBody,
        secret: input.secret,
        signature: getHeader(input.headers ?? {}, "X-Hub-Signature-256"),
        prefix: "sha256=",
        encoding: "hex"
      });
    },
    async request(input) {
      return graphRequest(
        input.connection.tokens.accessToken,
        input.method ?? "GET",
        input.path,
        input.query,
        input.body
      );
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createFacebookDriver
});
//# sourceMappingURL=facebook.cjs.map