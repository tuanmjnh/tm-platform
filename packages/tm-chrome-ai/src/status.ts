import type {
  ChromeAIAvailability,
  ChromeAIRuntime,
  ChromeLocalAIStatus,
  ChromeLocalOverallStatus,
  LanguageModelAvailabilityOptions,
  LanguageModelParams
} from './types'

export const DEFAULT_LANGUAGE_MODEL_OPTIONS: LanguageModelAvailabilityOptions = {
  expectedOutputs: [{ type: 'text', languages: ['en'] }]
}

export const DEFAULT_FALLBACK_HINT =
  'Bạn có thể chuyển sang provider dùng API Key (OpenAI, Gemini Cloud, Anthropic...) hoặc Ollama đã cấu hình.'

export function resolveChromeAIRuntime(custom?: ChromeAIRuntime): ChromeAIRuntime {
  if (custom) return custom
  const scope = globalThis as unknown as Record<string, unknown>
  return {
    LanguageModel: 'LanguageModel' in scope ? (scope.LanguageModel as ChromeAIRuntime['LanguageModel']) : undefined,
    Translator: 'Translator' in scope ? (scope.Translator as ChromeAIRuntime['Translator']) : undefined,
    LanguageDetector: 'LanguageDetector' in scope ? (scope.LanguageDetector as ChromeAIRuntime['LanguageDetector']) : undefined,
    Summarizer: 'Summarizer' in scope ? (scope.Summarizer as ChromeAIRuntime['Summarizer']) : undefined,
    Writer: 'Writer' in scope ? (scope.Writer as ChromeAIRuntime['Writer']) : undefined,
    Rewriter: 'Rewriter' in scope ? (scope.Rewriter as ChromeAIRuntime['Rewriter']) : undefined,
    Proofreader: 'Proofreader' in scope ? (scope.Proofreader as ChromeAIRuntime['Proofreader']) : undefined
  }
}

export function normalizeChromeAvailability(value: unknown): ChromeAIAvailability {
  if (
    value === 'available'
    || value === 'downloadable'
    || value === 'downloading'
    || value === 'unavailable'
  ) {
    return value
  }
  // Map legacy aliases if encountered in older Chrome Canary builds
  if (value === 'readily') return 'available'
  if (value === 'after-download') return 'downloadable'
  return 'unavailable'
}

export interface CheckChromeLocalAIStatusOptions {
  runtime?: ChromeAIRuntime
  languageModelOptions?: LanguageModelAvailabilityOptions
  /** Require Vietnamese <-> English Translator packs for READY status (default: true). */
  requireVietnameseTranslators?: boolean
}

function resolveOverallStatus(
  browserSupported: boolean,
  parts: ChromeAIAvailability[]
): { overallStatus: ChromeLocalOverallStatus; reason?: string } {
  if (!browserSupported) {
    return {
      overallStatus: 'UNSUPPORTED',
      reason: 'Trình duyệt hiện tại không hỗ trợ Chrome Built-in AI (thiếu LanguageModel hoặc Translator API).'
    }
  }
  if (parts.some(p => p === 'unavailable')) {
    return {
      overallStatus: 'UNSUPPORTED',
      reason: 'Thiết bị hoặc trình duyệt chưa đáp ứng yêu cầu phần cứng/lưu trữ cho Gemini Nano (cần GPU/RAM phù hợp và khoảng 22GB dung lượng trống).'
    }
  }
  if (parts.some(p => p === 'downloading')) {
    return {
      overallStatus: 'DOWNLOADING',
      reason: 'Mô hình AI hoặc gói ngôn ngữ đang được tải xuống ngầm.'
    }
  }
  if (parts.some(p => p === 'downloadable')) {
    return {
      overallStatus: 'NEEDS_DOWNLOAD',
      reason: 'Mô hình Gemini Nano (~4GB) hoặc gói dịch Việt-Anh cần được tải về máy trước khi sử dụng.'
    }
  }
  return { overallStatus: 'READY' }
}

/**
 * Performs a pre-flight health check of Chrome Built-in AI (`LanguageModel` + `Translator`).
 * Safe to invoke in both browser and SSR contexts (returns `UNSUPPORTED` when outside Chrome).
 */
export async function checkChromeLocalAIStatus(
  options: CheckChromeLocalAIStatusOptions = {}
): Promise<ChromeLocalAIStatus> {
  const checkedAt = new Date().toISOString()
  const runtime = resolveChromeAIRuntime(options.runtime)
  const hasLanguageModelAPI = Boolean(
    runtime.LanguageModel
    && typeof runtime.LanguageModel.availability === 'function'
    && typeof runtime.LanguageModel.create === 'function'
  )
  const hasTranslatorAPI = Boolean(
    runtime.Translator
    && typeof runtime.Translator.availability === 'function'
    && typeof runtime.Translator.create === 'function'
  )
  const requireVi = options.requireVietnameseTranslators !== false
  const browserSupported = hasLanguageModelAPI && (!requireVi || hasTranslatorAPI)

  if (!hasLanguageModelAPI) {
    return {
      overallStatus: 'UNSUPPORTED',
      browserSupported: false,
      hasLanguageModelAPI,
      hasTranslatorAPI,
      canRunOffline: false,
      supportsVietnamesePipeline: false,
      components: {
        languageModel: 'unavailable',
        translatorViToEn: 'unavailable',
        translatorEnToVi: 'unavailable'
      },
      params: null,
      reason: 'Trình duyệt không hỗ trợ LanguageModel API (Chrome Built-in AI).',
      fallbackHint: DEFAULT_FALLBACK_HINT,
      checkedAt
    }
  }

  const lmOpts = options.languageModelOptions ?? DEFAULT_LANGUAGE_MODEL_OPTIONS

  const [lmRaw, viToEnRaw, enToViRaw, params] = await Promise.all([
    runtime.LanguageModel!.availability(lmOpts).catch(() => 'unavailable' as const),
    hasTranslatorAPI
      ? runtime.Translator!.availability({ sourceLanguage: 'vi', targetLanguage: 'en' }).catch(() => 'unavailable' as const)
      : Promise.resolve('unavailable' as const),
    hasTranslatorAPI
      ? runtime.Translator!.availability({ sourceLanguage: 'en', targetLanguage: 'vi' }).catch(() => 'unavailable' as const)
      : Promise.resolve('unavailable' as const),
    typeof runtime.LanguageModel!.params === 'function'
      ? runtime.LanguageModel!.params().catch(() => null as LanguageModelParams | null)
      : Promise.resolve(null as LanguageModelParams | null)
  ])

  const languageModel = normalizeChromeAvailability(lmRaw)
  const translatorViToEn = normalizeChromeAvailability(viToEnRaw)
  const translatorEnToVi = normalizeChromeAvailability(enToViRaw)

  const requiredParts = requireVi
    ? [languageModel, translatorViToEn, translatorEnToVi]
    : [languageModel]

  const { overallStatus, reason } = resolveOverallStatus(browserSupported, requiredParts)
  const supportsVietnamesePipeline =
    languageModel === 'available'
    && translatorViToEn === 'available'
    && translatorEnToVi === 'available'

  return {
    overallStatus,
    browserSupported,
    hasLanguageModelAPI,
    hasTranslatorAPI,
    canRunOffline: languageModel === 'available',
    supportsVietnamesePipeline,
    components: {
      languageModel,
      translatorViToEn,
      translatorEnToVi
    },
    params,
    ...(reason ? { reason } : {}),
    ...(overallStatus === 'UNSUPPORTED' ? { fallbackHint: DEFAULT_FALLBACK_HINT } : {}),
    checkedAt
  }
}
