import { c as ChromeAIRuntime, L as LanguageModelAvailabilityOptions, q as ChromeAIDownloadProgress, b as ChromeLocalAIStatus } from './sessionPool-DfF3NuCE.cjs';

interface DownloadChromeLocalModelsOptions {
    runtime?: ChromeAIRuntime;
    languageModelOptions?: LanguageModelAvailabilityOptions;
    includeVietnameseTranslators?: boolean;
    signal?: AbortSignal;
    onProgress?: (progress: ChromeAIDownloadProgress) => void;
    onStatusChange?: (status: ChromeLocalAIStatus) => void;
}
/**
 * Downloads missing Chrome Built-in AI components (`Translator` packs + `LanguageModel`)
 * with real-time `downloadprogress` reporting and immediate `.destroy()` cleanup of
 * temporary creation sessions to avoid holding VRAM/RAM.
 *
 * Must be invoked from a user gesture (click) when running in Chrome to satisfy
 * Chrome's User Activation requirement for model downloads.
 */
declare function downloadChromeLocalModels(options?: DownloadChromeLocalModelsOptions): Promise<ChromeLocalAIStatus>;

export { type DownloadChromeLocalModelsOptions as D, downloadChromeLocalModels as d };
