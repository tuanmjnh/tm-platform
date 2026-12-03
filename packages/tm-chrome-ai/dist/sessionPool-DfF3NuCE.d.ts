/**
 * TypeScript definitions for Chrome Built-in AI Web APIs:
 * `LanguageModel`, `Translator`, `LanguageDetector`, `Summarizer`,
 * `Writer`, `Rewriter`, and `Proofreader`.
 *
 * Kept dependency-free and safe to import in both browser and SSR/Node contexts.
 */
type ChromeAIAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable';
type ChromeLocalOverallStatus = 'READY' | 'NEEDS_DOWNLOAD' | 'DOWNLOADING' | 'UNSUPPORTED';
type ChromeAILanguageCode = 'en' | 'ja' | 'es' | 'fr' | 'de' | 'vi' | (string & {});
type ChromeAIDirectLanguage = 'en' | 'ja' | 'es' | 'fr' | 'de';
declare const CHROME_AI_DIRECT_LANGUAGES: readonly ChromeAIDirectLanguage[];
interface DownloadProgressEvent {
    readonly loaded: number;
    readonly total?: number;
}
interface AICreateMonitor {
    addEventListener(type: 'downloadprogress', listener: (event: DownloadProgressEvent) => void, options?: boolean | {
        once?: boolean;
        signal?: AbortSignal;
    }): void;
    removeEventListener?(type: 'downloadprogress', listener: (event: DownloadProgressEvent) => void): void;
}
interface LanguageModelExpectedIO {
    type: 'text' | 'image' | 'audio';
    languages?: string[];
}
interface LanguageModelMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
interface LanguageModelParams {
    defaultTopK: number;
    maxTopK: number;
    defaultTemperature: number;
    maxTemperature: number;
}
interface LanguageModelAvailabilityOptions {
    expectedInputs?: LanguageModelExpectedIO[];
    expectedOutputs?: LanguageModelExpectedIO[];
}
interface LanguageModelCreateOptions extends LanguageModelAvailabilityOptions {
    initialPrompts?: LanguageModelMessage[];
    temperature?: number;
    topK?: number;
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface LanguageModelPromptOptions {
    signal?: AbortSignal;
    responseConstraint?: Record<string, unknown>;
}
interface LanguageModelSession {
    readonly inputUsage: number;
    readonly inputQuota: number;
    prompt(input: string | LanguageModelMessage[], options?: LanguageModelPromptOptions): Promise<string>;
    promptStreaming(input: string | LanguageModelMessage[], options?: LanguageModelPromptOptions): ReadableStream<string> | AsyncIterable<string>;
    clone(options?: {
        signal?: AbortSignal;
    }): Promise<LanguageModelSession>;
    measureInputUsage?(input: string | LanguageModelMessage[], options?: {
        signal?: AbortSignal;
    }): Promise<number>;
    destroy(): void;
}
interface LanguageModelAPI {
    availability(options?: LanguageModelAvailabilityOptions): Promise<ChromeAIAvailability>;
    create(options?: LanguageModelCreateOptions): Promise<LanguageModelSession>;
    params?(): Promise<LanguageModelParams>;
}
interface TranslatorLanguagePair {
    sourceLanguage: string;
    targetLanguage: string;
}
interface TranslatorCreateOptions extends TranslatorLanguagePair {
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface TranslatorInstance {
    translate(input: string, options?: {
        signal?: AbortSignal;
    }): Promise<string>;
    translateStreaming?(input: string, options?: {
        signal?: AbortSignal;
    }): ReadableStream<string> | AsyncIterable<string>;
    destroy?(): void;
}
interface TranslatorAPI {
    availability(options: TranslatorLanguagePair): Promise<ChromeAIAvailability>;
    create(options: TranslatorCreateOptions): Promise<TranslatorInstance>;
}
/** Injectable browser runtime for tests and custom environments. */
interface ChromeAIRuntime {
    LanguageModel?: LanguageModelAPI;
    Translator?: TranslatorAPI;
    LanguageDetector?: LanguageDetectorAPI;
    Summarizer?: SummarizerAPI;
    Writer?: WriterAPI;
    Rewriter?: RewriterAPI;
    Proofreader?: ProofreaderAPI;
}
interface LanguageDetectionResult {
    detectedLanguage: string;
    confidence: number;
}
interface LanguageDetectorCreateOptions {
    expectedInputLanguages?: string[];
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface LanguageDetectorInstance {
    detect(input: string, options?: {
        signal?: AbortSignal;
    }): Promise<LanguageDetectionResult[]>;
    destroy?(): void;
}
interface LanguageDetectorAPI {
    availability(options?: {
        expectedInputLanguages?: string[];
    }): Promise<ChromeAIAvailability>;
    create(options?: LanguageDetectorCreateOptions): Promise<LanguageDetectorInstance>;
}
type SummarizerType = 'key-points' | 'tldr' | 'teaser' | 'headline';
type SummarizerFormat = 'markdown' | 'plain-text';
type SummarizerLength = 'short' | 'medium' | 'long';
interface SummarizerCreateOptions {
    type?: SummarizerType;
    format?: SummarizerFormat;
    length?: SummarizerLength;
    sharedContext?: string;
    expectedInputLanguages?: string[];
    expectedContextLanguages?: string[];
    outputLanguage?: string;
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface SummarizerInstance {
    summarize(input: string, options?: {
        context?: string;
        signal?: AbortSignal;
    }): Promise<string>;
    summarizeStreaming?(input: string, options?: {
        context?: string;
        signal?: AbortSignal;
    }): ReadableStream<string> | AsyncIterable<string>;
    destroy?(): void;
}
interface SummarizerAPI {
    availability(options?: Omit<SummarizerCreateOptions, 'signal' | 'monitor'>): Promise<ChromeAIAvailability>;
    create(options?: SummarizerCreateOptions): Promise<SummarizerInstance>;
}
type WriterTone = 'formal' | 'neutral' | 'casual';
type WriterFormat = 'markdown' | 'plain-text';
type WriterLength = 'short' | 'medium' | 'long';
interface WriterCreateOptions {
    tone?: WriterTone;
    format?: WriterFormat;
    length?: WriterLength;
    sharedContext?: string;
    expectedInputLanguages?: string[];
    expectedContextLanguages?: string[];
    outputLanguage?: string;
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface WriterInstance {
    write(prompt: string, options?: {
        context?: string;
        signal?: AbortSignal;
    }): Promise<string>;
    writeStreaming?(prompt: string, options?: {
        context?: string;
        signal?: AbortSignal;
    }): ReadableStream<string> | AsyncIterable<string>;
    destroy?(): void;
}
interface WriterAPI {
    availability(options?: Omit<WriterCreateOptions, 'signal' | 'monitor'>): Promise<ChromeAIAvailability>;
    create(options?: WriterCreateOptions): Promise<WriterInstance>;
}
type RewriterTone = 'more-formal' | 'as-is' | 'more-casual';
type RewriterFormat = 'as-is' | 'markdown' | 'plain-text';
type RewriterLength = 'shorter' | 'as-is' | 'longer';
interface RewriterCreateOptions {
    tone?: RewriterTone;
    format?: RewriterFormat;
    length?: RewriterLength;
    sharedContext?: string;
    expectedInputLanguages?: string[];
    expectedContextLanguages?: string[];
    outputLanguage?: string;
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface RewriterInstance {
    rewrite(input: string, options?: {
        context?: string;
        signal?: AbortSignal;
    }): Promise<string>;
    rewriteStreaming?(input: string, options?: {
        context?: string;
        signal?: AbortSignal;
    }): ReadableStream<string> | AsyncIterable<string>;
    destroy?(): void;
}
interface RewriterAPI {
    availability(options?: Omit<RewriterCreateOptions, 'signal' | 'monitor'>): Promise<ChromeAIAvailability>;
    create(options?: RewriterCreateOptions): Promise<RewriterInstance>;
}
interface ProofreadCorrection {
    startIndex: number;
    endIndex: number;
    correction?: string;
    types?: string[];
    explanation?: string;
}
interface ProofreadResult {
    correctedInput: string;
    corrections: ProofreadCorrection[];
}
interface ProofreaderCreateOptions {
    expectedInputLanguages?: string[];
    signal?: AbortSignal;
    monitor?: (monitor: AICreateMonitor) => void;
}
interface ProofreaderInstance {
    proofread(input: string, options?: {
        signal?: AbortSignal;
    }): Promise<ProofreadResult>;
    destroy?(): void;
}
interface ProofreaderAPI {
    availability(options?: {
        expectedInputLanguages?: string[];
    }): Promise<ChromeAIAvailability>;
    create(options?: ProofreaderCreateOptions): Promise<ProofreaderInstance>;
}
type ChromeAITaskType = 'language-model' | 'translator' | 'language-detector' | 'summarizer' | 'writer' | 'rewriter' | 'proofreader';
type ChromeModelCategory = 'foundation' | 'small-expert';
interface TaskHealthStatus {
    taskType: ChromeAITaskType;
    apiName: string;
    supported: boolean;
    availability: ChromeAIAvailability;
    ready: boolean;
    needsDownload: boolean;
    downloading: boolean;
    modelCategory: ChromeModelCategory;
    /** Underlying Chrome model family hint (e.g. `nano_v3`, `summarizer_small_expert_model`). */
    modelHint: string;
}
interface SystemHealthReport {
    checkedAt: string;
    overallStatus: ChromeLocalOverallStatus;
    browserSupported: boolean;
    canRunPromptOffline: boolean;
    supportsVietnamesePipeline: boolean;
    languageModelParams: LanguageModelParams | null;
    translatorPairs: {
        viToEn: ChromeAIAvailability;
        enToVi: ChromeAIAvailability;
    };
    tasks: Record<ChromeAITaskType, TaskHealthStatus>;
    readyTasks: ChromeAITaskType[];
    downloadableTasks: ChromeAITaskType[];
    downloadingTasks: ChromeAITaskType[];
    unavailableTasks: ChromeAITaskType[];
    unsupportedApis: ChromeAITaskType[];
    reason?: string;
    fallbackHint?: string;
}
interface ChromeLocalAIStatus {
    overallStatus: ChromeLocalOverallStatus;
    browserSupported: boolean;
    hasLanguageModelAPI: boolean;
    hasTranslatorAPI: boolean;
    canRunOffline: boolean;
    supportsVietnamesePipeline: boolean;
    components: {
        languageModel: ChromeAIAvailability;
        translatorViToEn: ChromeAIAvailability;
        translatorEnToVi: ChromeAIAvailability;
    };
    params: LanguageModelParams | null;
    reason?: string;
    fallbackHint?: string;
    checkedAt: string;
}
type ChromeAIDownloadStage = 'translator-vi-en' | 'translator-en-vi' | 'language-model';
interface ChromeAIDownloadProgress {
    stage: ChromeAIDownloadStage;
    /** Progress for the current stage in [0, 1]. */
    loaded: number;
    /** Percentage [0..100] for the current stage. */
    percent: number;
    /** Overall normalized progress [0..1] across all pending stages. */
    overallLoaded: number;
    /** Overall percentage [0..100] across all pending stages. */
    overallPercent: number;
    label: string;
}
type ChromeExtensionSurface = 'popup' | 'side-panel' | 'options' | 'offscreen' | 'service-worker' | 'web-tab' | 'unknown';
declare global {
    var LanguageModel: LanguageModelAPI | undefined;
    var Translator: TranslatorAPI | undefined;
    var LanguageDetector: LanguageDetectorAPI | undefined;
    var Summarizer: SummarizerAPI | undefined;
    var Writer: WriterAPI | undefined;
    var Rewriter: RewriterAPI | undefined;
    var Proofreader: ProofreaderAPI | undefined;
}

interface PooledSessionConfig {
    systemPrompt?: string;
    initialPrompts?: LanguageModelMessage[];
    temperature?: number;
    topK?: number;
    expectedInputs?: LanguageModelExpectedIO[];
    expectedOutputs?: LanguageModelExpectedIO[];
}
interface SessionPoolStats {
    languageModelSessions: number;
    translatorInstances: number;
    keys: string[];
}
declare function buildSessionPoolKey(config?: PooledSessionConfig): string;
declare function buildCreateOptions(config: PooledSessionConfig): LanguageModelCreateOptions;
/**
 * Truncates text so it fits safely within the available context quota while
 * preserving the beginning and a short tail note.
 */
declare function truncateTextToFitChars(text: string, maxChars: number): string;
/**
 * Estimates/measures input usage against `session.inputQuota - session.inputUsage`
 * and truncates the prompt if it would overflow Gemini Nano's context window.
 */
declare function fitPromptToSessionQuota(session: LanguageModelSession, prompt: string, options?: {
    reserveOutputTokens?: number;
    signal?: AbortSignal;
}): Promise<{
    prompt: string;
    truncated: boolean;
    estimatedTokens: number;
    remainingQuota: number;
}>;
/**
 * Manages singleton/pooled `LanguageModelSession` and `TranslatorInstance` objects
 * keyed by configuration so model weights are not reloaded unnecessarily.
 */
declare class ChromeAISessionPool {
    private readonly sessions;
    private readonly pendingSessions;
    private readonly translators;
    private readonly pendingTranslators;
    private readonly runtime?;
    constructor(options?: {
        runtime?: ChromeAIRuntime;
    });
    private getRuntime;
    acquireBaseSession(config?: PooledSessionConfig, options?: {
        signal?: AbortSignal;
        runtime?: ChromeAIRuntime;
        forceRecreate?: boolean;
    }): Promise<LanguageModelSession>;
    /**
     * Acquires an isolated session via `baseSession.clone()`, preserving systemPrompt
     * and weights without polluting the pooled base session's `inputUsage`.
     * Callers should call `cloned.destroy()` in a `finally` block when finished.
     */
    cloneSession(config?: PooledSessionConfig, options?: {
        signal?: AbortSignal;
        runtime?: ChromeAIRuntime;
        forceRecreate?: boolean;
    }): Promise<LanguageModelSession>;
    acquireTranslator(sourceLanguage: string, targetLanguage: string, options?: {
        signal?: AbortSignal;
        runtime?: ChromeAIRuntime;
    }): Promise<TranslatorInstance>;
    destroySession(config?: PooledSessionConfig): boolean;
    private destroySessionByKey;
    destroyAll(): void;
    getStats(): SessionPoolStats;
}
/** Module-level singleton session pool shared across calls unless isolated. */
declare const defaultChromeAISessionPool: ChromeAISessionPool;
/** Convenience alias to destroy all sessions & translators in the default pool. */
declare function disposeAll(): void;

export { type WriterAPI as $, type AICreateMonitor as A, type LanguageModelSession as B, type ChromeExtensionSurface as C, type DownloadProgressEvent as D, type PooledSessionConfig as E, type ProofreadCorrection as F, type ProofreaderAPI as G, type ProofreaderInstance as H, type RewriterAPI as I, type RewriterFormat as J, type RewriterInstance as K, type LanguageModelAvailabilityOptions as L, type RewriterLength as M, type SessionPoolStats as N, type SummarizerAPI as O, type ProofreaderCreateOptions as P, type SummarizerFormat as Q, type RewriterCreateOptions as R, type SummarizerCreateOptions as S, type TranslatorLanguagePair as T, type SummarizerInstance as U, type SummarizerLength as V, type WriterCreateOptions as W, type SummarizerType as X, type TaskHealthStatus as Y, type TranslatorAPI as Z, type TranslatorInstance as _, ChromeAISessionPool as a, type WriterFormat as a0, type WriterInstance as a1, type WriterLength as a2, type WriterTone as a3, buildCreateOptions as a4, buildSessionPoolKey as a5, defaultChromeAISessionPool as a6, disposeAll as a7, fitPromptToSessionQuota as a8, truncateTextToFitChars as a9, type ChromeLocalAIStatus as b, type ChromeAIRuntime as c, type ChromeAIAvailability as d, type ChromeAITaskType as e, type ChromeModelCategory as f, type LanguageModelCreateOptions as g, type TranslatorCreateOptions as h, type LanguageDetectorCreateOptions as i, type SystemHealthReport as j, type LanguageDetectionResult as k, type ProofreadResult as l, type RewriterTone as m, type ChromeAILanguageCode as n, CHROME_AI_DIRECT_LANGUAGES as o, type ChromeAIDirectLanguage as p, type ChromeAIDownloadProgress as q, type ChromeAIDownloadStage as r, type ChromeLocalOverallStatus as s, type LanguageDetectorAPI as t, type LanguageDetectorInstance as u, type LanguageModelAPI as v, type LanguageModelExpectedIO as w, type LanguageModelMessage as x, type LanguageModelParams as y, type LanguageModelPromptOptions as z };
