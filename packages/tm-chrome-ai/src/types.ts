/**
 * TypeScript definitions for Chrome Built-in AI Web APIs:
 * `LanguageModel`, `Translator`, `LanguageDetector`, `Summarizer`,
 * `Writer`, `Rewriter`, and `Proofreader`.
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
  LanguageDetector?: LanguageDetectorAPI
  Summarizer?: SummarizerAPI
  Writer?: WriterAPI
  Rewriter?: RewriterAPI
  Proofreader?: ProofreaderAPI
}

// ---------------------------------------------------------------------------
// LanguageDetector API
// ---------------------------------------------------------------------------

export interface LanguageDetectionResult {
  detectedLanguage: string
  confidence: number
}

export interface LanguageDetectorCreateOptions {
  expectedInputLanguages?: string[]
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface LanguageDetectorInstance {
  detect(input: string, options?: { signal?: AbortSignal }): Promise<LanguageDetectionResult[]>
  destroy?(): void
}

export interface LanguageDetectorAPI {
  availability(options?: { expectedInputLanguages?: string[] }): Promise<ChromeAIAvailability>
  create(options?: LanguageDetectorCreateOptions): Promise<LanguageDetectorInstance>
}

// ---------------------------------------------------------------------------
// Summarizer API (uses `summarizer_small_expert_model` in Chrome)
// ---------------------------------------------------------------------------

export type SummarizerType = 'key-points' | 'tldr' | 'teaser' | 'headline'
export type SummarizerFormat = 'markdown' | 'plain-text'
export type SummarizerLength = 'short' | 'medium' | 'long'

export interface SummarizerCreateOptions {
  type?: SummarizerType
  format?: SummarizerFormat
  length?: SummarizerLength
  sharedContext?: string
  expectedInputLanguages?: string[]
  expectedContextLanguages?: string[]
  outputLanguage?: string
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface SummarizerInstance {
  summarize(input: string, options?: { context?: string; signal?: AbortSignal }): Promise<string>
  summarizeStreaming?(
    input: string,
    options?: { context?: string; signal?: AbortSignal }
  ): ReadableStream<string> | AsyncIterable<string>
  destroy?(): void
}

export interface SummarizerAPI {
  availability(options?: Omit<SummarizerCreateOptions, 'signal' | 'monitor'>): Promise<ChromeAIAvailability>
  create(options?: SummarizerCreateOptions): Promise<SummarizerInstance>
}

// ---------------------------------------------------------------------------
// Writer API
// ---------------------------------------------------------------------------

export type WriterTone = 'formal' | 'neutral' | 'casual'
export type WriterFormat = 'markdown' | 'plain-text'
export type WriterLength = 'short' | 'medium' | 'long'

export interface WriterCreateOptions {
  tone?: WriterTone
  format?: WriterFormat
  length?: WriterLength
  sharedContext?: string
  expectedInputLanguages?: string[]
  expectedContextLanguages?: string[]
  outputLanguage?: string
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface WriterInstance {
  write(prompt: string, options?: { context?: string; signal?: AbortSignal }): Promise<string>
  writeStreaming?(
    prompt: string,
    options?: { context?: string; signal?: AbortSignal }
  ): ReadableStream<string> | AsyncIterable<string>
  destroy?(): void
}

export interface WriterAPI {
  availability(options?: Omit<WriterCreateOptions, 'signal' | 'monitor'>): Promise<ChromeAIAvailability>
  create(options?: WriterCreateOptions): Promise<WriterInstance>
}

// ---------------------------------------------------------------------------
// Rewriter API
// ---------------------------------------------------------------------------

export type RewriterTone = 'more-formal' | 'as-is' | 'more-casual'
export type RewriterFormat = 'as-is' | 'markdown' | 'plain-text'
export type RewriterLength = 'shorter' | 'as-is' | 'longer'

export interface RewriterCreateOptions {
  tone?: RewriterTone
  format?: RewriterFormat
  length?: RewriterLength
  sharedContext?: string
  expectedInputLanguages?: string[]
  expectedContextLanguages?: string[]
  outputLanguage?: string
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface RewriterInstance {
  rewrite(input: string, options?: { context?: string; signal?: AbortSignal }): Promise<string>
  rewriteStreaming?(
    input: string,
    options?: { context?: string; signal?: AbortSignal }
  ): ReadableStream<string> | AsyncIterable<string>
  destroy?(): void
}

export interface RewriterAPI {
  availability(options?: Omit<RewriterCreateOptions, 'signal' | 'monitor'>): Promise<ChromeAIAvailability>
  create(options?: RewriterCreateOptions): Promise<RewriterInstance>
}

// ---------------------------------------------------------------------------
// Proofreader API (uses `proofreader_small_expert_model` in Chrome)
// ---------------------------------------------------------------------------

export interface ProofreadCorrection {
  startIndex: number
  endIndex: number
  correction?: string
  types?: string[]
  explanation?: string
}

export interface ProofreadResult {
  correctedInput: string
  corrections: ProofreadCorrection[]
}

export interface ProofreaderCreateOptions {
  expectedInputLanguages?: string[]
  signal?: AbortSignal
  monitor?: (monitor: AICreateMonitor) => void
}

export interface ProofreaderInstance {
  proofread(input: string, options?: { signal?: AbortSignal }): Promise<ProofreadResult>
  destroy?(): void
}

export interface ProofreaderAPI {
  availability(options?: { expectedInputLanguages?: string[] }): Promise<ChromeAIAvailability>
  create(options?: ProofreaderCreateOptions): Promise<ProofreaderInstance>
}

// ---------------------------------------------------------------------------
// Diagnostics & Task Catalog Types
// ---------------------------------------------------------------------------

export type ChromeAITaskType =
  | 'language-model'
  | 'translator'
  | 'language-detector'
  | 'summarizer'
  | 'writer'
  | 'rewriter'
  | 'proofreader'

export type ChromeModelCategory = 'foundation' | 'small-expert' | 'system-reserved'

export interface TaskHealthStatus {
  taskType: ChromeAITaskType
  apiName: string
  supported: boolean
  availability: ChromeAIAvailability
  ready: boolean
  needsDownload: boolean
  downloading: boolean
  modelCategory: ChromeModelCategory
  /** Underlying Chrome internal model name (e.g. `nano_v3_cpu_model`, `summarizer_small_expert_model`). */
  internalModelName: string
  /** Estimated disk/RAM footprint (e.g. `~4 GB`, `~30-80 MB`). */
  estimatedSize: string
  /** Guidance describing what this model is used for. */
  purpose: string
  /** Underlying Chrome model family hint. */
  modelHint: string
}

export interface ModelStatusEntry {
  id: ChromeAITaskType
  apiName: string
  internalModelName: string
  modelCategory: Exclude<ChromeModelCategory, 'system-reserved'>
  estimatedSize: string
  purpose: string
  supported: boolean
  status: ChromeAIAvailability
  ready: boolean
  needsDownload: boolean
  downloading: boolean
  supportedLanguages: readonly string[]
}

export interface SystemReservedModelInfo {
  id: 'gemma4_cpu_model'
  internalModelName: string
  apiName: string
  modelCategory: 'system-reserved'
  estimatedSize: string
  purpose: string
  publicApiAvailable: false
}

export interface AllModelsStatusReport {
  checkedAt: string
  overallStatus: ChromeLocalOverallStatus
  languageModelParams: LanguageModelParams | null
  translatorPairs: {
    viToEn: ChromeAIAvailability
    enToVi: ChromeAIAvailability
  }
  models: ModelStatusEntry[]
  byId: Record<ChromeAITaskType, ModelStatusEntry>
  systemModels: SystemReservedModelInfo[]
}

export interface SystemHealthReport {
  checkedAt: string
  overallStatus: ChromeLocalOverallStatus
  browserSupported: boolean
  canRunPromptOffline: boolean
  supportsVietnamesePipeline: boolean
  languageModelParams: LanguageModelParams | null
  translatorPairs: {
    viToEn: ChromeAIAvailability
    enToVi: ChromeAIAvailability
  }
  tasks: Record<ChromeAITaskType, TaskHealthStatus>
  readyTasks: ChromeAITaskType[]
  downloadableTasks: ChromeAITaskType[]
  downloadingTasks: ChromeAITaskType[]
  unavailableTasks: ChromeAITaskType[]
  unsupportedApis: ChromeAITaskType[]
  reason?: string
  fallbackHint?: string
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
  // eslint-disable-next-line no-var
  var LanguageDetector: LanguageDetectorAPI | undefined
  // eslint-disable-next-line no-var
  var Summarizer: SummarizerAPI | undefined
  // eslint-disable-next-line no-var
  var Writer: WriterAPI | undefined
  // eslint-disable-next-line no-var
  var Rewriter: RewriterAPI | undefined
  // eslint-disable-next-line no-var
  var Proofreader: ProofreaderAPI | undefined
}
