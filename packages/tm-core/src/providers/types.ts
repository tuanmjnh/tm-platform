export type ProviderCategory = 'ai' | 'storage' | 'auth' | 'database' | 'notification'

export type ProviderMaturity = 'stable' | 'beta' | 'experimental' | 'deprecated'

export type ProviderCapabilityValue = boolean | 'conditional'

export type ProviderCapabilities = Record<string, ProviderCapabilityValue>

export type ProviderConfigFieldType =
  | 'text'
  | 'secret'
  | 'number'
  | 'boolean'
  | 'select'
  | 'url'
  | 'json'

export interface ProviderConfigFieldOption {
  label: string
  value: string
}

export interface ProviderConfigFieldSchema {
  key: string
  label: string
  type: ProviderConfigFieldType
  required?: boolean
  secret?: boolean
  defaultValue?: unknown
  options?: readonly ProviderConfigFieldOption[]
  description?: string
  envVar?: string
  placeholder?: string
}

export interface ProviderDescriptor {
  id: string
  category: ProviderCategory
  name: string
  description?: string
  website?: string
  docsUrl?: string
  protocol: string
  adapterVersion?: string
  configSchema: readonly ProviderConfigFieldSchema[]
  capabilities: ProviderCapabilities
  maturity: ProviderMaturity
  aliases?: readonly string[]
  deprecatedBy?: string
}

export type ProviderHealthStatus =
  | 'configured'
  | 'credentials_valid'
  | 'reachable'
  | 'healthy'
  | 'capability_verified'
  | 'degraded'
  | 'offline'
  | 'auth_failed'
  | 'rate_limited'
  | 'unconfigured'

export interface ProviderDiagnostics {
  status: ProviderHealthStatus
  ok: boolean
  checkedAt: string
  latencyMs?: number
  errorCode?: string
  message?: string
  details?: Record<string, unknown>
}

export type ConfigTrustLayer =
  | 'defaults'
  | 'env'
  | 'app'
  | 'tenant'
  | 'user'
  | 'request'

export type ProviderErrorCode =
  | 'provider.not_found'
  | 'provider.duplicate'
  | 'provider.invalid_config'
  | 'provider.unsupported_capability'
  | 'provider.auth_failed'
  | 'provider.rate_limited'
  | 'provider.timeout'
  | 'provider.unavailable'
  | 'provider.secret_unavailable'
  | 'provider.policy_violation'
  | 'provider.unknown'

export interface SecretResolverContext {
  category?: ProviderCategory
  providerId?: string
}

export interface SecretResolver {
  resolve(ref: string, context?: SecretResolverContext): Promise<string | undefined> | string | undefined
}

export interface ProviderLogger {
  info?(message: string, meta?: Record<string, unknown>): void
  warn?(message: string, meta?: Record<string, unknown>): void
  error?(message: string, meta?: Record<string, unknown>): void
}

export interface ProviderContext {
  category: ProviderCategory
  providerId: string
  signal?: AbortSignal
  secretResolver?: SecretResolver
  logger?: ProviderLogger
}

export interface ProviderInstance {
  getCapabilities(): ProviderCapabilities
  validateConfig?(): Promise<{ valid: boolean; errors: string[] }> | { valid: boolean; errors: string[] }
  testConnection?(options?: { signal?: AbortSignal }): Promise<ProviderDiagnostics>
  healthCheck?(options?: { signal?: AbortSignal }): Promise<ProviderDiagnostics>
  dispose?(): Promise<void> | void
}

export type ProviderAdapterFactory<
  TConfig = Record<string, unknown>,
  TInstance extends ProviderInstance = ProviderInstance
> = (config: TConfig, context: ProviderContext) => Promise<TInstance> | TInstance

export interface ProviderRegistrationOptions {
  replace?: boolean
}
