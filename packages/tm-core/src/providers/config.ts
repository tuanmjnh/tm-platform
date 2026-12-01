import type {
  ConfigTrustLayer,
  ProviderConfigFieldSchema,
  ProviderDescriptor
} from './types.js'

export const CONFIG_LAYER_ORDER: readonly ConfigTrustLayer[] = [
  'defaults',
  'env',
  'app',
  'tenant',
  'user',
  'request'
] as const

export interface ResolveConfigLayersOptions {
  layers: Partial<Record<ConfigTrustLayer, Record<string, unknown>>>
  /** Keys marked as secrets (never overridable by user/request layers). */
  secretFields?: readonly string[]
  /** Keys marked as security/endpoint policy (never overridable by user/request layers). */
  policyFields?: readonly string[]
  /** Explicit allowlist of non-secret keys that user preferences may override. */
  allowUserFields?: readonly string[]
  /** Explicit allowlist of non-secret keys that per-request options may override. */
  allowRequestFields?: readonly string[]
}

export interface ResolveConfigLayersResult {
  config: Record<string, unknown>
  sources: Record<string, ConfigTrustLayer>
  blockedOverrides: Array<{ key: string; layer: ConfigTrustLayer; reason: string }>
}

/**
 * Merges configuration layers in deterministic precedence order while
 * preventing lower-trust layers (`user`, `request`) from overriding secrets,
 * security policy fields, or non-allowlisted keys.
 */
export function resolveConfigLayers(options: ResolveConfigLayersOptions): ResolveConfigLayersResult {
  const config: Record<string, unknown> = {}
  const sources: Record<string, ConfigTrustLayer> = {}
  const blockedOverrides: Array<{ key: string; layer: ConfigTrustLayer; reason: string }> = []

  const secretSet = new Set(options.secretFields ?? [])
  const policySet = new Set(options.policyFields ?? [])
  const userAllow = new Set(options.allowUserFields ?? [])
  const requestAllow = new Set(options.allowRequestFields ?? [])

  for (const layer of CONFIG_LAYER_ORDER) {
    const values = options.layers[layer]
    if (!values) continue

    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) continue

      if (layer === 'user' || layer === 'request') {
        if (secretSet.has(key)) {
          blockedOverrides.push({ key, layer, reason: 'secret_field_protected' })
          continue
        }
        if (policySet.has(key)) {
          blockedOverrides.push({ key, layer, reason: 'policy_field_protected' })
          continue
        }
        const allowlist = layer === 'user' ? userAllow : requestAllow
        if (!allowlist.has(key)) {
          blockedOverrides.push({ key, layer, reason: 'not_allowlisted' })
          continue
        }
      }

      config[key] = value
      sources[key] = layer
    }
  }

  return { config, sources, blockedOverrides }
}

function validateFieldValue(field: ProviderConfigFieldSchema, value: unknown): string | null {
  if (value === undefined || value === null || value === '') {
    return field.required ? `Missing required field "${field.key}"` : null
  }

  switch (field.type) {
    case 'boolean':
      return typeof value === 'boolean' ? null : `Field "${field.key}" must be a boolean`
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
        ? null
        : `Field "${field.key}" must be a finite number`
    case 'url': {
      if (typeof value !== 'string') return `Field "${field.key}" must be a URL string`
      try {
        const parsed = new URL(value)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return `Field "${field.key}" must use http or https`
        }
        return null
      } catch {
        return `Field "${field.key}" must be a valid URL`
      }
    }
    case 'select': {
      if (typeof value !== 'string') return `Field "${field.key}" must be a string`
      if (field.options?.length && !field.options.some(o => o.value === value)) {
        return `Field "${field.key}" has unsupported option "${value}"`
      }
      return null
    }
    case 'text':
    case 'secret':
      return typeof value === 'string' ? null : `Field "${field.key}" must be a string`
    case 'json':
      return typeof value === 'object' || typeof value === 'string'
        ? null
        : `Field "${field.key}" must be JSON-compatible`
  }
}

/** Validates a config object against a `ProviderDescriptor`'s schema without exposing secret values. */
export function validateProviderConfig(
  descriptor: Pick<ProviderDescriptor, 'configSchema'>,
  config: Record<string, unknown>
): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  for (const field of descriptor.configSchema) {
    const value = config[field.key] ?? field.defaultValue
    const err = validateFieldValue(field, value)
    if (err) errors.push(err)
  }
  return { valid: errors.length === 0, errors }
}
