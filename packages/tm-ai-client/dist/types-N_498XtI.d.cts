import { d as AIProviderFamily, b as AIConnectionMode } from './types-B8Mog3XQ.cjs';

interface AIModelCapabilities {
    chat?: boolean;
    streaming?: boolean;
    visionInput?: boolean;
    imageGeneration?: boolean;
    audioInput?: boolean;
    audioOutput?: boolean;
    transcription?: boolean;
    textToSpeech?: boolean;
    videoInput?: boolean;
    tools?: boolean;
    structuredOutput?: boolean;
    embeddings?: boolean;
    reranking?: boolean;
    moderation?: boolean;
}
type AIModelProvenance = 'static' | 'provider-reported' | 'verified' | 'custom' | 'manual';
interface AIModelDescriptor {
    id: string;
    providerId: string;
    connectionId?: string | null;
    name: string;
    displayName?: string;
    family?: string;
    capabilities: AIModelCapabilities;
    limits?: {
        contextWindow?: number;
        maxInputTokens?: number;
        maxOutputTokens?: number;
    };
    pricing?: {
        inputPerMillionTokens?: number;
        outputPerMillionTokens?: number;
        currency?: string;
        sourceUrl?: string;
        updatedAt?: string;
    };
    metadata?: Record<string, unknown>;
    provenance: AIModelProvenance;
    enabled: boolean;
    isDefault?: boolean;
    lastVerifiedAt?: string;
}
type AIEndpointTrustClass = 'local' | 'private' | 'public' | 'managed';
type AIConnectionHealthStatus = 'connected' | 'degraded' | 'offline' | 'auth_failed' | 'rate_limited' | 'testing' | 'untested';
type AIUsagePeriod = 'current' | 'day' | 'week' | 'month' | {
    from: string;
    to: string;
};
type AIUsageStatus = 'available' | 'partial' | 'unsupported' | 'not_authorized' | 'not_configured' | 'temporarily_unavailable';
interface AIUsageMetric {
    key: string;
    label: string;
    kind: 'requests' | 'tokens' | 'spend' | 'credits' | 'rate_limit' | 'concurrency' | 'custom';
    used?: number;
    limit?: number;
    remaining?: number;
    unit?: string;
    currency?: string;
    resetAt?: string;
    percentage?: number;
    source: 'provider_api' | 'gateway' | 'operator_configured';
}
interface AIUsageSnapshot {
    providerId: string;
    connectionId: string;
    fetchedAt: string;
    period?: {
        startsAt?: string;
        endsAt?: string;
        label?: string;
    };
    status: AIUsageStatus;
    metrics: AIUsageMetric[];
    message?: string;
    docsUrl?: string;
}
interface AIScope {
    appId?: string;
    workspaceId?: string;
    tenantId?: string;
    userId?: string;
}
interface AIProviderDefinitionView {
    id: string;
    name: string;
    family: AIProviderFamily;
    icon?: string;
    defaultBaseUrl: string | null;
    keyless: boolean;
    docsUrl: string | null;
    supportsUsage: boolean;
    supportsDiscovery: boolean;
    isCustom?: boolean;
    category?: 'cloud' | 'gateway' | 'local' | 'tts' | 'custom';
    vendor?: string;
    aliases?: readonly string[];
    envHint?: string | null;
    capabilities?: readonly string[];
    description?: string;
    maturity?: 'stable' | 'beta' | 'planned';
    featured?: boolean;
    isLocal?: boolean;
}
interface AIConnectionView {
    id: string;
    providerId: string;
    name: string;
    mode: AIConnectionMode;
    trustClass: AIEndpointTrustClass;
    baseUrl: string;
    enabled: boolean;
    hasSecret: boolean;
    defaultModelId?: string | null;
    healthStatus: AIConnectionHealthStatus;
    lastTestedAt?: string;
    lastError?: string;
    latencyMs?: number;
    createdAt: string;
    updatedAt: string;
}
interface ConnectedProviderView {
    provider: AIProviderDefinitionView;
    connections: AIConnectionView[];
}
interface CreateAIConnectionInput {
    scope?: AIScope;
    providerId: string;
    name: string;
    mode?: AIConnectionMode;
    trustClass?: AIEndpointTrustClass;
    baseUrl?: string;
    apiKey?: string;
    secretRef?: string;
    enabled?: boolean;
    defaultModelId?: string | null;
    customHeaders?: Record<string, string>;
}
interface UpdateAIConnectionInput {
    name?: string;
    baseUrl?: string;
    apiKey?: string;
    secretRef?: string;
    enabled?: boolean;
    trustClass?: AIEndpointTrustClass;
    customHeaders?: Record<string, string>;
}
interface AIConnectionTestResult {
    connectionId: string;
    status: AIConnectionHealthStatus;
    ok: boolean;
    testedAt: string;
    latencyMs: number;
    message?: string;
    errorCode?: string;
}
interface AIDiscoverySummary {
    connectionId: string;
    providerId: string;
    discovered: number;
    inserted: number;
    updated: number;
    unchanged: number;
    skipped: number;
    failed: number;
    truncated: boolean;
    syncedAt: string;
}
interface AIModelListQuery {
    scope?: AIScope;
    connectionId?: string;
    providerId?: string;
    q?: string;
    enabled?: boolean;
    capability?: keyof AIModelCapabilities;
    source?: AIModelProvenance;
    limit?: number;
    cursor?: string;
}
interface AIModelPage {
    items: AIModelDescriptor[];
    nextCursor?: string;
    hasMore: boolean;
    total?: number;
}
interface AIProviderManagementService {
    listConnectedProviders(scope?: AIScope): Promise<ConnectedProviderView[]>;
    listConnectableProviders(scope?: AIScope, query?: string): Promise<AIProviderDefinitionView[]>;
    createConnection(input: CreateAIConnectionInput): Promise<AIConnectionView>;
    updateConnection(id: string, patch: UpdateAIConnectionInput): Promise<AIConnectionView>;
    testConnection(id: string, options?: {
        signal?: AbortSignal;
    }): Promise<AIConnectionTestResult>;
    discoverModels(id: string, options?: {
        signal?: AbortSignal;
        refresh?: boolean;
    }): Promise<AIDiscoverySummary>;
    listModels(query: AIModelListQuery): Promise<AIModelPage>;
    addManualModel?(connectionId: string, model: {
        id: string;
        displayName?: string;
        capabilities?: AIModelCapabilities;
    }): Promise<AIModelDescriptor>;
    setDefaultModel(connectionId: string, modelId: string): Promise<void>;
    clearDefaultModel(connectionId: string): Promise<void>;
    setModelEnabled(modelId: string, enabled: boolean): Promise<void>;
    deleteModel(modelId: string): Promise<void>;
    getUsage(connectionId: string, period?: AIUsagePeriod): Promise<AIUsageSnapshot>;
    deleteConnection(id: string): Promise<void>;
}

export type { AIScope as A, ConnectedProviderView as C, UpdateAIConnectionInput as U, AIModelListQuery as a, AIModelPage as b, AIUsageSnapshot as c, AIEndpointTrustClass as d, AIModelDescriptor as e, AIDiscoverySummary as f, AIUsagePeriod as g, AIProviderDefinitionView as h, AIProviderManagementService as i, AIConnectionHealthStatus as j, AIConnectionTestResult as k, AIConnectionView as l, AIModelCapabilities as m, AIModelProvenance as n, AIUsageMetric as o, AIUsageStatus as p, CreateAIConnectionInput as q };
