"use strict";Object.defineProperty(exports, "__esModule", {value: true});// src/common.ts
var _zod = require('zod');
var PUBLIC_API_CONTRACT_VERSION = "v1";
var RESERVED_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var LocaleCodeSchema = _zod.z.string().trim().toLowerCase().regex(/^[a-z]{2,8}(?:-[a-z0-9]{2,8})?$/, "Invalid locale code").refine((v) => !RESERVED_KEYS.has(v), "Reserved key");
var LocalizedTextSchema = _zod.z.record(LocaleCodeSchema, _zod.z.string().max(4e3));
var PublicTimestampSchema = _zod.z.union([
  _zod.z.string().min(1),
  _zod.z.date().transform((d) => d.toISOString())
]);
var PublicPaginationQuerySchema = _zod.z.object({
  page: _zod.z.coerce.number().int().min(1).optional(),
  limit: _zod.z.coerce.number().int().min(1).max(50).optional()
});
var PublicApiErrorSchema = _zod.z.object({
  error: _zod.z.string(),
  details: _zod.z.record(_zod.z.string(), _zod.z.array(_zod.z.string())).optional(),
  enabled: _zod.z.boolean().optional(),
  connected: _zod.z.boolean().optional(),
  found: _zod.z.boolean().optional()
});
var PublicAdminClientError = class extends Error {
  
  
  
  constructor(message, options) {
    super(message, { cause: options.cause });
    this.name = "PublicAdminClientError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
};
var FORBIDDEN_PUBLIC_FIELDS = [
  "costPrice",
  "lastImportPrice",
  "unitCost",
  "lowStockThreshold",
  "passwordHash",
  "privateKey",
  "internalNote",
  "assignee",
  "slugIndex",
  "editorPreference",
  "isDeleted",
  "__v"
];
function findForbiddenPublicFields(payload, forbiddenKeys = FORBIDDEN_PUBLIC_FIELDS, path = "$") {
  const hits = [];
  if (!payload || typeof payload !== "object") return hits;
  if (Array.isArray(payload)) {
    for (let i = 0; i < payload.length; i++) {
      hits.push(...findForbiddenPublicFields(payload[i], forbiddenKeys, `${path}[${i}]`));
    }
    return hits;
  }
  const forbiddenSet = new Set(forbiddenKeys);
  for (const [key, value] of Object.entries(payload)) {
    const nextPath = `${path}.${key}`;
    if (forbiddenSet.has(key)) {
      hits.push(nextPath);
    }
    if (value && typeof value === "object") {
      hits.push(...findForbiddenPublicFields(value, forbiddenKeys, nextPath));
    }
  }
  return hits;
}
function assertNoPrivatePublicFields(payload, forbiddenKeys = FORBIDDEN_PUBLIC_FIELDS) {
  const hits = findForbiddenPublicFields(payload, forbiddenKeys);
  if (hits.length > 0) {
    throw new Error(`Forbidden private fields detected in public payload: ${hits.join(", ")}`);
  }
}












exports.PUBLIC_API_CONTRACT_VERSION = PUBLIC_API_CONTRACT_VERSION; exports.LocaleCodeSchema = LocaleCodeSchema; exports.LocalizedTextSchema = LocalizedTextSchema; exports.PublicTimestampSchema = PublicTimestampSchema; exports.PublicPaginationQuerySchema = PublicPaginationQuerySchema; exports.PublicApiErrorSchema = PublicApiErrorSchema; exports.PublicAdminClientError = PublicAdminClientError; exports.FORBIDDEN_PUBLIC_FIELDS = FORBIDDEN_PUBLIC_FIELDS; exports.findForbiddenPublicFields = findForbiddenPublicFields; exports.assertNoPrivatePublicFields = assertNoPrivatePublicFields;
//# sourceMappingURL=chunk-FMQUNIXV.cjs.map