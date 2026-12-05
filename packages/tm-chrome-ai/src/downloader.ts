import { ChromeAIError, isAbortError, toChromeAIError } from './errors'
import {
  checkChromeLocalAIStatus,
  DEFAULT_LANGUAGE_MODEL_OPTIONS,
  resolveChromeAIRuntime
} from './status'
import type {
  AICreateMonitor,
  ChromeAIDownloadProgress,
  ChromeAIDownloadStage,
  ChromeAIRuntime,
  ChromeLocalAIStatus,
  DownloadProgressEvent,
  LanguageModelAvailabilityOptions
} from './types'

export interface DownloadChromeLocalModelsOptions {
  runtime?: ChromeAIRuntime
  languageModelOptions?: LanguageModelAvailabilityOptions
  includeVietnameseTranslators?: boolean
  signal?: AbortSignal
  onProgress?: (progress: ChromeAIDownloadProgress) => void
  onStatusChange?: (status: ChromeLocalAIStatus) => void
}

const STAGE_LABELS: Record<ChromeAIDownloadStage, string> = {
  'translator-vi-en': 'Downloading Vietnamese -> English translation pack...',
  'translator-en-vi': 'Downloading English -> Vietnamese translation pack...',
  'language-model': 'Downloading Gemini Nano foundation model (~4GB)...'
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(1, value))
}

function attachMonitor(
  stage: ChromeAIDownloadStage,
  stageIndex: number,
  totalStages: number,
  onProgress?: (progress: ChromeAIDownloadProgress) => void
): (monitor: AICreateMonitor) => void {
  return (monitor: AICreateMonitor) => {
    if (!monitor || typeof monitor.addEventListener !== 'function') return
    monitor.addEventListener('downloadprogress', (event: DownloadProgressEvent) => {
      const loaded = clamp01(typeof event?.loaded === 'number' ? event.loaded : 0)
      const overallLoaded = clamp01((stageIndex + loaded) / Math.max(1, totalStages))
      onProgress?.({
        stage,
        loaded,
        percent: Math.round(loaded * 100),
        overallLoaded,
        overallPercent: Math.round(overallLoaded * 100),
        label: STAGE_LABELS[stage]
      })
    })
  }
}

function emitStageDone(
  stage: ChromeAIDownloadStage,
  stageIndex: number,
  totalStages: number,
  onProgress?: (progress: ChromeAIDownloadProgress) => void
): void {
  const overallLoaded = clamp01((stageIndex + 1) / Math.max(1, totalStages))
  onProgress?.({
    stage,
    loaded: 1,
    percent: 100,
    overallLoaded,
    overallPercent: Math.round(overallLoaded * 100),
    label: STAGE_LABELS[stage]
  })
}

/**
 * Downloads missing Chrome Built-in AI components (`Translator` packs + `LanguageModel`)
 * with real-time `downloadprogress` reporting and immediate `.destroy()` cleanup of
 * temporary creation sessions to avoid holding VRAM/RAM.
 *
 * Must be invoked from a user gesture (click) when running in Chrome to satisfy
 * Chrome's User Activation requirement for model downloads.
 */
export async function downloadChromeLocalModels(
  options: DownloadChromeLocalModelsOptions = {}
): Promise<ChromeLocalAIStatus> {
  if (options.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', 'AI model download was aborted.', {
      fallbackSuggested: false
    })
  }

  const runtime = resolveChromeAIRuntime(options.runtime)
  const includeVi = options.includeVietnameseTranslators !== false
  const lmOptions = options.languageModelOptions ?? DEFAULT_LANGUAGE_MODEL_OPTIONS

  const initial = await checkChromeLocalAIStatus({
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  })
  options.onStatusChange?.(initial)

  if (initial.overallStatus === 'UNSUPPORTED') {
    throw new ChromeAIError(
      initial.browserSupported ? 'chrome-ai.unavailable' : 'chrome-ai.unsupported',
      initial.reason || 'Browser or device does not support Chrome Built-in AI.',
      { status: initial, fallbackSuggested: true, messageParams: { apiName: 'LanguageModel' } }
    )
  }

  if (initial.overallStatus === 'READY') {
    return initial
  }

  const pendingStages: ChromeAIDownloadStage[] = []
  if (includeVi && initial.components.translatorViToEn !== 'available') {
    pendingStages.push('translator-vi-en')
  }
  if (includeVi && initial.components.translatorEnToVi !== 'available') {
    pendingStages.push('translator-en-vi')
  }
  if (initial.components.languageModel !== 'available') {
    pendingStages.push('language-model')
  }

  const totalStages = pendingStages.length
  try {
    for (let i = 0; i < pendingStages.length; i++) {
      if (options.signal?.aborted) {
        throw new ChromeAIError('chrome-ai.aborted', 'AI model download was aborted.', {
          fallbackSuggested: false
        })
      }
      const stage = pendingStages[i]!
      const monitor = attachMonitor(stage, i, totalStages, options.onProgress)

      if (stage === 'translator-vi-en') {
        const translator = await runtime.Translator!.create({
          sourceLanguage: 'vi',
          targetLanguage: 'en',
          signal: options.signal,
          monitor
        })
        try {
          emitStageDone(stage, i, totalStages, options.onProgress)
        } finally {
          translator.destroy?.()
        }
      } else if (stage === 'translator-en-vi') {
        const translator = await runtime.Translator!.create({
          sourceLanguage: 'en',
          targetLanguage: 'vi',
          signal: options.signal,
          monitor
        })
        try {
          emitStageDone(stage, i, totalStages, options.onProgress)
        } finally {
          translator.destroy?.()
        }
      } else {
        const session = await runtime.LanguageModel!.create({
          ...lmOptions,
          signal: options.signal,
          monitor
        })
        try {
          emitStageDone(stage, i, totalStages, options.onProgress)
        } finally {
          session.destroy()
        }
      }
    }
  } catch (err) {
    if (isAbortError(err)) {
      throw toChromeAIError(err, 'chrome-ai.aborted')
    }
    throw toChromeAIError(err, 'chrome-ai.unknown')
  }

  const finalStatus = await checkChromeLocalAIStatus({
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  })
  options.onStatusChange?.(finalStatus)
  return finalStatus
}
