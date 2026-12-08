"use strict";Object.defineProperty(exports, "__esModule", {value: true});// src/common.ts
var _zod = require('zod');
var DATA_CONTRACT_SCHEMA_VERSION = "1.0.0";
var RESERVED_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var SafeLocaleKeySchema = _zod.z.string().trim().min(1).refine((v) => !RESERVED_KEYS.has(v), "Reserved prototype key");
var PersistedLocalizedRecordSchema = _zod.z.union([_zod.z.instanceof(Map), _zod.z.record(_zod.z.string(), _zod.z.unknown())]).transform((val) => {
  const out = {};
  const entries = val instanceof Map ? val.entries() : Object.entries(val);
  for (const [k, raw] of entries) {
    if (typeof k !== "string") continue;
    const key = k.trim();
    if (!key || RESERVED_KEYS.has(key)) continue;
    if (typeof raw === "string") {
      out[key] = raw;
    } else if (typeof raw === "number" || typeof raw === "boolean") {
      out[key] = String(raw);
    }
  }
  return out;
});
var PersistedObjectIdSchema = _zod.z.union([
  _zod.z.string().trim().min(1),
  _zod.z.object({ toString: _zod.z.unknown() }).refine(
    (v) => typeof v.toString === "function",
    "Invalid ObjectId-like value"
  ).transform((v) => String(v.toString()))
]);
var PersistedTimestampSchema = _zod.z.union([
  _zod.z.string().min(1),
  _zod.z.date().transform((d) => d.toISOString()),
  _zod.z.number().finite().transform((ms) => new Date(ms).toISOString())
]);
var SlugIndexEntryDocSchema = _zod.z.object({
  locale: _zod.z.string().trim().min(1),
  value: _zod.z.string().trim()
});
var PersistedSoftDeleteFieldsSchema = _zod.z.object({
  isDeleted: _zod.z.boolean().optional(),
  deletedAt: PersistedTimestampSchema.nullable().optional(),
  deletedBy: _zod.z.string().optional()
});
var DataSensitivitySchema = _zod.z.enum([
  "public-safe",
  "internal-mixed",
  "sensitive-restricted"
]);
var SoftDeleteConventionSchema = _zod.z.enum([
  "isDeleted_flag",
  "isDeleted_and_deletedAt",
  "none"
]);











exports.DATA_CONTRACT_SCHEMA_VERSION = DATA_CONTRACT_SCHEMA_VERSION; exports.SafeLocaleKeySchema = SafeLocaleKeySchema; exports.PersistedLocalizedRecordSchema = PersistedLocalizedRecordSchema; exports.PersistedObjectIdSchema = PersistedObjectIdSchema; exports.PersistedTimestampSchema = PersistedTimestampSchema; exports.SlugIndexEntryDocSchema = SlugIndexEntryDocSchema; exports.PersistedSoftDeleteFieldsSchema = PersistedSoftDeleteFieldsSchema; exports.DataSensitivitySchema = DataSensitivitySchema; exports.SoftDeleteConventionSchema = SoftDeleteConventionSchema;
//# sourceMappingURL=chunk-KSIA2WHX.cjs.map