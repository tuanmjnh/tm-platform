import { b as ChromeLocalAIStatus, c as ChromeAIRuntime, a as ChromeAISessionPool, o as ChromeAILanguageCode, z as LanguageModelMessage, r as ChromeAIDirectLanguage } from './sessionPool-D4BgqxeY.cjs';

declare const CHROME_AI_ERROR_CODES: {
    readonly UNSUPPORTED: "chrome-ai.unsupported";
    readonly UNAVAILABLE: "chrome-ai.unavailable";
    readonly NEEDS_DOWNLOAD: "chrome-ai.needs-download";
    readonly DOWNLOADING: "chrome-ai.downloading";
    readonly ABORTED: "chrome-ai.aborted";
    readonly QUOTA_EXCEEDED: "chrome-ai.quota-exceeded";
    readonly TRANSLATION_FAILED: "chrome-ai.translation-failed";
    readonly JSON_PARSE_FAILED: "chrome-ai.json-parse-failed";
    readonly EXTENSION_POPUP_BLOCKED: "chrome-ai.extension-popup-blocked";
    readonly INVALID_INPUT: "chrome-ai.invalid-input";
    readonly UNKNOWN: "chrome-ai.unknown";
};
type ChromeAIErrorCode = (typeof CHROME_AI_ERROR_CODES)[keyof typeof CHROME_AI_ERROR_CODES];
interface ChromeAIErrorExtra {
    cause?: unknown;
    status?: ChromeLocalAIStatus;
    fallbackSuggested?: boolean;
    surface?: string;
    messageParams?: Record<string, string | number>;
}
declare class ChromeAIError extends Error {
    readonly code: ChromeAIErrorCode;
    readonly messageParams?: Record<string, string | number>;
    readonly fallbackSuggested: boolean;
    readonly status?: ChromeLocalAIStatus;
    readonly surface?: string;
    constructor(code: ChromeAIErrorCode, message: string, extra?: ChromeAIErrorExtra);
    toJSON(): Record<string, unknown>;
}
declare class ChromeAIUnsupportedError extends ChromeAIError {
    readonly taskType?: string;
    constructor(message: string, extra?: ChromeAIErrorExtra & {
        taskType?: string;
        code?: typeof CHROME_AI_ERROR_CODES.UNSUPPORTED | typeof CHROME_AI_ERROR_CODES.UNAVAILABLE;
    });
}
declare class ChromeAIModelNotReadyError extends ChromeAIError {
    readonly taskType?: string;
    readonly availability?: 'downloadable' | 'downloading';
    constructor(message: string, extra?: ChromeAIErrorExtra & {
        taskType?: string;
        availability?: 'downloadable' | 'downloading';
        code?: typeof CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD | typeof CHROME_AI_ERROR_CODES.DOWNLOADING;
    });
}
declare function isAbortError(err: unknown): boolean;
declare function isQuotaExceededError(err: unknown): boolean;
declare function toChromeAIError(err: unknown, fallbackCode?: ChromeAIErrorCode): ChromeAIError;

type ChromeLocalPipelinePhase = 'checking' | 'translating-input' | 'generating' | 'translating-output';
interface ChromeLocalPromptOptions {
    systemPrompt?: string;
    initialPrompts?: LanguageModelMessage[];
    outputLanguage?: ChromeAILanguageCode;
    /** Automatically enable vi<->en pipeline if prompt contains Vietnamese text when outputLanguage is omitted. */
    autoDetectVietnamese?: boolean;
    temperature?: number;
    topK?: number;
    responseConstraint?: Record<string, unknown>;
    signal?: AbortSignal;
    /** Set 'cumulative' only if running on legacy Chrome Canary Origin Trial builds. */
    streamingChunkMode?: 'delta' | 'cumulative';
    onPhase?: (phase: ChromeLocalPipelinePhase) => void;
    onIntermediateChunk?: (englishDelta: string) => void;
}
interface ChromeLocalPromptResult {
    content: string;
    model: 'gemini-nano';
    provider: 'chrome_local';
    outputLanguage: ChromeAILanguageCode;
    usedTranslationPipeline: boolean;
    truncatedInput: boolean;
    latencyMs: number;
    inputUsage?: number;
    inputQuota?: number;
}
interface ChromeLocalStreamChunk {
    delta: string;
    done: boolean;
    phase: ChromeLocalPipelinePhase;
    usedTranslationPipeline: boolean;
}
interface ChromeLocalProviderOptions {
    runtime?: ChromeAIRuntime;
    sessionPool?: ChromeAISessionPool;
    defaultSystemPrompt?: string;
    defaultOutputLanguage?: ChromeAILanguageCode;
    autoDetectVietnamese?: boolean;
    defaultTemperature?: number;
    defaultTopK?: number;
    streamingChunkMode?: 'delta' | 'cumulative';
}
declare function looksLikeVietnamese(text: string): boolean;
declare function isDirectLanguage(lang: string | undefined): lang is ChromeAIDirectLanguage;
declare class ChromeLocalProvider {
    readonly id = "chrome_local";
    readonly name = "Chrome Built-in AI (Gemini Nano - Local)";
    readonly keyless = true;
    private readonly runtime?;
    private readonly pool;
    private readonly defaultSystemPrompt?;
    private readonly defaultOutputLanguage;
    private readonly autoDetectVietnamese;
    private readonly defaultTemperature?;
    private readonly defaultTopK?;
    private readonly streamingChunkMode;
    constructor(options?: ChromeLocalProviderOptions);
    checkStatus(requireVietnameseTranslators?: boolean): Promise<ChromeLocalAIStatus>;
    private resolveTargetLanguage;
    private ensureReady;
    private prepareExecution;
    private runPromptWithQuotaRecovery;
    prompt(input: string, options?: ChromeLocalPromptOptions): Promise<ChromeLocalPromptResult>;
    promptStreaming(input: string, options?: ChromeLocalPromptOptions): AsyncGenerator<ChromeLocalStreamChunk>;
    /**
     * Generates multiple variants from the same `systemPrompt` context by cloning
     * a single pooled base session via `session.clone()`.
     */
    generateVariants(prompts: string[], options?: ChromeLocalPromptOptions): Promise<ChromeLocalPromptResult[]>;
    /** Releases all pooled `LanguageModel` and `Translator` sessions to free VRAM/RAM. */
    destroy(): void;
}
declare function createChromeLocalProvider(options?: ChromeLocalProviderOptions): ChromeLocalProvider;

/** Structural mirror of `@tuanmjnh/tm-ai-client` message/chat contracts (zero runtime coupling). */
interface CompatibleAIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
interface CompatibleChatRequest {
    model: string;
    messages: CompatibleAIMessage[];
    maxTokens?: number;
    temperature?: number;
    jsonMode?: boolean;
    timeoutMs?: number;
    signal?: AbortSignal;
    outputLanguage?: ChromeAILanguageCode;
}
interface CompatibleAIUsage {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
}
interface CompatibleChatResult {
    content: string;
    model: string;
    provider: string;
    usage: CompatibleAIUsage | null;
    latencyMs: number;
}
interface CompatibleStreamChunk {
    delta: string;
    done: boolean;
    usage?: CompatibleAIUsage | null;
}
interface CompatibleModelListResult {
    models: Array<{
        id: string;
        label: string;
    }>;
    provider: string;
    baseUrl: string;
    count: number;
}
interface CompatibleAIClientLike {
    chat(request: CompatibleChatRequest): Promise<CompatibleChatResult>;
    stream(request: CompatibleChatRequest): AsyncGenerator<CompatibleStreamChunk>;
    listModels?(): Promise<CompatibleModelListResult>;
}
interface ChromeLocalAIClientOptions extends ChromeLocalProviderOptions {
    defaultTimeoutMs?: number;
}
/**
 * Wraps `ChromeLocalProvider` with the exact `chat()` / `stream()` / `listModels()`
 * signature used by `@tuanmjnh/tm-ai-client` so TM apps can swap providers transparently.
 */
declare class ChromeLocalAIClient implements CompatibleAIClientLike {
    readonly provider: ChromeLocalProvider;
    private readonly defaultTimeoutMs?;
    constructor(options?: ChromeLocalAIClientOptions);
    chat(request: CompatibleChatRequest): Promise<CompatibleChatResult>;
    stream(request: CompatibleChatRequest): AsyncGenerator<CompatibleStreamChunk>;
    listModels(): Promise<CompatibleModelListResult>;
    destroy(): void;
}
declare function createChromeLocalAIClient(options?: ChromeLocalAIClientOptions): ChromeLocalAIClient;
interface ChromeLocalFallbackOptions {
    localClient: ChromeLocalAIClient;
    fallbackClient?: CompatibleAIClientLike;
    fallbackModel?: string;
    onFallback?: (reason: string, error: ChromeAIError) => void;
}
/**
 * Attempts local Chrome Built-in AI first and seamlessly falls back to a configured
 * API-key `AIClient` when the browser/device does not support Gemini Nano or it is
 * not yet downloaded.
 */
declare function createAIClientWithChromeLocalFallback(options: ChromeLocalFallbackOptions): CompatibleAIClientLike;

export { isQuotaExceededError as A, looksLikeVietnamese as B, type ChromeLocalPromptOptions as C, toChromeAIError as D, type ChromeLocalStreamChunk as a, type ChromeLocalPromptResult as b, type ChromeLocalAIClientOptions as c, type CompatibleAIClientLike as d, ChromeAIError as e, type CompatibleAIMessage as f, type CompatibleChatResult as g, type CompatibleStreamChunk as h, CHROME_AI_ERROR_CODES as i, type ChromeAIErrorCode as j, type ChromeAIErrorExtra as k, ChromeAIModelNotReadyError as l, ChromeAIUnsupportedError as m, ChromeLocalAIClient as n, type ChromeLocalFallbackOptions as o, type ChromeLocalPipelinePhase as p, ChromeLocalProvider as q, type ChromeLocalProviderOptions as r, type CompatibleAIUsage as s, type CompatibleChatRequest as t, type CompatibleModelListResult as u, createAIClientWithChromeLocalFallback as v, createChromeLocalAIClient as w, createChromeLocalProvider as x, isAbortError as y, isDirectLanguage as z };
