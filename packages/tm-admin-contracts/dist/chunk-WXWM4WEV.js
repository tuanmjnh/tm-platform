// src/common.ts
import { z } from "zod";
var PUBLIC_API_CONTRACT_VERSION = "v1";
var RESERVED_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var LocaleCodeSchema = z.string().trim().toLowerCase().regex(/^[a-z]{2,8}(?:-[a-z0-9]{2,8})?$/, "Invalid locale code").refine((v) => !RESERVED_KEYS.has(v), "Reserved key");
var LocalizedTextSchema = z.record(LocaleCodeSchema, z.string().max(4e3));
var PublicTimestampSchema = z.union([
  z.string().min(1),
  z.date().transform((d) => d.toISOString())
]);
var PublicPaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});
var PublicApiErrorSchema = z.object({
  error: z.string(),
  details: z.record(z.string(), z.array(z.string())).optional(),
  enabled: z.boolean().optional(),
  connected: z.boolean().optional(),
  found: z.boolean().optional()
});
var PublicAdminClientError = class extends Error {
  status;
  code;
  details;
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

export {
  PUBLIC_API_CONTRACT_VERSION,
  LocaleCodeSchema,
  LocalizedTextSchema,
  PublicTimestampSchema,
  PublicPaginationQuerySchema,
  PublicApiErrorSchema,
  PublicAdminClientError,
  FORBIDDEN_PUBLIC_FIELDS,
  findForbiddenPublicFields,
  assertNoPrivatePublicFields
};
//# sourceMappingURL=chunk-WXWM4WEV.js.map