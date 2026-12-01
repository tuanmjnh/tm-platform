// src/server.ts
import { verifyBearerToken } from "@tuanmjnh/tm-auth";
import {
  requirePermission,
  resolveAccessContext
} from "@tuanmjnh/tm-core";
function readHeader(headers, name) {
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) {
      return Array.isArray(v) ? v[0] : v;
    }
  }
  return void 0;
}
function createServerAuthGuard(options) {
  async function authenticate(req) {
    const authHeader = readHeader(req.headers, "authorization");
    const user = await verifyBearerToken(authHeader, options.verifyToken);
    const extraPerms = options.resolvePermissions ? await options.resolvePermissions(user) : void 0;
    const access = resolveAccessContext(
      {
        userId: user.id,
        issuer: user.issuer,
        role: typeof user.claims?.role === "string" ? user.claims.role : void 0,
        roles: Array.isArray(user.claims?.roles) ? user.claims.roles : void 0,
        permissions: Array.isArray(user.claims?.permissions) ? user.claims.permissions : void 0
      },
      {
        appId: options.appId,
        tenantId: options.tenantId,
        permissions: extraPerms
      }
    );
    if (!access) {
      throw new Error("Failed to resolve access context for verified user");
    }
    return { user, access };
  }
  async function require2(req, permission, resource, authzOptions) {
    const ctx = await authenticate(req);
    requirePermission(ctx.access, permission, resource, authzOptions);
    return ctx;
  }
  return { authenticate, require: require2 };
}
export {
  createServerAuthGuard
};
//# sourceMappingURL=server.js.map