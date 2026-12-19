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
  AuthError: () => AuthError,
  createAuthSessionManager: () => createAuthSessionManager,
  createCustomTokenAuthProvider: () => createCustomTokenAuthProvider,
  createHmacJwtVerifier: () => createHmacJwtVerifier,
  createSupabaseAuthProvider: () => createSupabaseAuthProvider,
  unauthenticatedSession: () => unauthenticatedSession,
  verifyBearerToken: () => verifyBearerToken,
  verifySupabaseServerUser: () => verifySupabaseServerUser
});
module.exports = __toCommonJS(src_exports);

// src/errors.ts
var AUTH_ERROR_BRAND = /* @__PURE__ */ Symbol.for("@tuanmjnh/tm-auth/AuthError");
var AuthError = class extends Error {
  code;
  providerId;
  retryable;
  [AUTH_ERROR_BRAND] = true;
  static [Symbol.hasInstance](value) {
    return typeof value === "object" && value !== null && value[AUTH_ERROR_BRAND] === true;
  }
  constructor(code, message, options = {}) {
    super(message, options.cause !== void 0 ? { cause: options.cause } : void 0);
    this.name = "AuthError";
    this.code = code;
    this.providerId = options.providerId;
    this.retryable = options.retryable === true;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      providerId: this.providerId,
      retryable: this.retryable
    };
  }
};

// src/session.ts
function unauthenticatedSession(canRefresh = false) {
  return {
    user: null,
    state: "unauthenticated",
    canRefresh
  };
}
function createAuthSessionManager(provider) {
  let current = {
    user: null,
    state: "loading",
    canRefresh: provider.getCapabilities().refresh
  };
  const listeners = /* @__PURE__ */ new Set();
  let inflightRefresh = null;
  let providerUnsubscribe = null;
  function emit(next) {
    current = next;
    for (const listener of listeners) {
      listener(current);
    }
    return current;
  }
  if (provider.subscribe) {
    providerUnsubscribe = provider.subscribe((session) => {
      emit(session);
    });
  }
  async function loadSession(options) {
    emit({ ...current, state: "loading" });
    try {
      const next = await provider.getSession(options);
      return emit(next);
    } catch (err) {
      emit({
        user: null,
        state: "error",
        canRefresh: provider.getCapabilities().refresh
      });
      throw err;
    }
  }
  async function refresh() {
    if (!provider.refreshSession) {
      throw new AuthError("auth.unsupported", `Provider "${provider.id}" does not support session refresh`, {
        providerId: provider.id
      });
    }
    if (inflightRefresh) return inflightRefresh;
    emit({ ...current, state: "refreshing" });
    inflightRefresh = (async () => {
      try {
        const next = await provider.refreshSession();
        return emit(next);
      } catch (err) {
        emit(unauthenticatedSession(false));
        if (err instanceof AuthError) throw err;
        throw new AuthError("auth.refresh_failed", "Failed to refresh session", {
          providerId: provider.id,
          retryable: true,
          cause: err
        });
      } finally {
        inflightRefresh = null;
      }
    })();
    return inflightRefresh;
  }
  async function signOut() {
    await provider.signOut();
    emit(unauthenticatedSession(false));
  }
  function subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }
  async function dispose() {
    listeners.clear();
    providerUnsubscribe?.();
    providerUnsubscribe = null;
    await provider.dispose?.();
  }
  return {
    getState: () => current,
    loadSession,
    refresh,
    signOut,
    subscribe,
    dispose
  };
}

// src/adapters/customJwt.ts
function base64UrlToUint8Array(input) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - normalized.length % 4) % 4;
  const padded = normalized + "=".repeat(padLen);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}
function decodeJsonSegment(segment, label) {
  try {
    const bytes = base64UrlToUint8Array(segment);
    const text = new TextDecoder().decode(bytes);
    return JSON.parse(text);
  } catch (err) {
    throw new AuthError("auth.invalid_token", `Malformed JWT ${label}`, { cause: err });
  }
}
function createHmacJwtVerifier(options) {
  const allowedAlgs = options.algorithms ?? ["HS256"];
  const providerId = options.providerId ?? "custom-jwt";
  const clockTolerance = options.clockToleranceSeconds ?? 0;
  const audiences = Array.isArray(options.audience) ? options.audience : [options.audience];
  const rawKey = typeof options.secret === "string" ? new TextEncoder().encode(options.secret) : options.secret;
  let cachedKey = null;
  function getKey() {
    if (!cachedKey) {
      cachedKey = globalThis.crypto.subtle.importKey(
        "raw",
        rawKey,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["verify"]
      );
    }
    return cachedKey;
  }
  return async (token) => {
    const parts = String(token || "").trim().split(".");
    if (parts.length !== 3) {
      throw new AuthError("auth.invalid_token", "JWT must have 3 segments", { providerId });
    }
    const [headerB64, payloadB64, sigB64] = parts;
    const header = decodeJsonSegment(headerB64, "header");
    if (!header.alg || header.alg === "none" || !allowedAlgs.includes(header.alg)) {
      throw new AuthError("auth.invalid_token", `Unsupported JWT algorithm "${header.alg || "none"}"`, {
        providerId
      });
    }
    const payload = decodeJsonSegment(payloadB64, "payload");
    const key = await getKey();
    const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlToUint8Array(sigB64);
    const validSig = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      signature,
      signingInput
    );
    if (!validSig) {
      throw new AuthError("auth.invalid_token", "Invalid JWT signature", { providerId });
    }
    if (payload.iss !== options.issuer) {
      throw new AuthError("auth.invalid_token", "Invalid JWT issuer", { providerId });
    }
    const tokenAud = payload.aud;
    const audMatches = Array.isArray(tokenAud) ? tokenAud.some((a) => audiences.includes(String(a))) : typeof tokenAud === "string" && audiences.includes(tokenAud);
    if (!audMatches) {
      throw new AuthError("auth.invalid_token", "Invalid JWT audience", { providerId });
    }
    const now = options.nowSeconds ? options.nowSeconds() : Math.floor(Date.now() / 1e3);
    if (typeof payload.exp !== "number" || now >= payload.exp + clockTolerance) {
      throw new AuthError("auth.expired", "JWT has expired", { providerId });
    }
    if (typeof payload.nbf === "number" && now + clockTolerance < payload.nbf) {
      throw new AuthError("auth.invalid_token", "JWT is not yet valid", { providerId });
    }
    const sub = typeof payload.sub === "string" && payload.sub.trim() ? payload.sub.trim() : "";
    if (!sub) {
      throw new AuthError("auth.invalid_token", "JWT missing subject claim", { providerId });
    }
    return {
      id: sub,
      provider: providerId,
      issuer: options.issuer,
      email: typeof payload.email === "string" ? payload.email : void 0,
      name: typeof payload.name === "string" ? payload.name : void 0,
      claims: payload
    };
  };
}
async function verifyBearerToken(authorizationHeader, verifier) {
  const raw = String(authorizationHeader || "").trim();
  const match = raw.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) {
    throw new AuthError("auth.unauthenticated", "Missing Bearer token");
  }
  return verifier(match[1].trim());
}
function bindOptional(id, method, handler) {
  return async (...args) => {
    if (!handler) {
      throw new AuthError("auth.unsupported", `${method} is not configured`, { providerId: id });
    }
    return handler(...args);
  };
}
function createCustomTokenAuthProvider(options) {
  const id = options.id ?? "custom-token";
  const capabilities = {
    password: Boolean(options.signInHandler),
    oauth: false,
    magicLink: false,
    mfa: Boolean(
      options.verifyMfaHandler || options.getMfaStatusHandler || options.setupMfaHandler || options.confirmMfaHandler || options.disableMfaHandler
    ),
    passkey: Boolean(
      options.startPasskeyLoginHandler || options.finishPasskeyLoginHandler || options.startPasskeyRegistrationHandler || options.finishPasskeyRegistrationHandler || options.listPasskeysHandler || options.deletePasskeyHandler
    ),
    refresh: Boolean(options.refreshHandler),
    revokeSessions: false
  };
  return {
    id,
    getCapabilities: () => capabilities,
    async getSession() {
      const token = await options.getToken();
      if (!token) return unauthenticatedSession(capabilities.refresh);
      const user = await options.verifyToken(token);
      const exp = typeof user.claims?.exp === "number" ? new Date(user.claims.exp * 1e3).toISOString() : void 0;
      const iat = typeof user.claims?.iat === "number" ? new Date(user.claims.iat * 1e3).toISOString() : void 0;
      return {
        user,
        state: "authenticated",
        expiresAt: exp,
        issuedAt: iat,
        canRefresh: capabilities.refresh
      };
    },
    async signInWithPassword(credentials) {
      if (!options.signInHandler) {
        throw new AuthError("auth.unsupported", "Password sign-in is not configured", { providerId: id });
      }
      const res = await options.signInHandler(credentials);
      const user = await options.verifyToken(res.token);
      return {
        session: {
          user,
          state: "authenticated",
          expiresAt: res.expiresAt,
          canRefresh: capabilities.refresh
        }
      };
    },
    async refreshSession() {
      if (!options.refreshHandler) {
        throw new AuthError("auth.unsupported", "Refresh is not configured", { providerId: id });
      }
      const res = await options.refreshHandler();
      const user = await options.verifyToken(res.token);
      return {
        user,
        state: "authenticated",
        expiresAt: res.expiresAt,
        canRefresh: capabilities.refresh
      };
    },
    verifyMfa: bindOptional(id, "verifyMfa", options.verifyMfaHandler),
    getMfaStatus: bindOptional(id, "getMfaStatus", options.getMfaStatusHandler),
    setupMfa: bindOptional(id, "setupMfa", options.setupMfaHandler),
    confirmMfa: bindOptional(id, "confirmMfa", options.confirmMfaHandler),
    disableMfa: bindOptional(id, "disableMfa", options.disableMfaHandler),
    startPasskeyLogin: bindOptional(id, "startPasskeyLogin", options.startPasskeyLoginHandler),
    finishPasskeyLogin: bindOptional(id, "finishPasskeyLogin", options.finishPasskeyLoginHandler),
    startPasskeyRegistration: bindOptional(id, "startPasskeyRegistration", options.startPasskeyRegistrationHandler),
    finishPasskeyRegistration: bindOptional(id, "finishPasskeyRegistration", options.finishPasskeyRegistrationHandler),
    listPasskeys: bindOptional(id, "listPasskeys", options.listPasskeysHandler),
    deletePasskey: bindOptional(id, "deletePasskey", options.deletePasskeyHandler),
    async signOut() {
      await options.clearToken?.();
    }
  };
}

// src/adapters/supabase.ts
function mapSupabaseUser(user, providerId) {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    provider: providerId,
    email: user.email,
    name: typeof meta.full_name === "string" ? meta.full_name : typeof meta.name === "string" ? meta.name : void 0,
    avatarUrl: typeof meta.avatar_url === "string" ? meta.avatar_url : void 0,
    emailVerified: Boolean(user.email_confirmed_at),
    claims: {
      ...user.app_metadata ?? {},
      user_metadata: meta
    }
  };
}
function mapSupabaseSession(session, providerId, canRefresh) {
  if (!session?.user) return unauthenticatedSession(canRefresh);
  return {
    user: mapSupabaseUser(session.user, providerId),
    state: "authenticated",
    expiresAt: typeof session.expires_at === "number" ? new Date(session.expires_at * 1e3).toISOString() : void 0,
    canRefresh
  };
}
function createSupabaseAuthProvider(client, options = {}) {
  const id = options.id ?? "supabase";
  const capabilities = {
    password: typeof client.auth.signInWithPassword === "function",
    oauth: true,
    magicLink: true,
    mfa: true,
    passkey: false,
    refresh: typeof client.auth.refreshSession === "function",
    revokeSessions: false
  };
  let activeUnsubscribe = null;
  return {
    id,
    getCapabilities: () => capabilities,
    async getSession() {
      const { data, error } = await client.auth.getSession();
      if (error) {
        throw new AuthError("auth.provider_unavailable", error.message, { providerId: id, retryable: true });
      }
      return mapSupabaseSession(data.session, id, capabilities.refresh);
    },
    async signInWithPassword(credentials) {
      if (!client.auth.signInWithPassword) {
        throw new AuthError("auth.unsupported", "signInWithPassword not supported", { providerId: id });
      }
      const { data, error } = await client.auth.signInWithPassword(credentials);
      if (error) {
        throw new AuthError("auth.invalid_credentials", error.message, { providerId: id });
      }
      return {
        session: mapSupabaseSession(data.session, id, capabilities.refresh)
      };
    },
    async refreshSession() {
      if (!client.auth.refreshSession) {
        throw new AuthError("auth.unsupported", "refreshSession not supported", { providerId: id });
      }
      const { data, error } = await client.auth.refreshSession();
      if (error) {
        throw new AuthError("auth.refresh_failed", error.message, { providerId: id, retryable: true });
      }
      return mapSupabaseSession(data.session, id, capabilities.refresh);
    },
    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) {
        throw new AuthError("auth.provider_unavailable", error.message, { providerId: id, retryable: true });
      }
    },
    subscribe(listener) {
      if (!client.auth.onAuthStateChange) return () => {
      };
      activeUnsubscribe?.();
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        listener(mapSupabaseSession(session, id, capabilities.refresh));
      });
      activeUnsubscribe = () => data.subscription.unsubscribe();
      return () => {
        activeUnsubscribe?.();
        activeUnsubscribe = null;
      };
    },
    dispose() {
      activeUnsubscribe?.();
      activeUnsubscribe = null;
    }
  };
}
async function verifySupabaseServerUser(serverClient, accessToken, providerId = "supabase") {
  if (!serverClient.auth.getUser) {
    throw new AuthError("auth.unsupported", "Supabase client does not expose auth.getUser()", { providerId });
  }
  const token = String(accessToken || "").trim();
  if (!token) {
    throw new AuthError("auth.unauthenticated", "Missing access token", { providerId });
  }
  const { data, error } = await serverClient.auth.getUser(token);
  if (error || !data.user) {
    throw new AuthError("auth.invalid_token", error?.message || "Invalid Supabase access token", {
      providerId
    });
  }
  return mapSupabaseUser(data.user, providerId);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AuthError,
  createAuthSessionManager,
  createCustomTokenAuthProvider,
  createHmacJwtVerifier,
  createSupabaseAuthProvider,
  unauthenticatedSession,
  verifyBearerToken,
  verifySupabaseServerUser
});
//# sourceMappingURL=index.cjs.map