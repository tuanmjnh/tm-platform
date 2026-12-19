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
function unsupported(id, method) {
  throw new AuthError("auth.unsupported", `Hub client does not support ${method}`, { providerId: id });
}
function createHubAuthProvider(hubClient, options = {}) {
  const id = options.id ?? "tm-hub";
  const auth = hubClient.auth;
  const capabilities = {
    password: true,
    oauth: false,
    magicLink: false,
    mfa: typeof auth.verifyTotp === "function",
    passkey: typeof auth.startPasskeyLogin === "function" || typeof auth.startPasskeyRegistration === "function",
    refresh: typeof options.getRefreshToken === "function",
    revokeSessions: false
  };
  function mapSignIn(res) {
    if (res.requiresTotp) {
      return {
        session: unauthenticatedSession(false),
        mfaRequired: true,
        mfaMode: res.mfaMode ?? "verify",
        pendingChallengeToken: res.pendingTotpToken ?? res.pendingChallengeToken
      };
    }
    if (!res.user) {
      throw new AuthError("auth.invalid_credentials", "Hub auth did not return a user", { providerId: id });
    }
    return {
      session: {
        user: mapHubUser(res.user, id),
        state: "authenticated",
        canRefresh: capabilities.refresh
      }
    };
  }
  return {
    id,
    getCapabilities: () => capabilities,
    async getSession() {
      try {
        const user = await auth.me();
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
      return mapSignIn(await auth.login(credentials));
    },
    async verifyMfa(credentials) {
      if (typeof auth.verifyTotp !== "function") return unsupported(id, "verifyTotp");
      return mapSignIn(await auth.verifyTotp(credentials));
    },
    async getMfaStatus() {
      if (typeof auth.getMfaStatus !== "function") return unsupported(id, "getMfaStatus");
      return auth.getMfaStatus();
    },
    async setupMfa(optionsArg) {
      if (typeof auth.setupMfa !== "function") return unsupported(id, "setupMfa");
      return auth.setupMfa(optionsArg);
    },
    async confirmMfa(input) {
      if (typeof auth.confirmMfa !== "function") return unsupported(id, "confirmMfa");
      return auth.confirmMfa(input);
    },
    async disableMfa(input) {
      if (typeof auth.disableMfa !== "function") return unsupported(id, "disableMfa");
      await auth.disableMfa(input);
    },
    async startPasskeyLogin(input) {
      if (typeof auth.startPasskeyLogin !== "function") return unsupported(id, "startPasskeyLogin");
      return auth.startPasskeyLogin(input);
    },
    async finishPasskeyLogin(input) {
      if (typeof auth.finishPasskeyLogin !== "function") return unsupported(id, "finishPasskeyLogin");
      return mapSignIn(await auth.finishPasskeyLogin(input));
    },
    async startPasskeyRegistration() {
      if (typeof auth.startPasskeyRegistration !== "function") return unsupported(id, "startPasskeyRegistration");
      return auth.startPasskeyRegistration();
    },
    async finishPasskeyRegistration(input) {
      if (typeof auth.finishPasskeyRegistration !== "function") return unsupported(id, "finishPasskeyRegistration");
      return auth.finishPasskeyRegistration(input);
    },
    async listPasskeys() {
      if (typeof auth.listPasskeys !== "function") return unsupported(id, "listPasskeys");
      return auth.listPasskeys();
    },
    async deletePasskey(credentialId) {
      if (typeof auth.deletePasskey !== "function") return unsupported(id, "deletePasskey");
      await auth.deletePasskey(credentialId);
    },
    async refreshSession() {
      const token = await options.getRefreshToken?.();
      if (!token) {
        throw new AuthError("auth.refresh_failed", "Missing refresh token", { providerId: id });
      }
      await auth.refresh(token);
      return this.getSession();
    },
    async signOut() {
      await auth.logout?.();
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createHubAuthProvider
});
//# sourceMappingURL=hub.cjs.map