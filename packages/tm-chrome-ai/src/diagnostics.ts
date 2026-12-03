import {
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
  ProofreaderCreateOptions,
  RewriterCreateOptions,
  SummarizerCreateOptions,
  SystemHealthReport,
  TaskHealthStatus,
  TranslatorCreateOptions,
  TranslatorLanguagePair,
  WriterCreateOptions
} from './types'

export interface ChromeTaskCatalogEntry {
  taskType: ChromeAITaskType
  apiName: string
  modelCategory: ChromeModelCategory
  modelHint: string
}

/**
 * Catalog mapping each Chrome Built-in AI Web API to its underlying on-device
 * foundation or Small Expert Model in Chrome.
 */
export const CHROME_TASK_MODEL_CATALOG: Record<ChromeAITaskType, ChromeTaskCatalogEntry> = {
  'language-model': {
    taskType: 'language-model',
    apiName: 'LanguageModel',
    modelCategory: 'foundation',
    modelHint: 'Gemini Nano foundation model (~4GB, e.g. nano_v3 / gemma4)'
  },
  translator: {
    taskType: 'translator',
    apiName: 'Translator',
    modelCategory: 'small-expert',
    modelHint: 'On-device translation language packs (e.g. vi <-> en)'
  },
  'language-detector': {
    taskType: 'language-detector',
    apiName: 'LanguageDetector',
    modelCategory: 'small-expert',
    modelHint: 'Lightweight language identification model'
  },
  summarizer: {
    taskType: 'summarizer',
    apiName: 'Summarizer',
    modelCategory: 'small-expert',
    modelHint: 'summarizer_small_expert_model'
  },
  writer: {
    taskType: 'writer',
    apiName: 'Writer',
    modelCategory: 'small-expert',
    modelHint: 'Chrome Writer task-specialized model / Nano adapter'
  },
  rewriter: {
    taskType: 'rewriter',
    apiName: 'Rewriter',
    modelCategory: 'small-expert',
    modelHint: 'Chrome Rewriter task-specialized model / Nano adapter'
  },
  proofreader: {
    taskType: 'proofreader',
    apiName: 'Proofreader',
    modelCategory: 'small-expert',
    modelHint: 'proofreader_small_expert_model'
  }
}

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
 * Concurrently inspects all Chrome Built-in AI Web APIs (`LanguageModel`,
 * `Translator` for `vi <-> en`, `LanguageDetector`, `Summarizer`, `Writer`,
 * `Rewriter`, and `Proofreader`) and returns a comprehensive health report
 * including foundation vs Small Expert Model status and `LanguageModel.params()`.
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
        ? 'Thiết bị chưa đáp ứng phần cứng/dung lượng trống (~22GB) cho Chrome Built-in AI.'
        : 'Trình duyệt không hỗ trợ Chrome Built-in AI APIs.'
    }
  } else if (lmAvail === 'downloading' || (hasTranslator && translatorAvail === 'downloading')) {
    overallStatus = 'DOWNLOADING'
    reason = 'Mô hình AI hoặc gói ngôn ngữ đang được tải xuống ngầm.'
  } else if (lmAvail === 'downloadable' || (hasTranslator && translatorAvail === 'downloadable')) {
    overallStatus = 'NEEDS_DOWNLOAD'
    reason = 'Cần tải mô hình Gemini Nano hoặc gói dịch Việt-Anh trước khi chạy.'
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

/**
 * Ensures the model for a specific Chrome Built-in AI `taskType` (foundation
 * `LanguageModel` ~4GB or Small Expert Models such as `Translator`, `Summarizer`,
 * `Proofreader`, `Writer`, `Rewriter`, `LanguageDetector`) is downloaded and ready.
 *
 * Emits percentage `0 -> 100` via `onProgress`, and immediately destroys the
 * temporary instance in `finally` to release RAM/VRAM.
 */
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
    throw new ChromeAIUnsupportedError(`Trình duyệt không hỗ trợ ${apiLabel} API.`, { taskType })
  }
  const avail = normalizeChromeAvailability(await api.availability(opts))
  if (avail === 'available') {
    onProgress?.(100, { loaded: 1 })
    return 'available'
  }
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(`${apiLabel} không khả dụng trên thiết bị này.`, {
      code: 'chrome-ai.unavailable',
      taskType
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

export async function ensureModelReady<T extends ChromeAITaskType>(
  taskType: T,
  options: Partial<EnsureModelReadyOptionsMap[T]> & EnsureModelExtraOptions = {},
  onProgress?: EnsureModelProgressCallback
): Promise<'available'> {
  if (options.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', 'Yêu cầu tải mô hình đã bị hủy.', {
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
        'LanguageModel (Gemini Nano)',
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
        `Translator (${pair.sourceLanguage} -> ${pair.targetLanguage})`,
        pair,
        options.signal,
        monitor,
        onProgress
      )
    }

    const simpleMap = {
      'language-detector': { api: runtime.LanguageDetector, label: 'LanguageDetector' },
      summarizer: { api: runtime.Summarizer, label: 'Summarizer (Small Expert Model)' },
      writer: { api: runtime.Writer, label: 'Writer' },
      rewriter: { api: runtime.Rewriter, label: 'Rewriter' },
      proofreader: { api: runtime.Proofreader, label: 'Proofreader (Small Expert Model)' }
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
    if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
    if (err instanceof ChromeAIError) throw err
    throw toChromeAIError(err)
  }
}
