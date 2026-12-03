type AIConnectionMode = 'hub' | 'app' | 'local';
type AIProviderFamily = 'openai-compatible' | 'anthropic' | 'chrome-local';
type AIRole = 'system' | 'user' | 'assistant';
interface AIMessage {
    role: AIRole;
    content: string;
}
interface ChatRequest {
    model: string;
    messages: AIMessage[];
    maxTokens?: number;
    temperature?: number;
    jsonMode?: boolean;
    timeoutMs?: number;
    signal?: AbortSignal;
}
interface ChatResult {
    content: string;
    model: string;
    provider: string;
    usage: AIUsage | null;
    latencyMs: number;
}
interface AIUsage {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
}
interface StreamChunk {
    delta: string;
    done: boolean;
    usage?: AIUsage | null;
}
interface ModelInfo {
    id: string;
    label: string;
}
interface ModelListResult {
    models: ModelInfo[];
    provider: string;
    baseUrl: string;
    count: number;
}
interface ClientEndpoint {
    provider: string;
    baseUrl: string;
    apiKey?: string;
    /** The connection mode decides which runtime may execute the request. */
    mode?: AIConnectionMode;
    model?: string;
}
interface LocalAIRunner {
    chat(request: ChatRequest): Promise<ChatResult>;
    stream(request: ChatRequest): AsyncGenerator<StreamChunk>;
    listModels?(): Promise<ModelListResult>;
}
interface AIClientOptions {
    endpoint: ClientEndpoint;
    /** Injectable fetch for tests and non-standard runtimes. */
    fetchImpl?: typeof fetch;
    /** Default per-request timeout. */
    timeoutMs?: number;
    /**
     * Allow a gateway provider (freellmapi/custom/ollama) to run on a public base
     * URL without a client-side key, when the deployment holds the credential.
     */
    allowKeyless?: boolean;
    /** Reject a `local` mode endpoint resolved by a remote runtime. */
    assertModeAllowed?: (mode: AIConnectionMode) => void;
    /** Optional browser-local AI runner (e.g. `@tuanmjnh/tm-chrome-ai/ai-client`) for `chrome_local`. */
    localRunner?: LocalAIRunner;
}
interface ProviderAdapter {
    family: AIProviderFamily;
    buildChatRequest(endpoint: ClientEndpoint, request: ChatRequest): {
        url: string;
        headers: Record<string, string>;
        body: unknown;
    };
    parseChatResponse(json: unknown): {
        content: string;
        usage: AIUsage | null;
    };
    parseStreamLine(line: string): StreamChunk | null;
    buildModelsRequest(endpoint: ClientEndpoint): {
        url: string;
        headers: Record<string, string>;
    };
    parseModelsResponse(json: unknown): ModelInfo[];
}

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

export type { AIScope as A, ModelInfo as B, ConnectedProviderView as C, LocalAIRunner as L, ModelListResult as M, ProviderAdapter as P, StreamChunk as S, UpdateAIConnectionInput as U, AIModelListQuery as a, AIModelPage as b, AIUsageSnapshot as c, AIClientOptions as d, ChatRequest as e, ChatResult as f, AIProviderFamily as g, AIEndpointTrustClass as h, AIModelDescriptor as i, AIDiscoverySummary as j, AIUsagePeriod as k, AIProviderDefinitionView as l, AIProviderManagementService as m, AIConnectionHealthStatus as n, AIConnectionMode as o, AIConnectionTestResult as p, AIConnectionView as q, AIMessage as r, AIModelCapabilities as s, AIModelProvenance as t, AIRole as u, AIUsage as v, AIUsageMetric as w, AIUsageStatus as x, ClientEndpoint as y, CreateAIConnectionInput as z };
