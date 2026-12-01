"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }// src/index.ts
var _tmcore = require('@tuanmjnh/tm-core');
var PUBLIC_SECRET_KEY_PATTERN = /secret|token|password|api[-_]?key|service[-_]?role|private[-_]?key|client[-_]?secret/i;
function validateTmRuntimeConfig(runtimeConfig) {
  const pub = runtimeConfig.public;
  if (!pub || typeof pub !== "object") return;
  const walk = (obj, path) => {
    for (const [key, value] of Object.entries(obj)) {
      const nextPath = path ? `${path}.${key}` : key;
      if (value !== void 0 && value !== null && value !== "") {
        if (PUBLIC_SECRET_KEY_PATTERN.test(key)) {
          throw new (0, _tmcore.ProviderError)(
            "provider.policy_violation",
            `Secret-like key "runtimeConfig.public.${nextPath}" must not be exposed to browser bundles`
          );
        }
        if (typeof value === "object" && !Array.isArray(value)) {
          walk(value, nextPath);
        }
      }
    }
  };
  walk(pub, "");
}
function createTmRouteGuard(options) {
  const loginPath = _nullishCoalesce(options.loginPath, () => ( "/login"));
  const forbiddenPath = _nullishCoalesce(options.forbiddenPath, () => ( "/403"));
  return (route) => {
    if (route.public) return { action: "allow" };
    const session = options.getSession();
    if (session.state === "loading" || session.state === "refreshing") {
      return { action: "wait" };
    }
    if (session.state !== "authenticated" || !session.user) {
      if (route.path === loginPath) return { action: "allow" };
      return { action: "redirect", to: loginPath };
    }
    if (route.requiredPermission && options.hasPermission && !options.hasPermission(route.requiredPermission)) {
      return { action: "redirect", to: forbiddenPath };
    }
    return { action: "allow" };
  };
}



exports.createTmRouteGuard = createTmRouteGuard; exports.validateTmRuntimeConfig = validateTmRuntimeConfig;
//# sourceMappingURL=index.cjs.map