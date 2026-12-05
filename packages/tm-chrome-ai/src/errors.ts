import type { ChromeLocalAIStatus } from './types'

export const CHROME_AI_ERROR_CODES = {
  UNSUPPORTED: 'chrome-ai.unsupported',
  UNAVAILABLE: 'chrome-ai.unavailable',
  NEEDS_DOWNLOAD: 'chrome-ai.needs-download',
  DOWNLOADING: 'chrome-ai.downloading',
  ABORTED: 'chrome-ai.aborted',
  QUOTA_EXCEEDED: 'chrome-ai.quota-exceeded',
  TRANSLATION_FAILED: 'chrome-ai.translation-failed',
  JSON_PARSE_FAILED: 'chrome-ai.json-parse-failed',
  EXTENSION_POPUP_BLOCKED: 'chrome-ai.extension-popup-blocked',
  INVALID_INPUT: 'chrome-ai.invalid-input',
  UNKNOWN: 'chrome-ai.unknown'
} as const

export type ChromeAIErrorCode =
  (typeof CHROME_AI_ERROR_CODES)[keyof typeof CHROME_AI_ERROR_CODES]

export interface ChromeAIErrorExtra {
  cause?: unknown
  status?: ChromeLocalAIStatus
  fallbackSuggested?: boolean
  surface?: string
  messageParams?: Record<string, string | number>
}

export class ChromeAIError extends Error {
  readonly code: ChromeAIErrorCode
  readonly messageParams?: Record<string, string | number>
  readonly fallbackSuggested: boolean
  readonly status?: ChromeLocalAIStatus
  readonly surface?: string

  constructor(code: ChromeAIErrorCode, message: string, extra: ChromeAIErrorExtra = {}) {
    super(message, extra.cause !== undefined ? { cause: extra.cause } : undefined)
    this.name = 'ChromeAIError'
    this.code = code
    this.messageParams = extra.messageParams
    this.fallbackSuggested = extra.fallbackSuggested ?? (
      code === CHROME_AI_ERROR_CODES.UNSUPPORTED
      || code === CHROME_AI_ERROR_CODES.UNAVAILABLE
      || code === CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD
      || code === CHROME_AI_ERROR_CODES.DOWNLOADING
    )
    this.status = extra.status
    this.surface = extra.surface
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      ...(this.messageParams ? { messageParams: this.messageParams } : {}),
      fallbackSuggested: this.fallbackSuggested,
      ...(this.surface ? { surface: this.surface } : {})
    }
  }
}

export class ChromeAIUnsupportedError extends ChromeAIError {
  readonly taskType?: string

  constructor(
    message: string,
    extra: ChromeAIErrorExtra & {
      taskType?: string
      code?: typeof CHROME_AI_ERROR_CODES.UNSUPPORTED | typeof CHROME_AI_ERROR_CODES.UNAVAILABLE
    } = {}
  ) {
    super(extra.code ?? CHROME_AI_ERROR_CODES.UNSUPPORTED, message, {
      ...extra,
      fallbackSuggested: extra.fallbackSuggested ?? true
    })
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
      code?: typeof CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD | typeof CHROME_AI_ERROR_CODES.DOWNLOADING
    } = {}
  ) {
    const code = extra.code ?? (
      extra.availability === 'downloading'
        ? CHROME_AI_ERROR_CODES.DOWNLOADING
        : CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD
    )
    super(code, message, {
      ...extra,
      fallbackSuggested: extra.fallbackSuggested ?? true
    })
    this.name = 'ChromeAIModelNotReadyError'
    this.taskType = extra.taskType
    this.availability = extra.availability
  }
}

export function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const candidate = err as { name?: unknown; code?: unknown }
  return candidate.name === 'AbortError' || candidate.code === CHROME_AI_ERROR_CODES.ABORTED
}

export function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const candidate = err as { name?: unknown; code?: unknown; message?: unknown }
  return (
    candidate.name === 'QuotaExceededError'
    || candidate.code === CHROME_AI_ERROR_CODES.QUOTA_EXCEEDED
    || (typeof candidate.message === 'string' && /quotaexceeded/i.test(candidate.message))
  )
}

export function toChromeAIError(
  err: unknown,
  fallbackCode: ChromeAIErrorCode = CHROME_AI_ERROR_CODES.UNKNOWN
): ChromeAIError {
  if (err instanceof ChromeAIError) return err
  if (isAbortError(err)) {
    return new ChromeAIError(CHROME_AI_ERROR_CODES.ABORTED, 'Chrome Built-in AI request was aborted.', {
      cause: err,
      fallbackSuggested: false
    })
  }
  if (isQuotaExceededError(err)) {
    return new ChromeAIError(
      CHROME_AI_ERROR_CODES.QUOTA_EXCEEDED,
      'Input exceeds Gemini Nano context window quota.',
      { cause: err, fallbackSuggested: true }
    )
  }
  const message = err instanceof Error ? err.message : String(err || 'Unknown Chrome Built-in AI error')
  return new ChromeAIError(fallbackCode, message, { cause: err })
}
