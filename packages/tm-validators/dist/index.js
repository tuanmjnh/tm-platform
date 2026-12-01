// src/api.ts
import { z } from "zod";
var PaginationParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(500).optional(),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).optional()
});
var ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.array(z.string())).optional()
});
var ApiResponseSchema = (dataSchema) => z.object({
  success: z.boolean(),
  data: dataSchema.optional(),
  error: ApiErrorSchema.optional(),
  meta: z.object({
    page: z.number().int().optional(),
    limit: z.number().int().optional(),
    total: z.number().int().optional()
  }).optional()
});

// src/ai.ts
import { z as z2 } from "zod";
var AIConnectionModeSchema = z2.enum(["hub", "app", "local"]);
var AIProviderProtocolSchema = z2.enum(["openai-compatible", "anthropic", "google", "custom"]);
var AIConnectionOwnerTypeSchema = z2.enum(["hub", "app", "device"]);
var ProviderDefinitionSchema = z2.object({
  providerId: z2.string().min(1),
  displayName: z2.string().min(1),
  protocol: AIProviderProtocolSchema,
  capabilities: z2.array(z2.string()),
  isEnabled: z2.boolean()
});
var ModelDefinitionSchema = z2.object({
  providerId: z2.string().min(1),
  modelId: z2.string().min(1),
  displayName: z2.string().min(1),
  contextLength: z2.number().int().positive().optional(),
  capabilities: z2.array(z2.string()),
  metadataVersion: z2.string().optional()
});
var AIConnectionMetadataSchema = z2.object({
  id: z2.string().min(1),
  ownerType: AIConnectionOwnerTypeSchema,
  ownerId: z2.string().min(1),
  providerId: z2.string().min(1),
  mode: AIConnectionModeSchema,
  baseUrl: z2.string().url().optional(),
  credentialRef: z2.string().min(1).optional(),
  isActive: z2.boolean()
});

// src/providers.ts
import { z as z3 } from "zod";
var ProviderCategorySchema = z3.enum([
  "ai",
  "storage",
  "auth",
  "database",
  "notification"
]);
var ProviderMaturitySchema = z3.enum([
  "stable",
  "beta",
  "experimental",
  "deprecated"
]);
var ProviderCapabilityValueSchema = z3.union([
  z3.boolean(),
  z3.literal("conditional")
]);
var ProviderConfigFieldTypeSchema = z3.enum([
  "text",
  "secret",
  "number",
  "boolean",
  "select",
  "url",
  "json"
]);
var ProviderConfigFieldOptionSchema = z3.object({
  label: z3.string().min(1),
  value: z3.string()
});
var ProviderConfigFieldSchemaValidator = z3.object({
  key: z3.string().min(1),
  label: z3.string().min(1),
  type: ProviderConfigFieldTypeSchema,
  required: z3.boolean().optional(),
  secret: z3.boolean().optional(),
  defaultValue: z3.unknown().optional(),
  options: z3.array(ProviderConfigFieldOptionSchema).optional(),
  description: z3.string().optional(),
  envVar: z3.string().optional(),
  placeholder: z3.string().optional()
});
var ProviderDescriptorSchema = z3.object({
  id: z3.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "Provider ID must be lowercase alphanumeric with . _ -"),
  category: ProviderCategorySchema,
  name: z3.string().min(1),
  description: z3.string().optional(),
  website: z3.string().url().optional(),
  docsUrl: z3.string().url().optional(),
  protocol: z3.string().min(1),
  adapterVersion: z3.string().optional(),
  configSchema: z3.array(ProviderConfigFieldSchemaValidator),
  capabilities: z3.record(z3.string(), ProviderCapabilityValueSchema),
  maturity: ProviderMaturitySchema,
  aliases: z3.array(z3.string().min(1)).optional(),
  deprecatedBy: z3.string().min(1).optional()
});
var ProviderHealthStatusSchema = z3.enum([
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
var ProviderDiagnosticsSchema = z3.object({
  status: ProviderHealthStatusSchema,
  ok: z3.boolean(),
  checkedAt: z3.string().min(1),
  latencyMs: z3.number().nonnegative().optional(),
  errorCode: z3.string().optional(),
  message: z3.string().optional(),
  details: z3.record(z3.string(), z3.unknown()).optional()
});
var ConfigTrustLayerSchema = z3.enum([
  "defaults",
  "env",
  "app",
  "tenant",
  "user",
  "request"
]);
export {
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
};
//# sourceMappingURL=index.js.map