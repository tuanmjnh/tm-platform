/**
 * TypeScript definitions for Chrome Built-in AI APIs (`LanguageModel` & `Translator`).
 *
 * Kept dependency-free and safe to import in both browser and SSR/Node contexts.
 */

export type ChromeAIAvailability =
  | 'available'
  | 'downloadable'
  | 'downloading'
  | 'unavailable'

export type ChromeLocalOverallStatus =
  | 'READY'
  | 'NEEDS_DOWNLOAD'
  | 'DOWNLOADING'
  | 'UNSUPPORTED'

export type ChromeAILanguageCode = 'en' | 'ja' | 'es' | 'fr' | 'de' | 'vi' | (string & {})

export type ChromeAIDirectLanguage = 'en' | 'ja' | 'es' | 'fr' | 'de'

export const CHROME_AI_DIRECT_LANGUAGES: readonly ChromeAIDirectLanguage[] = [
  'en',
  'ja',
  'es',
  'fr',
  'de'
] as const

export interface DownloadProgressEvent {
  readonly loaded: number
  readonly total?: number
}

export interface AICreateMonitor {
  addEventListener(
    type: 'downloadprogress',
    listener: (event: DownloadProgressEvent) => void,
    options?: boolean | { once?: boolean; signal?: AbortSignal }
  ): void
  removeEventListener?(
    type: 'downloadprogress',
    listener: (event: DownloadProgressEvent) => void
  ): void
}

export interface LanguageModelExpectedIO {
  type: 'text' | 'image' | 'audio'
  languages?: string[]
}

export interface LanguageModelMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LanguageModelParams {
  defaultTopK: number
  maxTopK: number
  defaultTemperature: number
  maxTemperature: number
}

export interface LanguageModelAvailabilityOptions {
  expectedInputs?: LanguageModelExpectedIO[]
  expectedOutputs?: LanguageModelExpectedIO[]
}

export interface LanguageModelCreateOptions extends LanguageModelAvailabilityOptions {
  initialPrompts?: LanguageModelMessage[]
  temperature?: number
  topK?: number
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface LanguageModelPromptOptions {
  signal?: AbortSignal
  responseConstraint?: Record<string, unknown>
}

export interface LanguageModelSession {
  readonly inputUsage: number
  readonly inputQuota: number
  prompt(input: string | LanguageModelMessage[], options?: LanguageModelPromptOptions): Promise<string>
  promptStreaming(
    input: string | LanguageModelMessage[],
    options?: LanguageModelPromptOptions
  ): ReadableStream<string> | AsyncIterable<string>
  clone(options?: { signal?: AbortSignal }): Promise<LanguageModelSession>
  measureInputUsage?(
    input: string | LanguageModelMessage[],
    options?: { signal?: AbortSignal }
  ): Promise<number>
  destroy(): void
}

export interface LanguageModelAPI {
  availability(options?: LanguageModelAvailabilityOptions): Promise<ChromeAIAvailability>
  create(options?: LanguageModelCreateOptions): Promise<LanguageModelSession>
  params?(): Promise<LanguageModelParams>
}

export interface TranslatorLanguagePair {
  sourceLanguage: string
  targetLanguage: string
}

export interface TranslatorCreateOptions extends TranslatorLanguagePair {
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface TranslatorInstance {
  translate(input: string, options?: { signal?: AbortSignal }): Promise<string>
  translateStreaming?(
    input: string,
    options?: { signal?: AbortSignal }
  ): ReadableStream<string> | AsyncIterable<string>
  destroy?(): void
}

export interface TranslatorAPI {
  availability(options: TranslatorLanguagePair): Promise<ChromeAIAvailability>
  create(options: TranslatorCreateOptions): Promise<TranslatorInstance>
}

/** Injectable browser runtime for tests and custom environments. */
export interface ChromeAIRuntime {
  LanguageModel?: LanguageModelAPI
  Translator?: TranslatorAPI
}

export interface ChromeLocalAIStatus {
  overallStatus: ChromeLocalOverallStatus
  browserSupported: boolean
  hasLanguageModelAPI: boolean
  hasTranslatorAPI: boolean
  canRunOffline: boolean
  supportsVietnamesePipeline: boolean
  components: {
    languageModel: ChromeAIAvailability
    translatorViToEn: ChromeAIAvailability
    translatorEnToVi: ChromeAIAvailability
  }
  params: LanguageModelParams | null
  reason?: string
  fallbackHint?: string
  checkedAt: string
}

export type ChromeAIDownloadStage =
  | 'translator-vi-en'
  | 'translator-en-vi'
  | 'language-model'

export interface ChromeAIDownloadProgress {
  stage: ChromeAIDownloadStage
  /** Progress for the current stage in [0, 1]. */
  loaded: number
  /** Percentage [0..100] for the current stage. */
  percent: number
  /** Overall normalized progress [0..1] across all pending stages. */
  overallLoaded: number
  /** Overall percentage [0..100] across all pending stages. */
  overallPercent: number
  label: string
}

export type ChromeExtensionSurface =
  | 'popup'
  | 'side-panel'
  | 'options'
  | 'offscreen'
  | 'service-worker'
  | 'web-tab'
  | 'unknown'

declare global {
  // eslint-disable-next-line no-var
  var LanguageModel: LanguageModelAPI | undefined
  // eslint-disable-next-line no-var
  var Translator: TranslatorAPI | undefined
}
