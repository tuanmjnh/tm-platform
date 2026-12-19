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

// src/github.ts
var github_exports = {};
__export(github_exports, {
  createGitHubAppJwt: () => createGitHubAppJwt,
  createGitHubDriver: () => createGitHubDriver
});
module.exports = __toCommonJS(github_exports);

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
var PEM_BLOCK_RE = /-----BEGIN ([A-Z ]+)-----([\s\S]+?)-----END \1-----/;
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
function base64ToBytes(value) {
  const clean = value.replace(/\s+/g, "");
  if (clean.length === 0) return new Uint8Array(0);
  if (clean.length % 4 === 1) throw new Error("Invalid base64 input");
  const out = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = clean[i];
    const c1 = clean[i + 1] ?? "=";
    const c2 = clean[i + 2] ?? "=";
    const c3 = clean[i + 3] ?? "=";
    const v0 = BASE64_ALPHABET.indexOf(c0);
    const v1 = BASE64_ALPHABET.indexOf(c1 === "=" ? "A" : c1);
    const v2 = c2 === "=" ? 0 : BASE64_ALPHABET.indexOf(c2);
    const v3 = c3 === "=" ? 0 : BASE64_ALPHABET.indexOf(c3);
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) throw new Error("Invalid base64 character");
    out.push(v0 << 2 | v1 >> 4);
    if (c2 !== "=") out.push((v1 & 15) << 4 | v2 >> 2);
    if (c3 !== "=") out.push((v2 & 3) << 6 | v3);
  }
  return Uint8Array.from(out);
}
function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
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
function pemBase64ToBytes(pem) {
  const match = PEM_BLOCK_RE.exec(pem.trim());
  if (!match) throw new Error("Invalid PEM private key");
  return { label: match[1], bytes: base64ToBytes(match[2]) };
}
function derLength(length) {
  if (length < 128) return Uint8Array.of(length);
  const parts = [];
  let remaining = length;
  while (remaining > 0) {
    parts.unshift(remaining & 255);
    remaining >>= 8;
  }
  return Uint8Array.of(128 | parts.length, ...parts);
}
function derElement(tag, content) {
  return Uint8Array.of(tag, ...derLength(content.length), ...content);
}
function pkcs1ToPkcs8(pkcs1) {
  const version = Uint8Array.of(2, 1, 0);
  const rsaAlgorithm = Uint8Array.of(
    6,
    9,
    42,
    134,
    72,
    134,
    247,
    13,
    1,
    1,
    1,
    5,
    0
  );
  const algorithm = derElement(48, rsaAlgorithm);
  const privateKey = derElement(4, pkcs1);
  return derElement(48, Uint8Array.of(...version, ...algorithm, ...privateKey));
}
function privateKeyPemToPkcs8(pem) {
  const { label, bytes } = pemBase64ToBytes(pem);
  if (label === "PRIVATE KEY") return bytes;
  if (label === "RSA PRIVATE KEY") return pkcs1ToPkcs8(bytes);
  throw new Error(`Unsupported private key PEM label "${label}"`);
}
async function signRs256(privateKeyPem, signingInput) {
  const pkcs8 = privateKeyPemToPkcs8(privateKeyPem);
  const key = await globalThis.crypto.subtle.importKey(
    "pkcs8",
    pkcs8,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await globalThis.crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    utf8Bytes(signingInput)
  );
  return bytesToBase64Url(new Uint8Array(signature));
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
async function revokeOAuthToken(input) {
  const headers = { accept: "application/json", ...input.headers ?? {} };
  if ((input.clientAuth ?? "none") === "basic") {
    if (!input.clientId || !input.clientSecret) {
      throw new ConnectorError("connector.invalid_request", "OAuth client credentials are required", {
        providerId: input.providerId
      });
    }
    if (!hasHeader(headers, "authorization")) {
      headers.authorization = basicAuthorizationHeader(input.clientId, input.clientSecret);
    }
  }
  const client = createConnectorHttpClient({
    allowedHosts: input.allowedHosts,
    providerId: input.providerId,
    fetch: input.fetch
  });
  await client.request({
    url: input.url,
    method: input.method ?? "POST",
    headers,
    query: input.query,
    form: input.form,
    body: input.body,
    expect: "empty"
  });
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

// src/github.ts
var GITHUB_ALLOWED_HOSTS = ["github.com", "api.github.com"];
var GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
var GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
var GITHUB_API_BASE = "https://api.github.com";
var GITHUB_API_VERSION = "2022-11-28";
var GITHUB_ACCEPT = "application/vnd.github+json";
var GITHUB_AUTH_KINDS = ["oauth2", "oauth2_pkce", "app_installation"];
function getGitHubCapabilities() {
  return { ...CONNECTOR_CAPABILITIES.github };
}
function requireGitHubOAuthClient(options) {
  if (!options.clientId || !options.clientSecret) {
    throw new ConnectorError("connector.invalid_request", "GitHub OAuth clientId and clientSecret are required", {
      providerId: "github"
    });
  }
  return { clientId: options.clientId, clientSecret: options.clientSecret };
}
function encodeJwtPart(value) {
  return bytesToBase64Url(utf8Bytes(JSON.stringify(value)));
}
async function createGitHubAppJwt(input) {
  const appId = input?.appId === void 0 || input?.appId === null ? "" : String(input.appId).trim();
  if (!appId || !input.privateKeyPem) {
    throw new ConnectorError("connector.invalid_request", "GitHub App id and private key are required", {
      providerId: "github"
    });
  }
  const nowSeconds = input.nowSeconds ?? Math.floor(Date.now() / 1e3);
  const header = encodeJwtPart({ alg: "RS256", typ: "JWT" });
  const payload = encodeJwtPart({ iat: nowSeconds - 60, exp: nowSeconds + 540, iss: appId });
  const signingInput = `${header}.${payload}`;
  let signature;
  try {
    signature = await signRs256(input.privateKeyPem, signingInput);
  } catch (err) {
    throw new ConnectorError("connector.invalid_request", "GitHub App private key is invalid", {
      providerId: "github",
      cause: err
    });
  }
  return `${signingInput}.${signature}`;
}
function createGitHubDriver(options = {}) {
  const client = createConnectorHttpClient({
    allowedHosts: GITHUB_ALLOWED_HOSTS,
    providerId: "github",
    fetch: options.fetch,
    now: options.now
  });
  const apiHeaders = (accessToken) => ({
    authorization: `Bearer ${accessToken}`,
    accept: GITHUB_ACCEPT,
    "x-github-api-version": GITHUB_API_VERSION
  });
  async function createAppJwt(input = {}) {
    return createGitHubAppJwt({
      appId: options.appId ?? "",
      privateKeyPem: options.privateKeyPem ?? "",
      nowSeconds: input.nowSeconds
    });
  }
  return {
    id: "github",
    authKinds: GITHUB_AUTH_KINDS,
    allowedHosts: GITHUB_ALLOWED_HOSTS,
    getCapabilities: getGitHubCapabilities,
    async buildAuthorizeUrl(input) {
      const { clientId } = requireGitHubOAuthClient(options);
      const codeChallenge = await resolveOAuthCodeChallenge(input, { providerId: "github" });
      return buildOAuthAuthorizeUrl({
        providerId: "github",
        authorizeUrl: GITHUB_AUTHORIZE_URL,
        allowedHosts: GITHUB_ALLOWED_HOSTS,
        clientId,
        redirectUri: input.redirectUri,
        state: input.state,
        scopes: input.scopes,
        codeChallenge
      });
    },
    async exchangeCode(input) {
      const { clientId, clientSecret } = requireGitHubOAuthClient(options);
      const result = await requestOAuthToken({
        providerId: "github",
        allowedHosts: GITHUB_ALLOWED_HOSTS,
        url: GITHUB_TOKEN_URL,
        method: "POST",
        form: {
          client_id: clientId,
          client_secret: clientSecret,
          code: input.code,
          redirect_uri: input.redirectUri,
          ...input.codeVerifier ? { code_verifier: input.codeVerifier } : {}
        },
        headers: { accept: "application/json" },
        fetch: options.fetch,
        now: options.now
      });
      return result.tokens;
    },
    async refreshTokens(current) {
      const { clientId, clientSecret } = requireGitHubOAuthClient(options);
      if (!current.refreshToken) {
        throw new ConnectorError("connector.refresh_failed", "GitHub refresh token is missing", {
          providerId: "github"
        });
      }
      try {
        const result = await requestOAuthToken({
          providerId: "github",
          allowedHosts: GITHUB_ALLOWED_HOSTS,
          url: GITHUB_TOKEN_URL,
          method: "POST",
          form: {
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: "refresh_token",
            refresh_token: current.refreshToken
          },
          headers: { accept: "application/json" },
          fetch: options.fetch,
          now: options.now
        });
        if (!result.tokens.refreshToken) result.tokens.refreshToken = current.refreshToken;
        return result.tokens;
      } catch (err) {
        if (err instanceof ConnectorError && err.code === "connector.network") throw err;
        throw new ConnectorError("connector.refresh_failed", "GitHub token refresh failed", {
          providerId: "github",
          cause: err
        });
      }
    },
    async revoke(connection) {
      const { clientId, clientSecret } = requireGitHubOAuthClient(options);
      await revokeOAuthToken({
        providerId: "github",
        allowedHosts: GITHUB_ALLOWED_HOSTS,
        url: `${GITHUB_API_BASE}/applications/${encodeURIComponent(clientId)}/token`,
        method: "DELETE",
        clientAuth: "basic",
        clientId,
        clientSecret,
        headers: { accept: GITHUB_ACCEPT, "x-github-api-version": GITHUB_API_VERSION },
        body: { access_token: connection.tokens.accessToken },
        fetch: options.fetch
      });
    },
    async getProfile(accessToken) {
      const response = await client.request({
        url: joinConnectorPath(GITHUB_API_BASE, "/user", "github"),
        headers: apiHeaders(accessToken)
      });
      const data = response.data;
      if (!data || typeof data.id !== "number" && typeof data.id !== "string") {
        throw new ConnectorError("connector.invalid_response", "GitHub profile response is missing id", {
          providerId: "github"
        });
      }
      const login = typeof data.login === "string" ? data.login : void 0;
      const name = typeof data.name === "string" && data.name ? data.name : login;
      return {
        id: String(data.id),
        ...name ? { name } : {},
        ...login ? { username: login } : {}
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
      const response = await client.request({
        url: joinConnectorPath(GITHUB_API_BASE, input.path, "github"),
        method: input.method ?? "GET",
        headers: apiHeaders(input.connection.tokens.accessToken),
        query: input.query,
        body: input.body
      });
      return response.data;
    },
    createAppJwt,
    async createInstallationToken(installationId) {
      if (typeof installationId !== "string" || !/^\d+$/.test(installationId)) {
        throw new ConnectorError("connector.invalid_request", "GitHub installation id must be numeric", {
          providerId: "github"
        });
      }
      const jwt = await createAppJwt();
      const response = await client.request({
        url: joinConnectorPath(GITHUB_API_BASE, `/app/installations/${installationId}/access_tokens`, "github"),
        method: "POST",
        headers: {
          authorization: `Bearer ${jwt}`,
          accept: GITHUB_ACCEPT,
          "x-github-api-version": GITHUB_API_VERSION
        }
      });
      const data = response.data;
      if (!data || typeof data.token !== "string" || !data.token) {
        throw new ConnectorError("connector.invalid_response", "GitHub installation token response is missing token", {
          providerId: "github"
        });
      }
      return {
        accessToken: data.token,
        tokenType: "bearer",
        ...typeof data.expires_at === "string" ? { expiresAt: data.expires_at } : {}
      };
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createGitHubAppJwt,
  createGitHubDriver
});
//# sourceMappingURL=github.cjs.map