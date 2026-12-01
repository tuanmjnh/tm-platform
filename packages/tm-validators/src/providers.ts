import { z } from 'zod'

export const ProviderCategorySchema = z.enum([
  'ai',
  'storage',
  'auth',
  'database',
  'notification'
])

export const ProviderMaturitySchema = z.enum([
  'stable',
  'beta',
  'experimental',
  'deprecated'
])

export const ProviderCapabilityValueSchema = z.union([
  z.boolean(),
  z.literal('conditional')
])

export const ProviderConfigFieldTypeSchema = z.enum([
  'text',
  'secret',
  'number',
  'boolean',
  'select',
  'url',
  'json'
])

export const ProviderConfigFieldOptionSchema = z.object({
  label: z.string().min(1),
  value: z.string()
})

export const ProviderConfigFieldSchemaValidator = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: ProviderConfigFieldTypeSchema,
  required: z.boolean().optional(),
  secret: z.boolean().optional(),
  defaultValue: z.unknown().optional(),
  options: z.array(ProviderConfigFieldOptionSchema).optional(),
  description: z.string().optional(),
  envVar: z.string().optional(),
  placeholder: z.string().optional()
})

export const ProviderDescriptorSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, 'Provider ID must be lowercase alphanumeric with . _ -'),
  category: ProviderCategorySchema,
  name: z.string().min(1),
  description: z.string().optional(),
  website: z.string().url().optional(),
  docsUrl: z.string().url().optional(),
  protocol: z.string().min(1),
  adapterVersion: z.string().optional(),
  configSchema: z.array(ProviderConfigFieldSchemaValidator),
  capabilities: z.record(z.string(), ProviderCapabilityValueSchema),
  maturity: ProviderMaturitySchema,
  aliases: z.array(z.string().min(1)).optional(),
  deprecatedBy: z.string().min(1).optional()
})

export const ProviderHealthStatusSchema = z.enum([
  'configured',
  'credentials_valid',
  'reachable',
  'healthy',
  'capability_verified',
  'degraded',
  'offline',
  'auth_failed',
  'rate_limited',
  'unconfigured'
])

export const ProviderDiagnosticsSchema = z.object({
  status: ProviderHealthStatusSchema,
  ok: z.boolean(),
  checkedAt: z.string().min(1),
  latencyMs: z.number().nonnegative().optional(),
  errorCode: z.string().optional(),
  message: z.string().optional(),
  details: z.record(z.string(), z.unknown()).optional()
})

export const ConfigTrustLayerSchema = z.enum([
  'defaults',
  'env',
  'app',
  'tenant',
  'user',
  'request'
])
