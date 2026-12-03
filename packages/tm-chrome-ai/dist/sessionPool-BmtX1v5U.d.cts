/**
 * TypeScript definitions for Chrome Built-in AI APIs (`LanguageModel` & `Translator`).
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

export { type AICreateMonitor as A, type ChromeExtensionSurface as C, type DownloadProgressEvent as D, type LanguageModelAvailabilityOptions as L, type PooledSessionConfig as P, type SessionPoolStats as S, type TranslatorAPI as T, ChromeAISessionPool as a, type ChromeLocalAIStatus as b, type ChromeAIRuntime as c, CHROME_AI_DIRECT_LANGUAGES as d, type ChromeAIAvailability as e, type ChromeAIDirectLanguage as f, type ChromeAIDownloadProgress as g, type ChromeAIDownloadStage as h, type ChromeAILanguageCode as i, type ChromeLocalOverallStatus as j, type LanguageModelAPI as k, type LanguageModelCreateOptions as l, type LanguageModelExpectedIO as m, type LanguageModelMessage as n, type LanguageModelParams as o, type LanguageModelPromptOptions as p, type LanguageModelSession as q, type TranslatorCreateOptions as r, type TranslatorInstance as s, type TranslatorLanguagePair as t, buildCreateOptions as u, buildSessionPoolKey as v, defaultChromeAISessionPool as w, fitPromptToSessionQuota as x, truncateTextToFitChars as y };
