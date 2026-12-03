import type { ChromeLocalAIStatus } from './types'

export type ChromeAIErrorCode =
  | 'chrome-ai.unsupported'
  | 'chrome-ai.unavailable'
  | 'chrome-ai.needs-download'
  | 'chrome-ai.downloading'
  | 'chrome-ai.aborted'
  | 'chrome-ai.quota-exceeded'
  | 'chrome-ai.translation-failed'
  | 'chrome-ai.json-parse-failed'
  | 'chrome-ai.extension-popup-blocked'
  | 'chrome-ai.invalid-input'
  | 'chrome-ai.unknown'

export interface ChromeAIErrorExtra {
  cause?: unknown
  status?: ChromeLocalAIStatus
  fallbackSuggested?: boolean
  surface?: string
}

export class ChromeAIError extends Error {
  readonly code: ChromeAIErrorCode
  readonly fallbackSuggested: boolean
  readonly status?: ChromeLocalAIStatus
  readonly surface?: string

  constructor(code: ChromeAIErrorCode, message: string, extra: ChromeAIErrorExtra = {}) {
    super(message, extra.cause !== undefined ? { cause: extra.cause } : undefined)
    this.name = 'ChromeAIError'
    this.code = code
    this.fallbackSuggested = extra.fallbackSuggested ?? (
      code === 'chrome-ai.unsupported'
      || code === 'chrome-ai.unavailable'
      || code === 'chrome-ai.needs-download'
      || code === 'chrome-ai.downloading'
    )
    this.status = extra.status
    this.surface = extra.surface
  }
}

export class ChromeAIUnsupportedError extends ChromeAIError {
  readonly taskType?: string

  constructor(message: string, extra: ChromeAIErrorExtra & { taskType?: string; code?: 'chrome-ai.unsupported' | 'chrome-ai.unavailable' } = {}) {
    super(extra.code ?? 'chrome-ai.unsupported', message, { ...extra, fallbackSuggested: extra.fallbackSuggested ?? true })
    this.name = 'ChromeAIUnsupportedError'
    this.taskType = extra.taskType
  }
}

export class ChromeAIModelNotReadyError extends ChromeAIError {
  readonly taskType?: string
  readonly availability?: 'downloadable' | 'downloading'

  constructor(
    message: string,
    extra: ChromeAIErrorExtra & {
      taskType?: string
      availability?: 'downloadable' | 'downloading'
      code?: 'chrome-ai.needs-download' | 'chrome-ai.downloading'
    } = {}
  ) {
    const code = extra.code ?? (extra.availability === 'downloading' ? 'chrome-ai.downloading' : 'chrome-ai.needs-download')
    super(code, message, { ...extra, fallbackSuggested: extra.fallbackSuggested ?? true })
    this.name = 'ChromeAIModelNotReadyError'
    this.taskType = extra.taskType
    this.availability = extra.availability
  }
}

export function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const candidate = err as { name?: unknown; code?: unknown }
  return candidate.name === 'AbortError' || candidate.code === 'chrome-ai.aborted'
}

export function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const candidate = err as { name?: unknown; code?: unknown; message?: unknown }
  return (
    candidate.name === 'QuotaExceededError'
    || candidate.code === 'chrome-ai.quota-exceeded'
    || (typeof candidate.message === 'string' && /quotaexceeded/i.test(candidate.message))
  )
}

export function toChromeAIError(err: unknown, fallbackCode: ChromeAIErrorCode = 'chrome-ai.unknown'): ChromeAIError {
  if (err instanceof ChromeAIError) return err
  if (isAbortError(err)) {
    return new ChromeAIError('chrome-ai.aborted', 'Yêu cầu Chrome Built-in AI đã bị hủy.', {
      cause: err,
      fallbackSuggested: false
    })
  }
  if (isQuotaExceededError(err)) {
    return new ChromeAIError(
      'chrome-ai.quota-exceeded',
      'Nội dung vượt quá cửa sổ ngữ cảnh (Context Window) của Gemini Nano.',
      { cause: err, fallbackSuggested: true }
    )
  }
  const message = err instanceof Error ? err.message : String(err || 'Unknown Chrome Built-in AI error')
  return new ChromeAIError(fallbackCode, message, { cause: err })
}
