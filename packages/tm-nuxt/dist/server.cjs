"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/server.ts
var _tmauth = require('@tuanmjnh/tm-auth');



var _tmcore = require('@tuanmjnh/tm-core');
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
    const user = await _tmauth.verifyBearerToken.call(void 0, authHeader, options.verifyToken);
    const extraPerms = options.resolvePermissions ? await options.resolvePermissions(user) : void 0;
    const access = _tmcore.resolveAccessContext.call(void 0, 
      {
        userId: user.id,
        issuer: user.issuer,
        role: typeof _optionalChain([user, 'access', _ => _.claims, 'optionalAccess', _2 => _2.role]) === "string" ? user.claims.role : void 0,
        roles: Array.isArray(_optionalChain([user, 'access', _3 => _3.claims, 'optionalAccess', _4 => _4.roles])) ? user.claims.roles : void 0,
        permissions: Array.isArray(_optionalChain([user, 'access', _5 => _5.claims, 'optionalAccess', _6 => _6.permissions])) ? user.claims.permissions : void 0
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
    _tmcore.requirePermission.call(void 0, ctx.access, permission, resource, authzOptions);
    return ctx;
  }
  return { authenticate, require: require2 };
}


exports.createServerAuthGuard = createServerAuthGuard;
//# sourceMappingURL=server.cjs.map