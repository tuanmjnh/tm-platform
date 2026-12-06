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

export type { AIClientOptions as A, ChatRequest as C, LocalAIRunner as L, ModelListResult as M, ProviderAdapter as P, StreamChunk as S, ChatResult as a, AIConnectionMode as b, AIMessage as c, AIProviderFamily as d, AIRole as e, AIUsage as f, ClientEndpoint as g, ModelInfo as h };
