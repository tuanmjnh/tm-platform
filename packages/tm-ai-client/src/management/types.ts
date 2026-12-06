import type { AIConnectionMode, AIProviderFamily } from '../types'

export interface AIModelCapabilities {
  chat?: boolean
  streaming?: boolean
  visionInput?: boolean
  imageGeneration?: boolean
  audioInput?: boolean
  audioOutput?: boolean
  transcription?: boolean
  textToSpeech?: boolean
  videoInput?: boolean
  tools?: boolean
  structuredOutput?: boolean
  embeddings?: boolean
  reranking?: boolean
  moderation?: boolean
}

export type AIModelProvenance = 'static' | 'provider-reported' | 'verified' | 'custom' | 'manual'

export interface AIModelDescriptor {
  id: string
  providerId: string
  connectionId?: string | null
  name: string
  displayName?: string
  family?: string
  capabilities: AIModelCapabilities
  limits?: {
    contextWindow?: number
    maxInputTokens?: number
    maxOutputTokens?: number
  }
  pricing?: {
    inputPerMillionTokens?: number
    outputPerMillionTokens?: number
    currency?: string
    sourceUrl?: string
    updatedAt?: string
  }
  metadata?: Record<string, unknown>
  provenance: AIModelProvenance
  enabled: boolean
  isDefault?: boolean
  lastVerifiedAt?: string
}

export type AIEndpointTrustClass = 'local' | 'private' | 'public' | 'managed'

export type AIConnectionHealthStatus =
  | 'connected'
  | 'degraded'
  | 'offline'
  | 'auth_failed'
  | 'rate_limited'
  | 'testing'
  | 'untested'

export type AIUsagePeriod =
  | 'current'
  | 'day'
  | 'week'
  | 'month'
  | { from: string; to: string }

export type AIUsageStatus =
  | 'available'
  | 'partial'
  | 'unsupported'
  | 'not_authorized'
  | 'not_configured'
  | 'temporarily_unavailable'

export interface AIUsageMetric {
  key: string
  label: string
  kind: 'requests' | 'tokens' | 'spend' | 'credits' | 'rate_limit' | 'concurrency' | 'custom'
  used?: number
  limit?: number
  remaining?: number
  unit?: string
  currency?: string
  resetAt?: string
  percentage?: number
  source: 'provider_api' | 'gateway' | 'operator_configured'
}

export interface AIUsageSnapshot {
  providerId: string
  connectionId: string
  fetchedAt: string
  period?: { startsAt?: string; endsAt?: string; label?: string }
  status: AIUsageStatus
  metrics: AIUsageMetric[]
  message?: string
  docsUrl?: string
}

export interface AIScope {
  appId?: string
  workspaceId?: string
  tenantId?: string
  userId?: string
}

export interface AIProviderDefinitionView {
  id: string
  name: string
  family: AIProviderFamily
  icon?: string
  defaultBaseUrl: string | null
  keyless: boolean
  docsUrl: string | null
  supportsUsage: boolean
  supportsDiscovery: boolean
  isCustom?: boolean
  category?: 'cloud' | 'gateway' | 'local' | 'tts' | 'custom'
  vendor?: string
  aliases?: readonly string[]
  envHint?: string | null
  capabilities?: readonly string[]
  description?: string
  maturity?: 'stable' | 'beta' | 'planned'
  featured?: boolean
  isLocal?: boolean
}

export interface AIConnectionView {
  id: string
  providerId: string
  name: string
  mode: AIConnectionMode
  trustClass: AIEndpointTrustClass
  baseUrl: string
  enabled: boolean
  hasSecret: boolean
  defaultModelId?: string | null
  healthStatus: AIConnectionHealthStatus
  lastTestedAt?: string
  lastError?: string
  latencyMs?: number
  createdAt: string
  updatedAt: string
}

export interface ConnectedProviderView {
  provider: AIProviderDefinitionView
  connections: AIConnectionView[]
}

export interface CreateAIConnectionInput {
  scope?: AIScope
  providerId: string
  name: string
  mode?: AIConnectionMode
  trustClass?: AIEndpointTrustClass
  baseUrl?: string
  apiKey?: string
  secretRef?: string
  enabled?: boolean
  defaultModelId?: string | null
  customHeaders?: Record<string, string>
}

export interface UpdateAIConnectionInput {
  name?: string
  baseUrl?: string
  apiKey?: string
  secretRef?: string
  enabled?: boolean
  trustClass?: AIEndpointTrustClass
  customHeaders?: Record<string, string>
}

export interface AIConnectionTestResult {
  connectionId: string
  status: AIConnectionHealthStatus
  ok: boolean
  testedAt: string
  latencyMs: number
  message?: string
  errorCode?: string
}

export interface AIDiscoverySummary {
  connectionId: string
  providerId: string
  discovered: number
  inserted: number
  updated: number
  unchanged: number
  skipped: number
  failed: number
  truncated: boolean
  syncedAt: string
}

export interface AIModelListQuery {
  scope?: AIScope
  connectionId?: string
  providerId?: string
  q?: string
  enabled?: boolean
  capability?: keyof AIModelCapabilities
  source?: AIModelProvenance
  limit?: number
  cursor?: string
}

export interface AIModelPage {
  items: AIModelDescriptor[]
  nextCursor?: string
  hasMore: boolean
  total?: number
}

export interface AIProviderManagementService {
  listConnectedProviders(scope?: AIScope): Promise<ConnectedProviderView[]>
  listConnectableProviders(scope?: AIScope, query?: string): Promise<AIProviderDefinitionView[]>
  createConnection(input: CreateAIConnectionInput): Promise<AIConnectionView>
  updateConnection(id: string, patch: UpdateAIConnectionInput): Promise<AIConnectionView>
  testConnection(id: string, options?: { signal?: AbortSignal }): Promise<AIConnectionTestResult>
  discoverModels(id: string, options?: { signal?: AbortSignal; refresh?: boolean }): Promise<AIDiscoverySummary>
  listModels(query: AIModelListQuery): Promise<AIModelPage>
  addManualModel?(connectionId: string, model: { id: string; displayName?: string; capabilities?: AIModelCapabilities }): Promise<AIModelDescriptor>
  setDefaultModel(connectionId: string, modelId: string): Promise<void>
  clearDefaultModel(connectionId: string): Promise<void>
  setModelEnabled(modelId: string, enabled: boolean): Promise<void>
  deleteModel(modelId: string): Promise<void>
  getUsage(connectionId: string, period?: AIUsagePeriod): Promise<AIUsageSnapshot>
  deleteConnection(id: string): Promise<void>
}
