import { d as AIProviderFamily } from './types-B8Mog3XQ.cjs';

/**
 * Provider identity for every TM app.
 *
 * A provider key is the same string the Hub stores in `ai_connections.provider`
 * and returns in its relay catalogue. The adapter family is a separate concept:
 * many providers speak the OpenAI-compatible wire format but are not OpenAI,
 * and rendering them with OpenAI's logo is the defect this registry exists to
 * prevent.
 */

type AIProviderCategory = 'cloud' | 'gateway' | 'local' | 'tts' | 'custom';
interface AIProviderInfo {
    key: string;
    name: string;
    family: AIProviderFamily;
    icon: string;
    defaultBaseUrl: string | null;
    keyless: boolean;
    docsUrl: string | null;
    category?: AIProviderCategory;
    vendor?: string;
    aliases?: readonly string[];
    envHint?: string | null;
    capabilities?: readonly string[];
    description?: string;
    maturity?: 'stable' | 'beta' | 'planned';
    featured?: boolean;
    isLocal?: boolean;
}
/**
 * Keys mirror `tm-hub/shared/ai-providers.ts` for `category: 'ai_llm'`,
 * plus local runtimes and local OpenAI-compatible TTS servers used by TM apps.
 * `custom` is the client-side identity for an endpoint whose provider is not
 * known; it never replaces a registry key.
 */
declare const AI_PROVIDERS: readonly AIProviderInfo[];
/** Combined AI catalog across LLM/chat (`AI_PROVIDERS`) and speech/TTS (`TTS_PROVIDERS`). */
declare const ALL_AI_PROVIDERS: readonly AIProviderInfo[];
declare function providerInfo(key: unknown): AIProviderInfo | undefined;
/**
 * Resolves a stored value to a registry key. `null` means the value is not a
 * provider this version knows; callers decide whether that is an error (config
 * files) or a fallback (Hub rows that may be newer than the client).
 */
declare function resolveProviderKey(raw: unknown): string | null;
/** Key safe for display: unknown Hub keys keep their own text. */
declare function catalogProviderKey(raw: unknown): string;
declare function providerDisplayName(key: unknown): string;
declare function providerIconFor(key: unknown, family?: unknown): string;
declare function isLocalAIProvider(keyOrBaseUrl: unknown): boolean;
interface AIProviderFilterOptions {
    category?: AIProviderCategory;
    capability?: string;
    keyless?: boolean;
    isLocal?: boolean;
    includeTts?: boolean;
    query?: string;
}
declare function filterAIProviders(options?: AIProviderFilterOptions): AIProviderInfo[];

type TTSProtocolKind = 'openai-speech' | 'cit-voice-studio' | 'cosyvoice' | 'gpt-sovits' | 'coqui-tts';
interface TTSDeploymentGuide {
    repoUrl: string;
    defaultFolderName: string;
    cloneCommands: readonly string[];
    installCommands: readonly string[];
    updateCommands: readonly string[];
    startCommands: readonly string[];
    dockerCommand?: string;
    connectNotes: string;
}
interface TTSProviderInfo extends AIProviderInfo {
    category: 'tts';
    ttsProtocol: TTSProtocolKind;
    repoUrl: string;
    defaultPort: number;
    healthPath: string;
    speechPath: string;
    voicesPath?: string;
    supportsVoiceCloning: boolean;
    supportsStreaming: boolean;
    deploymentGuide: TTSDeploymentGuide;
}
/**
 * Pure declarative catalog of local/self-hosted TTS repositories.
 * Contains structured clone/install/update/start/connect instructions and HTTP
 * metadata — intentionally contains no `child_process` or filesystem execution
 * so `@tuanmjnh/tm-ai-client` remains safe in browsers and Edge runtimes.
 */
declare const TTS_PROVIDERS: readonly TTSProviderInfo[];
declare function findTTSProvider(idOrAlias: unknown): TTSProviderInfo | undefined;
interface TTSProviderFilterOptions {
    protocol?: TTSProtocolKind;
    supportsVoiceCloning?: boolean;
    supportsStreaming?: boolean;
    openAICompatibleOnly?: boolean;
    query?: string;
}
declare function filterTTSProviders(options?: TTSProviderFilterOptions): TTSProviderInfo[];
declare function renderTTSSetupGuideMarkdown(idOrAlias: string, options?: {
    baseDir?: string;
}): string | null;
interface TTSServerProbeResult {
    ok: boolean;
    providerKey: string;
    protocol: TTSProtocolKind;
    baseUrl: string;
    probeUrl: string;
    statusCode?: number;
    latencyMs: number;
    error?: string;
}
/**
 * Pure fetch reachability probe for a local/remote TTS server.
 * Normalizes trailing slashes or `/v1` suffix when probing the preset health path.
 */
declare function probeTTSServer(input: {
    provider: string;
    baseUrl?: string;
    apiKey?: string;
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
}): Promise<TTSServerProbeResult>;

export { type AIProviderCategory as A, type TTSProtocolKind as T, type AIProviderFilterOptions as a, type AIProviderInfo as b, AI_PROVIDERS as c, ALL_AI_PROVIDERS as d, type TTSDeploymentGuide as e, type TTSProviderFilterOptions as f, type TTSProviderInfo as g, type TTSServerProbeResult as h, TTS_PROVIDERS as i, catalogProviderKey as j, filterAIProviders as k, filterTTSProviders as l, findTTSProvider as m, isLocalAIProvider as n, providerDisplayName as o, probeTTSServer as p, providerIconFor as q, providerInfo as r, renderTTSSetupGuideMarkdown as s, resolveProviderKey as t };
