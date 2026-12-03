import { c as ChromeAIRuntime, L as LanguageModelAvailabilityOptions, b as ChromeLocalAIStatus } from './sessionPool-BmtX1v5U.cjs';
export { A as AICreateMonitor, d as CHROME_AI_DIRECT_LANGUAGES, e as ChromeAIAvailability, f as ChromeAIDirectLanguage, g as ChromeAIDownloadProgress, h as ChromeAIDownloadStage, i as ChromeAILanguageCode, a as ChromeAISessionPool, C as ChromeExtensionSurface, j as ChromeLocalOverallStatus, D as DownloadProgressEvent, k as LanguageModelAPI, l as LanguageModelCreateOptions, m as LanguageModelExpectedIO, n as LanguageModelMessage, o as LanguageModelParams, p as LanguageModelPromptOptions, q as LanguageModelSession, P as PooledSessionConfig, S as SessionPoolStats, T as TranslatorAPI, r as TranslatorCreateOptions, s as TranslatorInstance, t as TranslatorLanguagePair, u as buildCreateOptions, v as buildSessionPoolKey, w as defaultChromeAISessionPool, x as fitPromptToSessionQuota, y as truncateTextToFitChars } from './sessionPool-BmtX1v5U.cjs';
export { C as ChromeAIError, a as ChromeAIErrorCode, b as ChromeAIErrorExtra, c as ChromeLocalAIClient, d as ChromeLocalAIClientOptions, e as ChromeLocalFallbackOptions, f as ChromeLocalPipelinePhase, g as ChromeLocalPromptOptions, h as ChromeLocalPromptResult, i as ChromeLocalProvider, j as ChromeLocalProviderOptions, k as ChromeLocalStreamChunk, l as CompatibleAIClientLike, m as CompatibleAIMessage, n as CompatibleAIUsage, o as CompatibleChatRequest, p as CompatibleChatResult, q as CompatibleModelListResult, r as CompatibleStreamChunk, s as createAIClientWithChromeLocalFallback, t as createChromeLocalAIClient, u as createChromeLocalProvider, v as isAbortError, w as isDirectLanguage, x as isQuotaExceededError, y as looksLikeVietnamese, z as toChromeAIError } from './aiClient-Dknp0NMH.cjs';
export { D as DownloadChromeLocalModelsOptions, d as downloadChromeLocalModels } from './downloader-D14DoZdi.cjs';

declare const DEFAULT_LANGUAGE_MODEL_OPTIONS: LanguageModelAvailabilityOptions;
declare const DEFAULT_FALLBACK_HINT = "B\u1EA1n c\u00F3 th\u1EC3 chuy\u1EC3n sang provider d\u00F9ng API Key (OpenAI, Gemini Cloud, Anthropic...) ho\u1EB7c Ollama \u0111\u00E3 c\u1EA5u h\u00ECnh.";
declare function resolveChromeAIRuntime(custom?: ChromeAIRuntime): ChromeAIRuntime;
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

export { type CheckChromeLocalAIStatusOptions, ChromeAIRuntime, ChromeLocalAIStatus, DEFAULT_FALLBACK_HINT, DEFAULT_LANGUAGE_MODEL_OPTIONS, LanguageModelAvailabilityOptions, checkChromeLocalAIStatus, resolveChromeAIRuntime };
