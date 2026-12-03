import { c as ChromeAIRuntime, L as LanguageModelAvailabilityOptions, b as ChromeLocalAIStatus, d as ChromeAIAvailability, e as ChromeAITaskType, f as ChromeModelCategory, T as TranslatorLanguagePair, S as SummarizerCreateOptions, W as WriterCreateOptions, R as RewriterCreateOptions, D as DownloadProgressEvent, g as LanguageModelCreateOptions, h as TranslatorCreateOptions, i as LanguageDetectorCreateOptions, P as ProofreaderCreateOptions, j as SystemHealthReport, a as ChromeAISessionPool, k as LanguageDetectionResult, l as ProofreadResult, m as RewriterTone, n as ChromeAILanguageCode } from './sessionPool-DfF3NuCE.cjs';
export { A as AICreateMonitor, o as CHROME_AI_DIRECT_LANGUAGES, p as ChromeAIDirectLanguage, q as ChromeAIDownloadProgress, r as ChromeAIDownloadStage, C as ChromeExtensionSurface, s as ChromeLocalOverallStatus, t as LanguageDetectorAPI, u as LanguageDetectorInstance, v as LanguageModelAPI, w as LanguageModelExpectedIO, x as LanguageModelMessage, y as LanguageModelParams, z as LanguageModelPromptOptions, B as LanguageModelSession, E as PooledSessionConfig, F as ProofreadCorrection, G as ProofreaderAPI, H as ProofreaderInstance, I as RewriterAPI, J as RewriterFormat, K as RewriterInstance, M as RewriterLength, N as SessionPoolStats, O as SummarizerAPI, Q as SummarizerFormat, U as SummarizerInstance, V as SummarizerLength, X as SummarizerType, Y as TaskHealthStatus, Z as TranslatorAPI, _ as TranslatorInstance, $ as WriterAPI, a0 as WriterFormat, a1 as WriterInstance, a2 as WriterLength, a3 as WriterTone, a4 as buildCreateOptions, a5 as buildSessionPoolKey, a6 as defaultChromeAISessionPool, a7 as disposeAll, a8 as fitPromptToSessionQuota, a9 as truncateTextToFitChars } from './sessionPool-DfF3NuCE.cjs';
import { C as ChromeLocalPromptOptions, a as ChromeLocalStreamChunk, b as ChromeLocalPromptResult, c as ChromeLocalAIClientOptions, d as CompatibleAIClientLike, e as ChromeAIError, f as CompatibleAIMessage, g as CompatibleChatResult, h as CompatibleStreamChunk } from './aiClient-DInuNhVa.cjs';
export { i as ChromeAIErrorCode, j as ChromeAIErrorExtra, k as ChromeAIModelNotReadyError, l as ChromeAIUnsupportedError, m as ChromeLocalAIClient, n as ChromeLocalFallbackOptions, o as ChromeLocalPipelinePhase, p as ChromeLocalProvider, q as ChromeLocalProviderOptions, r as CompatibleAIUsage, s as CompatibleChatRequest, t as CompatibleModelListResult, u as createAIClientWithChromeLocalFallback, v as createChromeLocalAIClient, w as createChromeLocalProvider, x as isAbortError, y as isDirectLanguage, z as isQuotaExceededError, A as looksLikeVietnamese, B as toChromeAIError } from './aiClient-DInuNhVa.cjs';
export { D as DownloadChromeLocalModelsOptions, d as downloadChromeLocalModels } from './downloader--c7ldidS.cjs';

declare const DEFAULT_LANGUAGE_MODEL_OPTIONS: LanguageModelAvailabilityOptions;
declare const DEFAULT_FALLBACK_HINT = "B\u1EA1n c\u00F3 th\u1EC3 chuy\u1EC3n sang provider d\u00F9ng API Key (OpenAI, Gemini Cloud, Anthropic...) ho\u1EB7c Ollama \u0111\u00E3 c\u1EA5u h\u00ECnh.";
declare function resolveChromeAIRuntime(custom?: ChromeAIRuntime): ChromeAIRuntime;
declare function normalizeChromeAvailability(value: unknown): ChromeAIAvailability;
interface CheckChromeLocalAIStatusOptions {
    runtime?: ChromeAIRuntime;
    languageModelOptions?: LanguageModelAvailabilityOptions;
    /** Require Vietnamese <-> English Translator packs for READY status (default: true). */
    requireVietnameseTranslators?: boolean;
}
/**
 * Performs a pre-flight health check of Chrome Built-in AI (`LanguageModel` + `Translator`).
 * Safe to invoke in both browser and SSR contexts (returns `UNSUPPORTED` when outside Chrome).
 */
declare function checkChromeLocalAIStatus(options?: CheckChromeLocalAIStatusOptions): Promise<ChromeLocalAIStatus>;

interface ChromeTaskCatalogEntry {
    taskType: ChromeAITaskType;
    apiName: string;
    modelCategory: ChromeModelCategory;
    modelHint: string;
}
/**
 * Catalog mapping each Chrome Built-in AI Web API to its underlying on-device
 * foundation or Small Expert Model in Chrome.
 */
declare const CHROME_TASK_MODEL_CATALOG: Record<ChromeAITaskType, ChromeTaskCatalogEntry>;
interface CheckSystemHealthOptions {
    runtime?: ChromeAIRuntime;
    languageModelOptions?: LanguageModelAvailabilityOptions;
    translatorPair?: TranslatorLanguagePair;
    summarizerOptions?: Omit<SummarizerCreateOptions, 'signal' | 'monitor'>;
    writerOptions?: Omit<WriterCreateOptions, 'signal' | 'monitor'>;
    rewriterOptions?: Omit<RewriterCreateOptions, 'signal' | 'monitor'>;
    proofreaderOptions?: {
        expectedInputLanguages?: string[];
    };
    languageDetectorOptions?: {
        expectedInputLanguages?: string[];
    };
}
/**
 * Concurrently inspects all Chrome Built-in AI Web APIs (`LanguageModel`,
 * `Translator` for `vi <-> en`, `LanguageDetector`, `Summarizer`, `Writer`,
 * `Rewriter`, and `Proofreader`) and returns a comprehensive health report
 * including foundation vs Small Expert Model status and `LanguageModel.params()`.
 */
declare function checkSystemHealth(options?: CheckSystemHealthOptions): Promise<SystemHealthReport>;
interface EnsureModelReadyOptionsMap {
    'language-model': Omit<LanguageModelCreateOptions, 'monitor'>;
    translator: Omit<TranslatorCreateOptions, 'monitor'>;
    'language-detector': Omit<LanguageDetectorCreateOptions, 'monitor'>;
    summarizer: Omit<SummarizerCreateOptions, 'monitor'>;
    writer: Omit<WriterCreateOptions, 'monitor'>;
    rewriter: Omit<RewriterCreateOptions, 'monitor'>;
    proofreader: Omit<ProofreaderCreateOptions, 'monitor'>;
}
type EnsureModelProgressCallback = (percent: number, event: DownloadProgressEvent) => void;
interface EnsureModelExtraOptions {
    runtime?: ChromeAIRuntime;
    signal?: AbortSignal;
}
declare function ensureModelReady<T extends ChromeAITaskType>(taskType: T, options?: Partial<EnsureModelReadyOptionsMap[T]> & EnsureModelExtraOptions, onProgress?: EnsureModelProgressCallback): Promise<'available'>;

interface HighLevelTaskOptions {
    runtime?: ChromeAIRuntime;
    sessionPool?: ChromeAISessionPool;
    signal?: AbortSignal;
    /** Automatically trigger download when status is `downloadable` (default: false — requires user activation). */
    autoDownload?: boolean;
    onDownloadProgress?: (percent: number, event: DownloadProgressEvent) => void;
}
interface GenerateTextOptions extends ChromeLocalPromptOptions, HighLevelTaskOptions {
}
interface StreamTextOptions extends GenerateTextOptions {
    /**
     * Controls how Vietnamese (`vi`) streaming behaves:
     * - `'sentence'`: translates completed English sentences/paragraphs as they arrive
     * - `'full'` (default): translates the complete English output at the end for best accuracy
     */
    viStreamMode?: 'full' | 'sentence';
}
type StreamTextChunkHandler = (delta: string, meta: ChromeLocalStreamChunk) => void;
/**
 * Generates text using Chrome Built-in AI (`LanguageModel`), automatically applying
 * the `vi -> en -> LanguageModel -> en -> vi` pipeline when `outputLanguage === 'vi'`
 * (or Vietnamese is auto-detected) and calling `LanguageModel` directly for `en`, `ja`,
 * `es`, `fr`, and `de`.
 */
declare function generateText(prompt: string, options?: GenerateTextOptions): Promise<ChromeLocalPromptResult>;
/**
 * Streams text from Chrome Built-in AI (`LanguageModel`), calling `onChunk` for each
 * emitted delta and returning the full concatenated output string.
 */
declare function streamText(prompt: string, options?: StreamTextOptions, onChunk?: StreamTextChunkHandler): Promise<string>;
interface ExtractJSONOptions<T = unknown> extends HighLevelTaskOptions {
    /** Optional JSON Schema passed to `LanguageModelSession.prompt(..., { responseConstraint })`. */
    responseSchema?: Record<string, unknown>;
    /** Optional validator/transformer applied to the parsed JSON object. */
    validate?: (value: unknown) => T;
    temperature?: number;
    topK?: number;
}
/**
 * Extracts structured JSON of type `T` from unstructured text using Gemini Nano.
 * Uses Chrome's native `responseConstraint` JSON Schema when `options.responseSchema`
 * is provided (falling back automatically if the runtime rejects `responseConstraint`).
 */
declare function extractJSON<T = Record<string, unknown>>(text: string, schemaDescription: string, options?: ExtractJSONOptions<T>): Promise<T>;
interface TranslateObjectProgress {
    completed: number;
    total: number;
    percent: number;
    path: string;
}
interface TranslateObjectOptions extends HighLevelTaskOptions {
    /** Custom regex list for placeholders to preserve verbatim. */
    placeholderPatterns?: RegExp[];
}
/**
 * Recursively translates all non-empty string values in a JSON/i18n object
 * from `sourceLang` to `targetLang`, preserving placeholders (`{name}`, `{{count}}`,
 * `${val}`, `%s`) and skipping empty strings and non-string primitives.
 */
declare function translateObject<T>(jsonObj: T, sourceLang: string, targetLang: string, onProgress?: (progress: TranslateObjectProgress) => void, options?: TranslateObjectOptions): Promise<T>;
interface SummarizeOptions extends Omit<SummarizerCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
    context?: string;
}
/** Summarizes text using Chrome's `Summarizer` API (`summarizer_small_expert_model`). */
declare function summarize(text: string, options?: SummarizeOptions): Promise<string>;
interface WriteOptions extends Omit<WriterCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
    context?: string;
}
/** Drafts text using Chrome's `Writer` API. */
declare function write(prompt: string, options?: WriteOptions): Promise<string>;
interface RewriteOptions extends Omit<RewriterCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
    context?: string;
}
/** Rewrites text with a target tone/format/length using Chrome's `Rewriter` API. */
declare function rewrite(text: string, toneOrOptions?: RewriterTone | RewriteOptions): Promise<string>;
interface ProofreadOptions extends Omit<ProofreaderCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
}
/** Proofreads text for grammar/spelling using Chrome's `Proofreader` API (`proofreader_small_expert_model`). */
declare function proofread(text: string, options?: ProofreadOptions): Promise<ProofreadResult>;
interface DetectLanguageOptions extends Omit<LanguageDetectorCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
}
/** Detects the language(s) of input text using Chrome's `LanguageDetector` API. */
declare function detectLanguage(text: string, options?: DetectLanguageOptions): Promise<LanguageDetectionResult[]>;

interface MultiProviderChatOptions {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    timeoutMs?: number;
    signal?: AbortSignal;
    outputLanguage?: ChromeAILanguageCode;
}
interface ChromeLocalAIAdapterOptions extends ChromeLocalAIClientOptions {
    /** Optional fallback provider (e.g. OpenAI / Gemini Cloud / Claude) when Chrome Built-in AI is unavailable. */
    fallback?: CompatibleAIClientLike;
    fallbackModel?: string;
    onFallback?: (reason: string, error: ChromeAIError) => void;
}
/**
 * Standardized multi-provider adapter (`id: 'chrome-local'`, `requiresApiKey: false`)
 * that plugs cleanly into any multi-provider registry or orchestrator alongside
 * cloud providers (OpenAI, Gemini Cloud, Anthropic).
 */
declare class ChromeLocalAIAdapter {
    readonly id: "chrome-local";
    readonly providerKey: "chrome_local";
    readonly name = "Chrome Built-in AI (Gemini Nano - Local)";
    readonly requiresApiKey: false;
    private readonly localClient;
    private readonly fallback?;
    private readonly fallbackModel?;
    private readonly onFallback?;
    constructor(options?: ChromeLocalAIAdapterOptions);
    isAvailable(requireVietnamesePipeline?: boolean): Promise<boolean>;
    checkHealth(options?: CheckSystemHealthOptions): Promise<SystemHealthReport>;
    private shouldUseFallback;
    chat(messages: CompatibleAIMessage[], options?: MultiProviderChatOptions): Promise<CompatibleChatResult>;
    streamChat(messages: CompatibleAIMessage[], options?: MultiProviderChatOptions, onChunk?: (chunk: CompatibleStreamChunk) => void): Promise<string>;
    dispose(): void;
}
declare function createChromeLocalAIAdapter(options?: ChromeLocalAIAdapterOptions): ChromeLocalAIAdapter;

export { CHROME_TASK_MODEL_CATALOG, type CheckChromeLocalAIStatusOptions, type CheckSystemHealthOptions, ChromeAIAvailability, ChromeAIError, ChromeAILanguageCode, ChromeAIRuntime, ChromeAISessionPool, ChromeAITaskType, ChromeLocalAIAdapter, type ChromeLocalAIAdapterOptions, ChromeLocalAIClientOptions, ChromeLocalAIStatus, ChromeLocalPromptOptions, ChromeLocalPromptResult, ChromeLocalStreamChunk, ChromeModelCategory, type ChromeTaskCatalogEntry, CompatibleAIClientLike, CompatibleAIMessage, CompatibleChatResult, CompatibleStreamChunk, DEFAULT_FALLBACK_HINT, DEFAULT_LANGUAGE_MODEL_OPTIONS, type DetectLanguageOptions, DownloadProgressEvent, type EnsureModelExtraOptions, type EnsureModelProgressCallback, type EnsureModelReadyOptionsMap, type ExtractJSONOptions, type GenerateTextOptions, type HighLevelTaskOptions, LanguageDetectionResult, LanguageDetectorCreateOptions, LanguageModelAvailabilityOptions, LanguageModelCreateOptions, type MultiProviderChatOptions, type ProofreadOptions, ProofreadResult, ProofreaderCreateOptions, type RewriteOptions, RewriterCreateOptions, RewriterTone, type StreamTextChunkHandler, type StreamTextOptions, type SummarizeOptions, SummarizerCreateOptions, SystemHealthReport, type TranslateObjectOptions, type TranslateObjectProgress, TranslatorCreateOptions, TranslatorLanguagePair, type WriteOptions, WriterCreateOptions, checkChromeLocalAIStatus, checkSystemHealth, createChromeLocalAIAdapter, detectLanguage, ensureModelReady, extractJSON, generateText, normalizeChromeAvailability, proofread, resolveChromeAIRuntime, rewrite, streamText, summarize, translateObject, write };
