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
var index_exports = {};
__export(index_exports, {
  AIConnectionMetadataSchema: () => AIConnectionMetadataSchema,
  AIConnectionModeSchema: () => AIConnectionModeSchema,
  AIConnectionOwnerTypeSchema: () => AIConnectionOwnerTypeSchema,
  AIProviderProtocolSchema: () => AIProviderProtocolSchema,
  ApiErrorSchema: () => ApiErrorSchema,
  ApiResponseSchema: () => ApiResponseSchema,
  ConfigTrustLayerSchema: () => ConfigTrustLayerSchema,
  ModelDefinitionSchema: () => ModelDefinitionSchema,
  PaginationParamsSchema: () => PaginationParamsSchema,
  ProviderCapabilityValueSchema: () => ProviderCapabilityValueSchema,
  ProviderCategorySchema: () => ProviderCategorySchema,
  ProviderConfigFieldOptionSchema: () => ProviderConfigFieldOptionSchema,
  ProviderConfigFieldSchemaValidator: () => ProviderConfigFieldSchemaValidator,
  ProviderConfigFieldTypeSchema: () => ProviderConfigFieldTypeSchema,
  ProviderDefinitionSchema: () => ProviderDefinitionSchema,
  ProviderDescriptorSchema: () => ProviderDescriptorSchema,
  ProviderDiagnosticsSchema: () => ProviderDiagnosticsSchema,
  ProviderHealthStatusSchema: () => ProviderHealthStatusSchema,
  ProviderMaturitySchema: () => ProviderMaturitySchema
});
module.exports = __toCommonJS(index_exports);

// src/api.ts
var import_zod = require("zod");
var PaginationParamsSchema = import_zod.z.object({
  page: import_zod.z.number().int().positive().optional(),
  limit: import_zod.z.number().int().positive().max(500).optional(),
  sort: import_zod.z.string().optional(),
  order: import_zod.z.enum(["asc", "desc"]).optional()
});
var ApiErrorSchema = import_zod.z.object({
  code: import_zod.z.string(),
  message: import_zod.z.string(),
  details: import_zod.z.record(import_zod.z.string(), import_zod.z.array(import_zod.z.string())).optional()
});
var ApiResponseSchema = (dataSchema) => import_zod.z.object({
  success: import_zod.z.boolean(),
  data: dataSchema.optional(),
  error: ApiErrorSchema.optional(),
  meta: import_zod.z.object({
    page: import_zod.z.number().int().optional(),
    limit: import_zod.z.number().int().optional(),
    total: import_zod.z.number().int().optional()
  }).optional()
});

// src/ai.ts
var import_zod2 = require("zod");
var AIConnectionModeSchema = import_zod2.z.enum(["hub", "app", "local"]);
var AIProviderProtocolSchema = import_zod2.z.enum(["openai-compatible", "anthropic", "google", "custom"]);
var AIConnectionOwnerTypeSchema = import_zod2.z.enum(["hub", "app", "device"]);
var ProviderDefinitionSchema = import_zod2.z.object({
  providerId: import_zod2.z.string().min(1),
  displayName: import_zod2.z.string().min(1),
  protocol: AIProviderProtocolSchema,
  capabilities: import_zod2.z.array(import_zod2.z.string()),
  isEnabled: import_zod2.z.boolean()
});
var ModelDefinitionSchema = import_zod2.z.object({
  providerId: import_zod2.z.string().min(1),
  modelId: import_zod2.z.string().min(1),
  displayName: import_zod2.z.string().min(1),
  contextLength: import_zod2.z.number().int().positive().optional(),
  capabilities: import_zod2.z.array(import_zod2.z.string()),
  metadataVersion: import_zod2.z.string().optional()
});
var AIConnectionMetadataSchema = import_zod2.z.object({
  id: import_zod2.z.string().min(1),
  ownerType: AIConnectionOwnerTypeSchema,
  ownerId: import_zod2.z.string().min(1),
  providerId: import_zod2.z.string().min(1),
  mode: AIConnectionModeSchema,
  baseUrl: import_zod2.z.string().url().optional(),
  credentialRef: import_zod2.z.string().min(1).optional(),
  isActive: import_zod2.z.boolean()
});

// src/providers.ts
var import_zod3 = require("zod");
var ProviderCategorySchema = import_zod3.z.enum([
  "ai",
  "storage",
  "auth",
  "database",
  "notification"
]);
var ProviderMaturitySchema = import_zod3.z.enum([
  "stable",
  "beta",
  "experimental",
  "deprecated"
]);
var ProviderCapabilityValueSchema = import_zod3.z.union([
  import_zod3.z.boolean(),
  import_zod3.z.literal("conditional")
]);
var ProviderConfigFieldTypeSchema = import_zod3.z.enum([
  "text",
  "secret",
  "number",
  "boolean",
  "select",
  "url",
  "json"
]);
var ProviderConfigFieldOptionSchema = import_zod3.z.object({
  label: import_zod3.z.string().min(1),
  value: import_zod3.z.string()
});
var ProviderConfigFieldSchemaValidator = import_zod3.z.object({
  key: import_zod3.z.string().min(1),
  label: import_zod3.z.string().min(1),
  type: ProviderConfigFieldTypeSchema,
  required: import_zod3.z.boolean().optional(),
  secret: import_zod3.z.boolean().optional(),
  defaultValue: import_zod3.z.unknown().optional(),
  options: import_zod3.z.array(ProviderConfigFieldOptionSchema).optional(),
  description: import_zod3.z.string().optional(),
  envVar: import_zod3.z.string().optional(),
  placeholder: import_zod3.z.string().optional()
});
var ProviderDescriptorSchema = import_zod3.z.object({
  id: import_zod3.z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "Provider ID must be lowercase alphanumeric with . _ -"),
  category: ProviderCategorySchema,
  name: import_zod3.z.string().min(1),
  description: import_zod3.z.string().optional(),
  website: import_zod3.z.string().url().optional(),
  docsUrl: import_zod3.z.string().url().optional(),
  protocol: import_zod3.z.string().min(1),
  adapterVersion: import_zod3.z.string().optional(),
  configSchema: import_zod3.z.array(ProviderConfigFieldSchemaValidator),
  capabilities: import_zod3.z.record(import_zod3.z.string(), ProviderCapabilityValueSchema),
  maturity: ProviderMaturitySchema,
  aliases: import_zod3.z.array(import_zod3.z.string().min(1)).optional(),
  deprecatedBy: import_zod3.z.string().min(1).optional()
});
var ProviderHealthStatusSchema = import_zod3.z.enum([
  "configured",
  "credentials_valid",
  "reachable",
  "healthy",
  "capability_verified",
  "degraded",
  "offline",
  "auth_failed",
  "rate_limited",
  "unconfigured"
]);
var ProviderDiagnosticsSchema = import_zod3.z.object({
  status: ProviderHealthStatusSchema,
  ok: import_zod3.z.boolean(),
  checkedAt: import_zod3.z.string().min(1),
  latencyMs: import_zod3.z.number().nonnegative().optional(),
  errorCode: import_zod3.z.string().optional(),
  message: import_zod3.z.string().optional(),
  details: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.unknown()).optional()
});
var ConfigTrustLayerSchema = import_zod3.z.enum([
  "defaults",
  "env",
  "app",
  "tenant",
  "user",
  "request"
]);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AIConnectionMetadataSchema,
  AIConnectionModeSchema,
  AIConnectionOwnerTypeSchema,
  AIProviderProtocolSchema,
  ApiErrorSchema,
  ApiResponseSchema,
  ConfigTrustLayerSchema,
  ModelDefinitionSchema,
  PaginationParamsSchema,
  ProviderCapabilityValueSchema,
  ProviderCategorySchema,
  ProviderConfigFieldOptionSchema,
  ProviderConfigFieldSchemaValidator,
  ProviderConfigFieldTypeSchema,
  ProviderDefinitionSchema,
  ProviderDescriptorSchema,
  ProviderDiagnosticsSchema,
  ProviderHealthStatusSchema,
  ProviderMaturitySchema
});
//# sourceMappingURL=index.cjs.map