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

// src/hub.ts
var hub_exports = {};
__export(hub_exports, {
  createHubAuthProvider: () => createHubAuthProvider
});
module.exports = __toCommonJS(hub_exports);

// src/errors.ts
var AuthError = class extends Error {
  code;
  providerId;
  retryable;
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

// src/hub.ts
function mapHubUser(user, id) {
  return {
    id: user.id,
    provider: id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatar_url
  };
}
function createHubAuthProvider(hubClient, options = {}) {
  const id = options.id ?? "tm-hub";
  const capabilities = {
    password: true,
    oauth: false,
    magicLink: false,
    mfa: true,
    passkey: true,
    refresh: typeof options.getRefreshToken === "function",
    revokeSessions: false
  };
  return {
    id,
    getCapabilities: () => capabilities,
    async getSession() {
      try {
        const user = await hubClient.auth.me();
        if (!user) return unauthenticatedSession(capabilities.refresh);
        return {
          user: mapHubUser(user, id),
          state: "authenticated",
          canRefresh: capabilities.refresh
        };
      } catch (err) {
        throw new AuthError("auth.provider_unavailable", "Failed to fetch Hub session", {
          providerId: id,
          retryable: true,
          cause: err
        });
      }
    },
    async signInWithPassword(credentials) {
      const res = await hubClient.auth.login(credentials);
      if (res.requiresTotp) {
        return {
          session: unauthenticatedSession(false),
          mfaRequired: true,
          pendingChallengeToken: res.pendingTotpToken
        };
      }
      if (!res.user) {
        throw new AuthError("auth.invalid_credentials", "Hub login did not return a user", { providerId: id });
      }
      return {
        session: {
          user: mapHubUser(res.user, id),
          state: "authenticated",
          canRefresh: capabilities.refresh
        }
      };
    },
    async refreshSession() {
      const token = await options.getRefreshToken?.();
      if (!token) {
        throw new AuthError("auth.refresh_failed", "Missing refresh token", { providerId: id });
      }
      await hubClient.auth.refresh(token);
      return this.getSession();
    },
    async signOut() {
      await hubClient.auth.logout?.();
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createHubAuthProvider
});
//# sourceMappingURL=hub.cjs.map