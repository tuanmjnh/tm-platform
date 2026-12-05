import {
  CHROME_AI_ERROR_CODES,
  ChromeAIError,
  ChromeAIUnsupportedError,
  isAbortError,
  toChromeAIError
} from './errors'
import {
  DEFAULT_FALLBACK_HINT,
  DEFAULT_LANGUAGE_MODEL_OPTIONS,
  normalizeChromeAvailability,
  resolveChromeAIRuntime
} from './status'
import type {
  AICreateMonitor,
  AllModelsStatusReport,
  ChromeAIAvailability,
  ChromeAIRuntime,
  ChromeAITaskType,
  ChromeLocalOverallStatus,
  ChromeModelCategory,
  DownloadProgressEvent,
  LanguageDetectorCreateOptions,
  LanguageModelAvailabilityOptions,
  LanguageModelCreateOptions,
  LanguageModelParams,
  ModelStatusEntry,
  ProofreaderCreateOptions,
  RewriterCreateOptions,
  SummarizerCreateOptions,
  SystemHealthReport,
  SystemReservedModelInfo,
  TaskHealthStatus,
  TranslatorCreateOptions,
  TranslatorLanguagePair,
  WriterCreateOptions
} from './types'

export interface ChromeTaskCatalogEntry {
  taskType: ChromeAITaskType
  apiName: string
  internalModelName: string
  modelCategory: Exclude<ChromeModelCategory, 'system-reserved'>
  estimatedSize: string
  purpose: string
  modelHint: string
  supportedLanguages: readonly string[]
}

/**
 * Full inventory mapping each Chrome Built-in AI Web API to its underlying
 * on-device model (`nano_v3_cpu_model`, `summarizer_small_expert_model`,
 * `proofreader_small_expert_model`, `laya_en_wint8 / laya_ml_wint8`, `TranslateKit`).
 */
export const CHROME_TASK_MODEL_CATALOG: Record<ChromeAITaskType, ChromeTaskCatalogEntry> = {
  'language-model': {
    taskType: 'language-model',
    apiName: 'LanguageModel',
    internalModelName: 'nano_v3_cpu_model',
    modelCategory: 'foundation',
    estimatedSize: '~4 GB',
    purpose: 'General-purpose brain for free-form chat, ideation, post drafting, classification, and structured JSON extraction (heaviest RAM/VRAM footprint).',
    modelHint: 'nano_v3_cpu_model (Gemini Nano ~4 GB)',
    supportedLanguages: ['en', 'ja', 'es', 'fr', 'de']
  },
  translator: {
    taskType: 'translator',
    apiName: 'Translator',
    internalModelName: 'TranslateKit',
    modelCategory: 'small-expert',
    estimatedSize: '~30-50 MB / pair',
    purpose: 'Bidirectional on-device translation packs (strong Vietnamese vi <-> en support) and i18n JSON localization.',
    modelHint: 'TranslateKit bidirectional language packs (incl. vi <-> en)',
    supportedLanguages: ['vi', 'en', 'ja', 'es', 'fr', 'de', 'ko', 'zh']
  },
  'language-detector': {
    taskType: 'language-detector',
    apiName: 'LanguageDetector',
    internalModelName: 'TranslateKit',
    modelCategory: 'small-expert',
    estimatedSize: '~20-40 MB',
    purpose: 'Lightweight on-device language identification returning ranked language codes and confidence scores.',
    modelHint: 'TranslateKit lightweight language identification model',
    supportedLanguages: ['*']
  },
  summarizer: {
    taskType: 'summarizer',
    apiName: 'Summarizer',
    internalModelName: 'summarizer_small_expert_model',
    modelCategory: 'small-expert',
    estimatedSize: '~30-80 MB',
    purpose: 'Lightweight summarization expert for articles, web pages, emails, and comments (key-points, tldr, teaser, headline). Prefer this over 4GB LanguageModel for summarization.',
    modelHint: 'summarizer_small_expert_model (fast summarization)',
    supportedLanguages: ['en', 'ja', 'es']
  },
  writer: {
    taskType: 'writer',
    apiName: 'Writer',
    internalModelName: 'laya_en_wint8 / laya_ml_wint8',
    modelCategory: 'small-expert',
    estimatedSize: '~100-300 MB',
    purpose: 'Lightweight LoRA writer adapter (en for English, ml for multilingual) for fast draft generation with tone, format, and length controls.',
    modelHint: 'laya_en_wint8 (English) & laya_ml_wint8 (Multilingual) LoRA adapters',
    supportedLanguages: ['en', 'ja', 'es']
  },
  rewriter: {
    taskType: 'rewriter',
    apiName: 'Rewriter',
    internalModelName: 'laya_en_wint8 / laya_ml_wint8',
    modelCategory: 'small-expert',
    estimatedSize: '~100-300 MB',
    purpose: 'Lightweight LoRA rewriter adapter (en for English, ml for multilingual) to adjust tone (more-formal/more-casual) and length (shorter/longer).',
    modelHint: 'laya_en_wint8 (English) & laya_ml_wint8 (Multilingual) LoRA adapters',
    supportedLanguages: ['en', 'ja', 'es']
  },
  proofreader: {
    taskType: 'proofreader',
    apiName: 'Proofreader',
    internalModelName: 'proofreader_small_expert_model',
    modelCategory: 'small-expert',
    estimatedSize: '~30-80 MB',
    purpose: 'Lightweight proofreading expert that fixes spelling, grammar, and punctuation in text inputs while preserving the author voice.',
    modelHint: 'proofreader_small_expert_model (grammar & spelling correction)',
    supportedLanguages: ['en']
  }
}

/**
 * Chrome internal models reserved for browser features (not exposed as public Web APIs).
 */
export const CHROME_SYSTEM_RESERVED_MODELS: readonly SystemReservedModelInfo[] = [
  {
    id: 'gemma4_cpu_model',
    internalModelName: 'gemma4_cpu_model',
    apiName: 'Chrome Internal System',
    modelCategory: 'system-reserved',
    estimatedSize: '~4 GB',
    purpose: 'Next-generation Chrome system-reserved model used internally for browser features (anti-scam protection, smart history). No public Web or Extension API is exposed yet.',
    publicApiAvailable: false
  }
]

export interface CheckSystemHealthOptions {
  runtime?: ChromeAIRuntime
  languageModelOptions?: LanguageModelAvailabilityOptions
  translatorPair?: TranslatorLanguagePair
  summarizerOptions?: Omit<SummarizerCreateOptions, 'signal' | 'monitor'>
  writerOptions?: Omit<WriterCreateOptions, 'signal' | 'monitor'>
  rewriterOptions?: Omit<RewriterCreateOptions, 'signal' | 'monitor'>
  proofreaderOptions?: { expectedInputLanguages?: string[] }
  languageDetectorOptions?: { expectedInputLanguages?: string[] }
}

function buildTaskStatus(
  taskType: ChromeAITaskType,
  supported: boolean,
  availability: ChromeAIAvailability
): TaskHealthStatus {
  const meta = CHROME_TASK_MODEL_CATALOG[taskType]
  return {
    taskType,
    apiName: meta.apiName,
    supported,
    availability,
    ready: supported && availability === 'available',
    needsDownload: supported && availability === 'downloadable',
    downloading: supported && availability === 'downloading',
    modelCategory: meta.modelCategory,
    internalModelName: meta.internalModelName,
    estimatedSize: meta.estimatedSize,
    purpose: meta.purpose,
    modelHint: meta.modelHint
  }
}

function combineAvailabilities(list: ChromeAIAvailability[]): ChromeAIAvailability {
  if (list.some(a => a === 'unavailable')) return 'unavailable'
  if (list.some(a => a === 'downloading')) return 'downloading'
  if (list.some(a => a === 'downloadable')) return 'downloadable'
  return 'available'
}

/**
 * Concurrently inspects all 7 Chrome Built-in AI Web APIs (`LanguageModel`,
 * `Translator` for `vi <-> en`, `LanguageDetector`, `Summarizer`, `Writer`,
 * `Rewriter`, and `Proofreader`) and returns a comprehensive health report
 * including foundation vs Small Expert Model metadata and `LanguageModel.params()`.
 */
export async function checkSystemHealth(
  options: CheckSystemHealthOptions = {}
): Promise<SystemHealthReport> {
  const checkedAt = new Date().toISOString()
  const runtime = resolveChromeAIRuntime(options.runtime)
  const lmOpts = options.languageModelOptions ?? DEFAULT_LANGUAGE_MODEL_OPTIONS

  const hasLM = Boolean(runtime.LanguageModel?.availability && runtime.LanguageModel?.create)
  const hasTranslator = Boolean(runtime.Translator?.availability && runtime.Translator?.create)
  const hasDetector = Boolean(runtime.LanguageDetector?.availability && runtime.LanguageDetector?.create)
  const hasSummarizer = Boolean(runtime.Summarizer?.availability && runtime.Summarizer?.create)
  const hasWriter = Boolean(runtime.Writer?.availability && runtime.Writer?.create)
  const hasRewriter = Boolean(runtime.Rewriter?.availability && runtime.Rewriter?.create)
  const hasProofreader = Boolean(runtime.Proofreader?.availability && runtime.Proofreader?.create)

  const [
    lmRaw,
    viToEnRaw,
    enToViRaw,
    detectorRaw,
    summarizerRaw,
    writerRaw,
    rewriterRaw,
    proofreaderRaw,
    lmParams
  ] = await Promise.all([
    hasLM ? runtime.LanguageModel!.availability(lmOpts).catch(() => 'unavailable') : Promise.resolve('unavailable'),
    hasTranslator
      ? runtime.Translator!.availability(options.translatorPair ?? { sourceLanguage: 'vi', targetLanguage: 'en' }).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasTranslator
      ? runtime.Translator!.availability({ sourceLanguage: 'en', targetLanguage: 'vi' }).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasDetector
      ? runtime.LanguageDetector!.availability(options.languageDetectorOptions).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasSummarizer
      ? runtime.Summarizer!.availability(options.summarizerOptions).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasWriter
      ? runtime.Writer!.availability(options.writerOptions).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasRewriter
      ? runtime.Rewriter!.availability(options.rewriterOptions).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasProofreader
      ? runtime.Proofreader!.availability(options.proofreaderOptions).catch(() => 'unavailable')
      : Promise.resolve('unavailable'),
    hasLM && typeof runtime.LanguageModel!.params === 'function'
      ? runtime.LanguageModel!.params().catch(() => null as LanguageModelParams | null)
      : Promise.resolve(null as LanguageModelParams | null)
  ])

  const lmAvail = normalizeChromeAvailability(lmRaw)
  const viToEn = normalizeChromeAvailability(viToEnRaw)
  const enToVi = normalizeChromeAvailability(enToViRaw)
  const translatorAvail = hasTranslator ? combineAvailabilities([viToEn, enToVi]) : 'unavailable'

  const tasks: Record<ChromeAITaskType, TaskHealthStatus> = {
    'language-model': buildTaskStatus('language-model', hasLM, lmAvail),
    translator: buildTaskStatus('translator', hasTranslator, translatorAvail),
    'language-detector': buildTaskStatus('language-detector', hasDetector, normalizeChromeAvailability(detectorRaw)),
    summarizer: buildTaskStatus('summarizer', hasSummarizer, normalizeChromeAvailability(summarizerRaw)),
    writer: buildTaskStatus('writer', hasWriter, normalizeChromeAvailability(writerRaw)),
    rewriter: buildTaskStatus('rewriter', hasRewriter, normalizeChromeAvailability(rewriterRaw)),
    proofreader: buildTaskStatus('proofreader', hasProofreader, normalizeChromeAvailability(proofreaderRaw))
  }

  const allTaskList = Object.values(tasks)
  const readyTasks = allTaskList.filter(t => t.ready).map(t => t.taskType)
  const downloadableTasks = allTaskList.filter(t => t.needsDownload).map(t => t.taskType)
  const downloadingTasks = allTaskList.filter(t => t.downloading).map(t => t.taskType)
  const unavailableTasks = allTaskList.filter(t => t.supported && t.availability === 'unavailable').map(t => t.taskType)
  const unsupportedApis = allTaskList.filter(t => !t.supported).map(t => t.taskType)

  const browserSupported = allTaskList.some(t => t.supported)
  const canRunPromptOffline = tasks['language-model'].ready
  const supportsVietnamesePipeline = canRunPromptOffline && tasks.translator.ready

  let overallStatus: ChromeLocalOverallStatus
  let reason: string | undefined

  if (!hasLM || lmAvail === 'unavailable') {
    if (readyTasks.length > 0) {
      overallStatus = 'READY'
    } else if (downloadingTasks.length > 0) {
      overallStatus = 'DOWNLOADING'
    } else if (downloadableTasks.length > 0) {
      overallStatus = 'NEEDS_DOWNLOAD'
    } else {
      overallStatus = 'UNSUPPORTED'
      reason = hasLM
        ? 'Device does not meet hardware or free disk space (~22GB) requirements for Chrome Built-in AI.'
        : 'Browser does not support Chrome Built-in AI APIs.'
    }
  } else if (lmAvail === 'downloading' || (hasTranslator && translatorAvail === 'downloading')) {
    overallStatus = 'DOWNLOADING'
    reason = 'AI model or translation pack is currently downloading in the background.'
  } else if (lmAvail === 'downloadable' || (hasTranslator && translatorAvail === 'downloadable')) {
    overallStatus = 'NEEDS_DOWNLOAD'
    reason = 'Gemini Nano (~4GB) or Vietnamese-English translation packs must be downloaded before use.'
  } else {
    overallStatus = 'READY'
  }

  return {
    checkedAt,
    overallStatus,
    browserSupported,
    canRunPromptOffline,
    supportsVietnamesePipeline,
    languageModelParams: lmParams,
    translatorPairs: { viToEn, enToVi },
    tasks,
    readyTasks,
    downloadableTasks,
    downloadingTasks,
    unavailableTasks,
    unsupportedApis,
    ...(reason ? { reason } : {}),
    ...(overallStatus === 'UNSUPPORTED' ? { fallbackHint: DEFAULT_FALLBACK_HINT } : {})
  }
}

/**
 * Returns structured status entries for all 7 developer-accessible Chrome Built-in AI
 * models plus system-reserved models (`gemma4_cpu_model`), complete with internal
 * model names, estimated footprints, and usage guidance.
 */
export async function getAllModelsStatus(
  options: CheckSystemHealthOptions = {}
): Promise<AllModelsStatusReport> {
  const health = await checkSystemHealth(options)

  const models: ModelStatusEntry[] = (Object.keys(health.tasks) as ChromeAITaskType[]).map((id) => {
    const task = health.tasks[id]
    const meta = CHROME_TASK_MODEL_CATALOG[id]
    return {
      id,
      apiName: task.apiName,
      internalModelName: task.internalModelName,
      modelCategory: meta.modelCategory,
      estimatedSize: task.estimatedSize,
      purpose: task.purpose,
      supported: task.supported,
      status: task.availability,
      ready: task.ready,
      needsDownload: task.needsDownload,
      downloading: task.downloading,
      supportedLanguages: meta.supportedLanguages
    }
  })

  const byId = models.reduce<Record<ChromeAITaskType, ModelStatusEntry>>((acc, entry) => {
    acc[entry.id] = entry
    return acc
  }, {} as Record<ChromeAITaskType, ModelStatusEntry>)

  return {
    checkedAt: health.checkedAt,
    overallStatus: health.overallStatus,
    languageModelParams: health.languageModelParams,
    translatorPairs: health.translatorPairs,
    models,
    byId,
    systemModels: [...CHROME_SYSTEM_RESERVED_MODELS]
  }
}

export interface EnsureModelReadyOptionsMap {
  'language-model': Omit<LanguageModelCreateOptions, 'monitor'>
  translator: Omit<TranslatorCreateOptions, 'monitor'>
  'language-detector': Omit<LanguageDetectorCreateOptions, 'monitor'>
  summarizer: Omit<SummarizerCreateOptions, 'monitor'>
  writer: Omit<WriterCreateOptions, 'monitor'>
  rewriter: Omit<RewriterCreateOptions, 'monitor'>
  proofreader: Omit<ProofreaderCreateOptions, 'monitor'>
}

export type EnsureModelProgressCallback = (
  percent: number,
  event: DownloadProgressEvent
) => void

export interface EnsureModelExtraOptions {
  runtime?: ChromeAIRuntime
  signal?: AbortSignal
}

function makePercentMonitor(
  onProgress?: EnsureModelProgressCallback
): (monitor: AICreateMonitor) => void {
  return (monitor: AICreateMonitor) => {
    if (!monitor || typeof monitor.addEventListener !== 'function') return
    monitor.addEventListener('downloadprogress', (event: DownloadProgressEvent) => {
      const raw = typeof event?.loaded === 'number' && Number.isFinite(event.loaded) ? event.loaded : 0
      const loaded = Math.max(0, Math.min(1, raw))
      const percent = Math.round(loaded * 100)
      onProgress?.(percent, { loaded, total: event?.total })
    })
  }
}

async function ensureSimpleTaskReady(
  taskType: ChromeAITaskType,
  api: {
    availability(opts?: any): Promise<ChromeAIAvailability>
    create(opts?: any): Promise<{ destroy?(): void }>
  } | undefined,
  apiLabel: string,
  opts: object,
  signal: AbortSignal | undefined,
  monitor: (monitor: AICreateMonitor) => void,
  onProgress?: EnsureModelProgressCallback
): Promise<'available'> {
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    })
  }
  const avail = normalizeChromeAvailability(await api.availability(opts))
  if (avail === 'available') {
    onProgress?.(100, { loaded: 1 })
    return 'available'
  }
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(`${apiLabel} is unavailable on this device.`, {
      code: CHROME_AI_ERROR_CODES.UNAVAILABLE,
      taskType,
      messageParams: { apiName: apiLabel }
    })
  }
  const instance = await api.create({ ...opts, signal, monitor })
  try {
    onProgress?.(100, { loaded: 1 })
  } finally {
    instance.destroy?.()
  }
  return 'available'
}

/**
 * Ensures the model for a specific `taskType` (foundation `language-model` ~4GB or
 * a lightweight Small Expert Model such as `summarizer`, `proofreader`, `translator`,
 * `writer`, `rewriter`, or `language-detector`) is downloaded and ready.
 *
 * Emits `0 -> 100` progress via `onProgress`, and immediately destroys the temporary
 * creation instance in `finally` to release RAM/VRAM.
 */
export async function ensureModelReady<T extends ChromeAITaskType>(
  taskType: T,
  options: Partial<EnsureModelReadyOptionsMap[T]> & EnsureModelExtraOptions = {},
  onProgress?: EnsureModelProgressCallback
): Promise<'available'> {
  if (options.signal?.aborted) {
    throw new ChromeAIError(CHROME_AI_ERROR_CODES.ABORTED, 'Model download was aborted.', {
      fallbackSuggested: false
    })
  }

  const runtime = resolveChromeAIRuntime(options.runtime)
  const monitor = makePercentMonitor(onProgress)
  const { runtime: _r, signal: _s, ...apiOptions } = options

  try {
    if (taskType === 'language-model') {
      const opts = {
        ...DEFAULT_LANGUAGE_MODEL_OPTIONS,
        ...(apiOptions as Partial<LanguageModelCreateOptions>)
      }
      return await ensureSimpleTaskReady(
        taskType,
        runtime.LanguageModel,
        'LanguageModel',
        opts,
        options.signal,
        monitor,
        onProgress
      )
    }

    if (taskType === 'translator') {
      const trOpts = apiOptions as Partial<TranslatorCreateOptions>
      const pair: TranslatorLanguagePair = {
        sourceLanguage: trOpts.sourceLanguage ?? 'vi',
        targetLanguage: trOpts.targetLanguage ?? 'en'
      }
      return await ensureSimpleTaskReady(
        taskType,
        runtime.Translator,
        'Translator',
        pair,
        options.signal,
        monitor,
        onProgress
      )
    }

    const simpleMap = {
      'language-detector': { api: runtime.LanguageDetector, label: 'LanguageDetector' },
      summarizer: { api: runtime.Summarizer, label: 'Summarizer' },
      writer: { api: runtime.Writer, label: 'Writer' },
      rewriter: { api: runtime.Rewriter, label: 'Rewriter' },
      proofreader: { api: runtime.Proofreader, label: 'Proofreader' }
    } as const

    type SimpleTaskKey = keyof typeof simpleMap
    const entry = simpleMap[taskType as SimpleTaskKey]
    return await ensureSimpleTaskReady(
      taskType,
      entry.api,
      entry.label,
      apiOptions,
      options.signal,
      monitor,
      onProgress
    )
  } catch (err) {
    if (isAbortError(err)) throw toChromeAIError(err, CHROME_AI_ERROR_CODES.ABORTED)
    if (err instanceof ChromeAIError) throw err
    throw toChromeAIError(err)
  }
}

/**
 * Downloads a single model selectively by `modelId` (e.g. `'summarizer'` or `'translator'`
 * taking a few seconds for ~30-80MB) without forcing a 4GB `language-model` download.
 * Must be triggered from a user gesture (click) when running in Chrome.
 */
export async function downloadModelById<T extends ChromeAITaskType>(
  modelId: T,
  options: Partial<EnsureModelReadyOptionsMap[T]> & EnsureModelExtraOptions = {},
  onProgress?: EnsureModelProgressCallback
): Promise<ModelStatusEntry> {
  await ensureModelReady(modelId, options, onProgress)
  const report = await getAllModelsStatus({ runtime: options.runtime })
  return report.byId[modelId]
}
