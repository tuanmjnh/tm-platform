// src/common.ts
import { z } from "zod";
var DATA_CONTRACT_SCHEMA_VERSION = "1.2.0";
var RESERVED_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var SafeLocaleKeySchema = z.string().trim().min(1).refine((v) => !RESERVED_KEYS.has(v), "Reserved prototype key");
var PersistedLocalizedRecordSchema = z.union([z.instanceof(Map), z.record(z.string(), z.unknown())]).transform((val) => {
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
var PersistedObjectIdSchema = z.union([
  z.string().trim().min(1),
  z.object({ toString: z.unknown() }).refine(
    (v) => typeof v.toString === "function",
    "Invalid ObjectId-like value"
  ).transform((v) => String(v.toString()))
]);
var PersistedTimestampSchema = z.union([
  z.string().min(1),
  z.date().transform((d) => d.toISOString()),
  z.number().finite().transform((ms) => new Date(ms).toISOString())
]);
var SlugIndexEntryDocSchema = z.object({
  locale: z.string().trim().min(1),
  value: z.string().trim()
});
var PersistedSoftDeleteFieldsSchema = z.object({
  isDeleted: z.boolean().optional(),
  deletedAt: PersistedTimestampSchema.nullable().optional(),
  deletedBy: z.string().optional()
});
var DataSensitivitySchema = z.enum([
  "public-safe",
  "internal-mixed",
  "sensitive-restricted"
]);
var SoftDeleteConventionSchema = z.enum([
  "isDeleted_flag",
  "isDeleted_and_deletedAt",
  "none"
]);

export {
  DATA_CONTRACT_SCHEMA_VERSION,
  SafeLocaleKeySchema,
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedTimestampSchema,
  SlugIndexEntryDocSchema,
  PersistedSoftDeleteFieldsSchema,
  DataSensitivitySchema,
  SoftDeleteConventionSchema
};
//# sourceMappingURL=chunk-HHOUC2V5.js.map