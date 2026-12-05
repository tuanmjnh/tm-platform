import { c as ChromeAIRuntime, L as LanguageModelAvailabilityOptions, b as ChromeLocalAIStatus, d as ChromeAIAvailability, S as SystemReservedModelInfo, e as ChromeAITaskType, f as ChromeModelCategory, T as TranslatorLanguagePair, g as SummarizerCreateOptions, W as WriterCreateOptions, R as RewriterCreateOptions, D as DownloadProgressEvent, h as LanguageModelCreateOptions, i as TranslatorCreateOptions, j as LanguageDetectorCreateOptions, P as ProofreaderCreateOptions, k as SystemHealthReport, M as ModelStatusEntry, A as AllModelsStatusReport, a as ChromeAISessionPool, l as LanguageDetectionResult, m as ProofreadResult, n as RewriterTone, o as ChromeAILanguageCode } from './sessionPool-D4BgqxeY.cjs';
export { p as AICreateMonitor, q as CHROME_AI_DIRECT_LANGUAGES, r as ChromeAIDirectLanguage, s as ChromeAIDownloadProgress, t as ChromeAIDownloadStage, C as ChromeExtensionSurface, u as ChromeLocalOverallStatus, v as LanguageDetectorAPI, w as LanguageDetectorInstance, x as LanguageModelAPI, y as LanguageModelExpectedIO, z as LanguageModelMessage, B as LanguageModelParams, E as LanguageModelPromptOptions, F as LanguageModelSession, G as PooledSessionConfig, H as ProofreadCorrection, I as ProofreaderAPI, J as ProofreaderInstance, K as RewriterAPI, N as RewriterFormat, O as RewriterInstance, Q as RewriterLength, U as SessionPoolStats, V as SummarizerAPI, X as SummarizerFormat, Y as SummarizerInstance, Z as SummarizerLength, _ as SummarizerType, $ as TaskHealthStatus, a0 as TranslatorAPI, a1 as TranslatorInstance, a2 as WriterAPI, a3 as WriterFormat, a4 as WriterInstance, a5 as WriterLength, a6 as WriterTone, a7 as buildCreateOptions, a8 as buildSessionPoolKey, a9 as defaultChromeAISessionPool, aa as disposeAll, ab as fitPromptToSessionQuota, ac as truncateTextToFitChars } from './sessionPool-D4BgqxeY.cjs';
import { C as ChromeLocalPromptOptions, a as ChromeLocalStreamChunk, b as ChromeLocalPromptResult, c as ChromeLocalAIClientOptions, d as CompatibleAIClientLike, e as ChromeAIError, f as CompatibleAIMessage, g as CompatibleChatResult, h as CompatibleStreamChunk } from './aiClient-D0Z3_Blv.cjs';
export { i as CHROME_AI_ERROR_CODES, j as ChromeAIErrorCode, k as ChromeAIErrorExtra, l as ChromeAIModelNotReadyError, m as ChromeAIUnsupportedError, n as ChromeLocalAIClient, o as ChromeLocalFallbackOptions, p as ChromeLocalPipelinePhase, q as ChromeLocalProvider, r as ChromeLocalProviderOptions, s as CompatibleAIUsage, t as CompatibleChatRequest, u as CompatibleModelListResult, v as createAIClientWithChromeLocalFallback, w as createChromeLocalAIClient, x as createChromeLocalProvider, y as isAbortError, z as isDirectLanguage, A as isQuotaExceededError, B as looksLikeVietnamese, D as toChromeAIError } from './aiClient-D0Z3_Blv.cjs';
export { D as DownloadChromeLocalModelsOptions, d as downloadChromeLocalModels } from './downloader-DHHUo4_L.cjs';

declare const DEFAULT_LANGUAGE_MODEL_OPTIONS: LanguageModelAvailabilityOptions;
declare const DEFAULT_FALLBACK_HINT = "Switch to a configured API-key provider (OpenAI, Gemini Cloud, Anthropic) or local Ollama.";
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
    internalModelName: string;
    modelCategory: Exclude<ChromeModelCategory, 'system-reserved'>;
    estimatedSize: string;
    purpose: string;
    modelHint: string;
    supportedLanguages: readonly string[];
}
/**
 * Full inventory mapping each Chrome Built-in AI Web API to its underlying
 * on-device model (`nano_v3_cpu_model`, `summarizer_small_expert_model`,
 * `proofreader_small_expert_model`, `laya_en_wint8 / laya_ml_wint8`, `TranslateKit`).
 */
declare const CHROME_TASK_MODEL_CATALOG: Record<ChromeAITaskType, ChromeTaskCatalogEntry>;
/**
 * Chrome internal models reserved for browser features (not exposed as public Web APIs).
 */
declare const CHROME_SYSTEM_RESERVED_MODELS: readonly SystemReservedModelInfo[];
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
 * Concurrently inspects all 7 Chrome Built-in AI Web APIs (`LanguageModel`,
 * `Translator` for `vi <-> en`, `LanguageDetector`, `Summarizer`, `Writer`,
 * `Rewriter`, and `Proofreader`) and returns a comprehensive health report
 * including foundation vs Small Expert Model metadata and `LanguageModel.params()`.
 */
declare function checkSystemHealth(options?: CheckSystemHealthOptions): Promise<SystemHealthReport>;
/**
 * Returns structured status entries for all 7 developer-accessible Chrome Built-in AI
 * models plus system-reserved models (`gemma4_cpu_model`), complete with internal
 * model names, estimated footprints, and usage guidance.
 */
declare function getAllModelsStatus(options?: CheckSystemHealthOptions): Promise<AllModelsStatusReport>;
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
/**
 * Ensures the model for a specific `taskType` (foundation `language-model` ~4GB or
 * a lightweight Small Expert Model such as `summarizer`, `proofreader`, `translator`,
 * `writer`, `rewriter`, or `language-detector`) is downloaded and ready.
 *
 * Emits `0 -> 100` progress via `onProgress`, and immediately destroys the temporary
 * creation instance in `finally` to release RAM/VRAM.
 */
declare function ensureModelReady<T extends ChromeAITaskType>(taskType: T, options?: Partial<EnsureModelReadyOptionsMap[T]> & EnsureModelExtraOptions, onProgress?: EnsureModelProgressCallback): Promise<'available'>;
/**
 * Downloads a single model selectively by `modelId` (e.g. `'summarizer'` or `'translator'`
 * taking a few seconds for ~30-80MB) without forcing a 4GB `language-model` download.
 * Must be triggered from a user gesture (click) when running in Chrome.
 */
declare function downloadModelById<T extends ChromeAITaskType>(modelId: T, options?: Partial<EnsureModelReadyOptionsMap[T]> & EnsureModelExtraOptions, onProgress?: EnsureModelProgressCallback): Promise<ModelStatusEntry>;

type TaskDownloadProgressHandler = (percent: number, event: DownloadProgressEvent) => void;
interface HighLevelTaskOptions {
    runtime?: ChromeAIRuntime;
    sessionPool?: ChromeAISessionPool;
    signal?: AbortSignal;
    /** Automatically trigger download when status is `downloadable` (default: false — requires user activation). */
    autoDownload?: boolean;
    onDownloadProgress?: TaskDownloadProgressHandler;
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
type SimpleStreamChunkHandler = (delta: string) => void;
/**
 * Generates free-form text using Gemini Nano (`nano_v3_cpu_model`, ~4 GB).
 *
 * - Best languages: `en`, `ja`, `es`, `fr`, `de` (native) and `vi` (automatic 2-API `vi <-> en` pipeline).
 * - When to use: open-ended chat, ideation, post drafting, reasoning, and classification.
 *   Prefer `summarizeText` / `proofreadText` / `translateText` for specialized tasks.
 */
declare function generateText(prompt: string, options?: GenerateTextOptions): Promise<ChromeLocalPromptResult>;
/**
 * Streams text incrementally from Gemini Nano (`nano_v3_cpu_model`, ~4 GB).
 *
 * - Best languages: `en`, `ja`, `es`, `fr`, `de` (native chunk streaming) and `vi` (`'full'` or `'sentence'` streaming).
 * - When to use: live typing UI for open-ended responses.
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
 * Extracts structured JSON of type `T` from unstructured text using Gemini Nano
 * (`nano_v3_cpu_model`, ~4 GB). Uses native `responseConstraint` JSON Schema when
 * `options.responseSchema` is provided and falls back cleanly if unsupported.
 *
 * - Best languages: `en` (or any input when schema keys are English).
 * - When to use: parsing contacts, entities, metadata, or structured forms from messy text.
 */
declare function extractJSON<T = Record<string, unknown>>(text: string, schemaDescription: string, options?: ExtractJSONOptions<T>): Promise<T>;
interface TranslateTextOptions extends HighLevelTaskOptions {
    /** Keep Translator instance cached in pool after call (default: false -> destroy immediately). */
    reuseSession?: boolean;
}
/**
 * Translates plain text directly using Chrome's `Translator` API (`TranslateKit`, ~30-50 MB / pair).
 *
 * - Best languages: `vi`, `en`, `ja`, `es`, `fr`, `de`, `ko`, `zh`, etc.
 * - When to use: direct translation without loading the 4 GB `LanguageModel`.
 */
declare function translateText(text: string, sourceLang: string, targetLang: string, onProgressOrOptions?: TaskDownloadProgressHandler | TranslateTextOptions, maybeOptions?: TranslateTextOptions): Promise<string>;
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
 * Recursively translates all non-empty string values in an i18n JSON object
 * from `sourceLang` to `targetLang` using `Translator` (`TranslateKit`, ~30-50 MB / pair).
 * Preserves `{var}`, `{{var}}`, `${var}`, and `%s` placeholders and skips empty strings.
 *
 * - Best languages: `vi`, `en`, `ja`, `es`, `fr`, `de`, etc.
 * - When to use: localizing i18n JSON files or nested config dictionaries offline.
 */
declare function translateJSON<T>(jsonObj: T, sourceLang: string, targetLang: string, onProgress?: (progress: TranslateObjectProgress) => void, options?: TranslateObjectOptions): Promise<T>;
/** Alias of `translateJSON` for backward compatibility. */
declare const translateObject: typeof translateJSON;
interface SummarizeOptions extends Omit<SummarizerCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
    context?: string;
}
/**
 * Summarizes text using Chrome's `Summarizer` API (`summarizer_small_expert_model`, ~30-80 MB).
 *
 * - Best languages: `en`, `ja`, `es`.
 * - When to use: summarizing articles, web pages, emails, or comments into `key-points`,
 *   `tldr`, `teaser`, or `headline`. Much lighter and faster than 4 GB `LanguageModel`.
 */
declare function summarizeText(text: string, options?: SummarizeOptions, onProgress?: TaskDownloadProgressHandler): Promise<string>;
/** Alias of `summarizeText` for concise usage. */
declare const summarize: typeof summarizeText;
/**
 * Streams a summary chunk-by-chunk using Chrome's `Summarizer` API (`summarizer_small_expert_model`).
 * Falls back to yielding the single `summarize()` result if the browser lacks `summarizeStreaming`.
 */
declare function summarizeStreaming(text: string, options?: SummarizeOptions, onChunk?: SimpleStreamChunkHandler, onProgress?: TaskDownloadProgressHandler): AsyncGenerator<string>;
interface WriteOptions extends Omit<WriterCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
    context?: string;
}
/**
 * Drafts new content using Chrome's `Writer` API (`laya_en_wint8` / `laya_ml_wint8` LoRA adapters).
 *
 * - Best languages: `en` (`laya_en_wint8`) and `ja` / `es` (`laya_ml_wint8`).
 * - When to use: fast structured drafting with explicit `tone`, `format`, and `length` controls.
 */
declare function writeDraft(prompt: string, options?: WriteOptions, onProgress?: TaskDownloadProgressHandler): Promise<string>;
/** Alias of `writeDraft`. */
declare const write: typeof writeDraft;
/**
 * Streams drafted text using Chrome's `Writer` API (`laya_en_wint8` / `laya_ml_wint8`).
 */
declare function writeStreaming(prompt: string, options?: WriteOptions, onChunk?: SimpleStreamChunkHandler, onProgress?: TaskDownloadProgressHandler): AsyncGenerator<string>;
interface RewriteOptions extends Omit<RewriterCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
    context?: string;
}
/**
 * Rewrites existing text with a target tone, format, or length using Chrome's `Rewriter` API
 * (`laya_en_wint8` / `laya_ml_wint8` LoRA adapters).
 *
 * - Best languages: `en` (`laya_en_wint8`) and `ja` / `es` (`laya_ml_wint8`).
 * - When to use: adjusting tone (`more-formal`, `more-casual`), condensing (`shorter`), or expanding (`longer`).
 */
declare function rewriteText(text: string, toneOrOptions?: RewriterTone | RewriteOptions, onProgress?: TaskDownloadProgressHandler): Promise<string>;
/** Alias of `rewriteText`. */
declare const rewrite: typeof rewriteText;
/**
 * Streams rewritten text using Chrome's `Rewriter` API (`laya_en_wint8` / `laya_ml_wint8`).
 */
declare function rewriteStreaming(text: string, toneOrOptions?: RewriterTone | RewriteOptions, onChunk?: SimpleStreamChunkHandler, onProgress?: TaskDownloadProgressHandler): AsyncGenerator<string>;
interface ProofreadOptions extends Omit<ProofreaderCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
}
/**
 * Checks spelling, grammar, and punctuation while preserving the author's original voice
 * using Chrome's `Proofreader` API (`proofreader_small_expert_model`, ~30-80 MB).
 *
 * - Best languages: `en`.
 * - When to use: inline proofreading inside text inputs/editors, returning both `correctedInput` and `corrections`.
 */
declare function proofreadText(text: string, options?: ProofreadOptions, onProgress?: TaskDownloadProgressHandler): Promise<ProofreadResult>;
/** Alias of `proofreadText`. */
declare const proofread: typeof proofreadText;
interface DetectLanguageOptions extends Omit<LanguageDetectorCreateOptions, 'signal' | 'monitor'>, HighLevelTaskOptions {
}
/**
 * Identifies the language(s) of input text using Chrome's `LanguageDetector` API
 * (`TranslateKit`, ~20-40 MB), returning ranked `{ detectedLanguage, confidence }` entries.
 *
 * - Best languages: all major languages including `vi`, `en`, `ja`, `es`, `fr`, `de`.
 * - When to use: auto-detecting user input language before routing to `Translator` or `LanguageModel`.
 */
declare function detectLanguage(text: string, options?: DetectLanguageOptions, onProgress?: TaskDownloadProgressHandler): Promise<LanguageDetectionResult[]>;

type SmartTaskKind = 'translate' | 'detect-language' | 'summarize' | 'write' | 'rewrite' | 'proofread' | 'generate' | 'extract-json';
interface SmartDispatchResult<T> {
    result: T;
    apiUsed: 'Translator' | 'LanguageDetector' | 'Summarizer' | 'Writer' | 'Rewriter' | 'Proofreader' | 'LanguageModel';
    modelUsed: string;
    fallbackUsed: boolean;
    latencyMs: number;
}
interface TaskDispatcherOptions {
    runtime?: ChromeAIRuntime;
    sessionPool?: ChromeAISessionPool;
    /** Allow falling back to 4GB `LanguageModel` when a Small Expert Model is unavailable (default: true). */
    allowLanguageModelFallback?: boolean;
    defaultOutputLanguage?: ChromeAILanguageCode;
}
/**
 * Smart task dispatcher (`smartRouter`) that automatically selects the lightest
 * optimal Chrome Built-in AI model for each task (`Translator`, `Summarizer`,
 * `Writer`, `Rewriter`, `Proofreader`, `LanguageDetector`) and falls back to
 * `LanguageModel` (Gemini Nano) when an expert model is unavailable.
 */
declare class TaskDispatcher {
    private readonly runtime?;
    private readonly sessionPool?;
    private readonly allowFallback;
    private readonly defaultOutputLanguage;
    constructor(options?: TaskDispatcherOptions);
    private baseOpts;
    /** Routes translation strictly to `Translator` (`TranslateKit`). */
    translate(text: string, sourceLang: string, targetLang: string, options?: TranslateTextOptions): Promise<SmartDispatchResult<string>>;
    /** Routes language detection to `LanguageDetector` (`TranslateKit`). */
    detectLanguage(text: string, options?: DetectLanguageOptions): Promise<SmartDispatchResult<LanguageDetectionResult[]>>;
    /**
     * Prefers `Summarizer` (`summarizer_small_expert_model`); automatically falls back
     * to `LanguageModel` (`nano_v3_cpu_model`) if unavailable.
     */
    summarize(text: string, options?: SummarizeOptions): Promise<SmartDispatchResult<string>>;
    /**
     * Prefers `Writer` (`laya_en_wint8 / laya_ml_wint8`); falls back to `LanguageModel`
     * if unavailable.
     */
    write(prompt: string, options?: WriteOptions): Promise<SmartDispatchResult<string>>;
    /**
     * Prefers `Rewriter` (`laya_en_wint8 / laya_ml_wint8`); falls back to `LanguageModel`
     * if unavailable.
     */
    rewrite(text: string, toneOrOptions?: RewriterTone | RewriteOptions): Promise<SmartDispatchResult<string>>;
    /**
     * Prefers `Proofreader` (`proofreader_small_expert_model`); falls back to
     * `LanguageModel` returning `{ correctedInput, corrections: [] }` if unavailable.
     */
    proofread(text: string, options?: ProofreadOptions): Promise<SmartDispatchResult<ProofreadResult>>;
    /** Routes free-form generation to `LanguageModel` (`nano_v3_cpu_model` + `vi <-> en` pipeline). */
    generate(prompt: string, options?: GenerateTextOptions): Promise<SmartDispatchResult<string>>;
    /** Routes structured JSON extraction to `LanguageModel` (`nano_v3_cpu_model`). */
    extractJSON<T = Record<string, unknown>>(text: string, schemaDescription: string, options?: ExtractJSONOptions<T>): Promise<SmartDispatchResult<T>>;
}
declare function createTaskDispatcher(options?: TaskDispatcherOptions): TaskDispatcher;
/** Default singleton smart router ready for 1-line task dispatch. */
declare const smartRouter: TaskDispatcher;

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

export { AllModelsStatusReport, CHROME_SYSTEM_RESERVED_MODELS, CHROME_TASK_MODEL_CATALOG, type CheckChromeLocalAIStatusOptions, type CheckSystemHealthOptions, ChromeAIAvailability, ChromeAIError, ChromeAILanguageCode, ChromeAIRuntime, ChromeAISessionPool, ChromeAITaskType, ChromeLocalAIAdapter, type ChromeLocalAIAdapterOptions, ChromeLocalAIClientOptions, ChromeLocalAIStatus, ChromeLocalPromptOptions, ChromeLocalPromptResult, ChromeLocalStreamChunk, ChromeModelCategory, type ChromeTaskCatalogEntry, CompatibleAIClientLike, CompatibleAIMessage, CompatibleChatResult, CompatibleStreamChunk, DEFAULT_FALLBACK_HINT, DEFAULT_LANGUAGE_MODEL_OPTIONS, type DetectLanguageOptions, DownloadProgressEvent, type EnsureModelExtraOptions, type EnsureModelProgressCallback, type EnsureModelReadyOptionsMap, type ExtractJSONOptions, type GenerateTextOptions, type HighLevelTaskOptions, LanguageDetectionResult, LanguageDetectorCreateOptions, LanguageModelAvailabilityOptions, LanguageModelCreateOptions, ModelStatusEntry, type MultiProviderChatOptions, type ProofreadOptions, ProofreadResult, ProofreaderCreateOptions, type RewriteOptions, RewriterCreateOptions, RewriterTone, type SimpleStreamChunkHandler, type SmartDispatchResult, type SmartTaskKind, type StreamTextChunkHandler, type StreamTextOptions, type SummarizeOptions, SummarizerCreateOptions, SystemHealthReport, SystemReservedModelInfo, TaskDispatcher, type TaskDispatcherOptions, type TaskDownloadProgressHandler, type TranslateObjectOptions, type TranslateObjectProgress, type TranslateTextOptions, TranslatorCreateOptions, TranslatorLanguagePair, type WriteOptions, WriterCreateOptions, checkChromeLocalAIStatus, checkSystemHealth, createChromeLocalAIAdapter, createTaskDispatcher, detectLanguage, downloadModelById, ensureModelReady, extractJSON, generateText, getAllModelsStatus, normalizeChromeAvailability, proofread, proofreadText, resolveChromeAIRuntime, rewrite, rewriteStreaming, rewriteText, smartRouter, streamText, summarize, summarizeStreaming, summarizeText, translateJSON, translateObject, translateText, write, writeDraft, writeStreaming };
