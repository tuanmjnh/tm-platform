import {
  ChromeAIError,
  isAbortError,
  isQuotaExceededError,
  toChromeAIError
} from './errors'
import {
  ChromeAISessionPool,
  defaultChromeAISessionPool,
  fitPromptToSessionQuota,
  truncateTextToFitChars,
  type PooledSessionConfig
} from './sessionPool'
import { checkChromeLocalAIStatus, resolveChromeAIRuntime } from './status'
import {
  CHROME_AI_DIRECT_LANGUAGES,
  type ChromeAIDirectLanguage,
  type ChromeAILanguageCode,
  type ChromeAIRuntime,
  type ChromeLocalAIStatus,
  type LanguageModelMessage,
  type LanguageModelSession
} from './types'

export type ChromeLocalPipelinePhase =
  | 'checking'
  | 'translating-input'
  | 'generating'
  | 'translating-output'

export interface ChromeLocalPromptOptions {
  systemPrompt?: string
  initialPrompts?: LanguageModelMessage[]
  outputLanguage?: ChromeAILanguageCode
  /** Automatically enable vi<->en pipeline if prompt contains Vietnamese text when outputLanguage is omitted. */
  autoDetectVietnamese?: boolean
  temperature?: number
  topK?: number
  responseConstraint?: Record<string, unknown>
  signal?: AbortSignal
  /** Set 'cumulative' only if running on legacy Chrome Canary Origin Trial builds. */
  streamingChunkMode?: 'delta' | 'cumulative'
  onPhase?: (phase: ChromeLocalPipelinePhase) => void
  onIntermediateChunk?: (englishDelta: string) => void
}

export interface ChromeLocalPromptResult {
  content: string
  model: 'gemini-nano'
  provider: 'chrome_local'
  outputLanguage: ChromeAILanguageCode
  usedTranslationPipeline: boolean
  truncatedInput: boolean
  latencyMs: number
  inputUsage?: number
  inputQuota?: number
}

export interface ChromeLocalStreamChunk {
  delta: string
  done: boolean
  phase: ChromeLocalPipelinePhase
  usedTranslationPipeline: boolean
}

export interface ChromeLocalProviderOptions {
  runtime?: ChromeAIRuntime
  sessionPool?: ChromeAISessionPool
  defaultSystemPrompt?: string
  defaultOutputLanguage?: ChromeAILanguageCode
  autoDetectVietnamese?: boolean
  defaultTemperature?: number
  defaultTopK?: number
  streamingChunkMode?: 'delta' | 'cumulative'
}

const DIRECT_LANGUAGE_SET = new Set<string>(CHROME_AI_DIRECT_LANGUAGES)
const VIETNAMESE_CHAR_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

export function looksLikeVietnamese(text: string): boolean {
  return VIETNAMESE_CHAR_RE.test(text)
}

export function isDirectLanguage(lang: string | undefined): lang is ChromeAIDirectLanguage {
  return typeof lang === 'string' && DIRECT_LANGUAGE_SET.has(lang.toLowerCase())
}

async function* iterateStreamChunks(
  stream: ReadableStream<string> | AsyncIterable<string>,
  signal?: AbortSignal
): AsyncGenerator<string> {
  const maybeReadable = stream as ReadableStream<string>
  if (typeof maybeReadable.getReader === 'function') {
    const reader = maybeReadable.getReader()
    try {
      while (true) {
        if (signal?.aborted) {
          await reader.cancel().catch(() => {})
          throw new ChromeAIError('chrome-ai.aborted', 'Text generation was aborted.')
        }
        const { done, value } = await reader.read()
        if (done) break
        if (typeof value === 'string' && value.length > 0) {
          yield value
        }
      }
    } finally {
      reader.releaseLock()
    }
    return
  }

  for await (const chunk of stream as AsyncIterable<string>) {
    if (signal?.aborted) {
      throw new ChromeAIError('chrome-ai.aborted', 'Text generation was aborted.')
    }
    if (typeof chunk === 'string' && chunk.length > 0) {
      yield chunk
    }
  }
}

export class ChromeLocalProvider {
  readonly id = 'chrome_local'
  readonly name = 'Chrome Built-in AI (Gemini Nano - Local)'
  readonly keyless = true

  private readonly runtime?: ChromeAIRuntime
  private readonly pool: ChromeAISessionPool
  private readonly defaultSystemPrompt?: string
  private readonly defaultOutputLanguage: ChromeAILanguageCode
  private readonly autoDetectVietnamese: boolean
  private readonly defaultTemperature?: number
  private readonly defaultTopK?: number
  private readonly streamingChunkMode: 'delta' | 'cumulative'

  constructor(options: ChromeLocalProviderOptions = {}) {
    this.runtime = options.runtime
    this.pool = options.sessionPool ?? defaultChromeAISessionPool
    this.defaultSystemPrompt = options.defaultSystemPrompt
    this.defaultOutputLanguage = options.defaultOutputLanguage ?? 'en'
    this.autoDetectVietnamese = options.autoDetectVietnamese ?? true
    this.defaultTemperature = options.defaultTemperature
    this.defaultTopK = options.defaultTopK
    this.streamingChunkMode = options.streamingChunkMode ?? 'delta'
  }

  async checkStatus(requireVietnameseTranslators = true): Promise<ChromeLocalAIStatus> {
    return checkChromeLocalAIStatus({
      runtime: this.runtime,
      requireVietnameseTranslators
    })
  }

  private resolveTargetLanguage(prompt: string, options: ChromeLocalPromptOptions): ChromeAILanguageCode {
    if (options.outputLanguage) {
      return options.outputLanguage.toLowerCase() as ChromeAILanguageCode
    }
    const autoVi = options.autoDetectVietnamese ?? this.autoDetectVietnamese
    if (autoVi && looksLikeVietnamese(prompt)) {
      return 'vi'
    }
    return this.defaultOutputLanguage
  }

  private async ensureReady(needsVietnamesePipeline: boolean): Promise<ChromeLocalAIStatus> {
    const status = await this.checkStatus(needsVietnamesePipeline)
    if (status.overallStatus === 'READY') return status
    if (status.overallStatus === 'NEEDS_DOWNLOAD') {
      throw new ChromeAIError(
        'chrome-ai.needs-download',
        status.reason || 'Chrome Built-in AI model must be downloaded before use.',
        { status, fallbackSuggested: true, messageParams: { apiName: 'LanguageModel' } }
      )
    }
    if (status.overallStatus === 'DOWNLOADING') {
      throw new ChromeAIError(
        'chrome-ai.downloading',
        status.reason || 'Chrome Built-in AI model is currently downloading.',
        { status, fallbackSuggested: true, messageParams: { apiName: 'LanguageModel' } }
      )
    }
    throw new ChromeAIError(
      status.browserSupported ? 'chrome-ai.unavailable' : 'chrome-ai.unsupported',
      status.reason || 'Browser or device does not support Chrome Built-in AI.',
      { status, fallbackSuggested: true, messageParams: { apiName: 'LanguageModel' } }
    )
  }

  private async prepareExecution(
    prompt: string,
    options: ChromeLocalPromptOptions
  ): Promise<{
    targetLanguage: ChromeAILanguageCode
    needsViPipeline: boolean
    englishOrDirectPrompt: string
    sessionConfig: PooledSessionConfig
  }> {
    if (options.signal?.aborted) {
      throw new ChromeAIError('chrome-ai.aborted', 'Request was aborted.')
    }
    const cleanPrompt = String(prompt ?? '').trim()
    if (!cleanPrompt) {
      throw new ChromeAIError('chrome-ai.invalid-input', 'Prompt cannot be empty.', {
        fallbackSuggested: false,
        messageParams: { detail: 'Prompt cannot be empty' }
      })
    }

    const targetLanguage = this.resolveTargetLanguage(cleanPrompt, options)
    const needsViPipeline = targetLanguage === 'vi'
    const lmLanguage: ChromeAIDirectLanguage = isDirectLanguage(targetLanguage) ? targetLanguage : 'en'

    options.onPhase?.('checking')
    await this.ensureReady(needsViPipeline)

    const rawSystemPrompt = options.systemPrompt ?? this.defaultSystemPrompt
    let effectiveSystemPrompt = rawSystemPrompt
    let effectivePrompt = cleanPrompt

    if (needsViPipeline) {
      options.onPhase?.('translating-input')
      const viToEn = await this.pool.acquireTranslator('vi', 'en', {
        signal: options.signal,
        runtime: this.runtime
      })
      try {
        if (looksLikeVietnamese(cleanPrompt)) {
          effectivePrompt = await viToEn.translate(cleanPrompt, { signal: options.signal })
        }
        if (rawSystemPrompt && looksLikeVietnamese(rawSystemPrompt)) {
          effectiveSystemPrompt = await viToEn.translate(rawSystemPrompt, { signal: options.signal })
        }
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
        throw toChromeAIError(err, 'chrome-ai.translation-failed')
      }
    }

    const sessionConfig: PooledSessionConfig = {
      systemPrompt: effectiveSystemPrompt,
      initialPrompts: options.initialPrompts,
      temperature: options.temperature ?? this.defaultTemperature,
      topK: options.topK ?? this.defaultTopK,
      expectedOutputs: [{ type: 'text', languages: [lmLanguage] }]
    }

    return {
      targetLanguage,
      needsViPipeline,
      englishOrDirectPrompt: effectivePrompt,
      sessionConfig
    }
  }

  private async runPromptWithQuotaRecovery(
    sessionConfig: PooledSessionConfig,
    inputPrompt: string,
    options: ChromeLocalPromptOptions
  ): Promise<{ output: string; truncated: boolean; inputUsage?: number; inputQuota?: number }> {
    const runtime = resolveChromeAIRuntime(this.runtime)
    let session: LanguageModelSession | null = null
    let truncated = false

    try {
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime
      })
      const fitted = await fitPromptToSessionQuota(session, inputPrompt, { signal: options.signal })
      truncated = fitted.truncated

      const output = await session.prompt(fitted.prompt, {
        signal: options.signal,
        ...(options.responseConstraint ? { responseConstraint: options.responseConstraint } : {})
      })

      return {
        output,
        truncated,
        inputUsage: session.inputUsage,
        inputQuota: session.inputQuota
      }
    } catch (err) {
      if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
      if (!isQuotaExceededError(err)) throw toChromeAIError(err)

      // QuotaExceededError recovery: destroy current clone, rebuild a clean base session,
      // truncate input aggressively, and retry once.
      if (session) {
        try { session.destroy() } catch {}
        session = null
      }
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime,
        forceRecreate: true
      })
      const fallbackLimit = Math.max(128, Math.floor(inputPrompt.length * 0.5))
      const shortened = truncateTextToFitChars(inputPrompt, fallbackLimit)
      try {
        const output = await session.prompt(shortened, {
          signal: options.signal,
          ...(options.responseConstraint ? { responseConstraint: options.responseConstraint } : {})
        })
        return {
          output,
          truncated: true,
          inputUsage: session.inputUsage,
          inputQuota: session.inputQuota
        }
      } catch (retryErr) {
        throw toChromeAIError(retryErr)
      }
    } finally {
      if (session) {
        try { session.destroy() } catch {}
      }
    }
  }

  async prompt(
    input: string,
    options: ChromeLocalPromptOptions = {}
  ): Promise<ChromeLocalPromptResult> {
    const startedAt = Date.now()
    const {
      targetLanguage,
      needsViPipeline,
      englishOrDirectPrompt,
      sessionConfig
    } = await this.prepareExecution(input, options)

    options.onPhase?.('generating')
    const raw = await this.runPromptWithQuotaRecovery(sessionConfig, englishOrDirectPrompt, options)

    let finalContent = raw.output
    if (needsViPipeline) {
      options.onPhase?.('translating-output')
      const enToVi = await this.pool.acquireTranslator('en', 'vi', {
        signal: options.signal,
        runtime: this.runtime
      })
      try {
        finalContent = await enToVi.translate(raw.output, { signal: options.signal })
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
        throw toChromeAIError(err, 'chrome-ai.translation-failed')
      }
    }

    return {
      content: finalContent,
      model: 'gemini-nano',
      provider: 'chrome_local',
      outputLanguage: targetLanguage,
      usedTranslationPipeline: needsViPipeline,
      truncatedInput: raw.truncated,
      latencyMs: Date.now() - startedAt,
      inputUsage: raw.inputUsage,
      inputQuota: raw.inputQuota
    }
  }

  async *promptStreaming(
    input: string,
    options: ChromeLocalPromptOptions = {}
  ): AsyncGenerator<ChromeLocalStreamChunk> {
    const {
      needsViPipeline,
      englishOrDirectPrompt,
      sessionConfig
    } = await this.prepareExecution(input, options)

    const runtime = resolveChromeAIRuntime(this.runtime)
    const chunkMode = options.streamingChunkMode ?? this.streamingChunkMode
    options.onPhase?.('generating')

    let session: LanguageModelSession | null = null
    let englishAccumulated = ''

    const runStreamOnce = async function* (
      targetSession: LanguageModelSession,
      promptText: string
    ): AsyncGenerator<string> {
      const stream = targetSession.promptStreaming(promptText, {
        signal: options.signal,
        ...(options.responseConstraint ? { responseConstraint: options.responseConstraint } : {})
      })
      let prev = ''
      for await (const rawChunk of iterateStreamChunks(stream, options.signal)) {
        let delta = rawChunk
        if (chunkMode === 'cumulative') {
          delta = rawChunk.startsWith(prev) ? rawChunk.slice(prev.length) : rawChunk
          prev = rawChunk
        }
        if (delta.length > 0) yield delta
      }
    }

    try {
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime
      })
      const fitted = await fitPromptToSessionQuota(session, englishOrDirectPrompt, {
        signal: options.signal
      })

      try {
        for await (const delta of runStreamOnce(session, fitted.prompt)) {
          if (needsViPipeline) {
            englishAccumulated += delta
            options.onIntermediateChunk?.(delta)
          } else {
            yield {
              delta,
              done: false,
              phase: 'generating',
              usedTranslationPipeline: false
            }
          }
        }
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
        if (!isQuotaExceededError(err)) throw toChromeAIError(err)

        // Quota recovery before any partial output breaks Vietnamese translation
        if (session) {
          try { session.destroy() } catch {}
          session = null
        }
        englishAccumulated = ''
        session = await this.pool.cloneSession(sessionConfig, {
          signal: options.signal,
          runtime,
          forceRecreate: true
        })
        const shortened = truncateTextToFitChars(
          englishOrDirectPrompt,
          Math.max(128, Math.floor(englishOrDirectPrompt.length * 0.5))
        )
        for await (const delta of runStreamOnce(session, shortened)) {
          if (needsViPipeline) {
            englishAccumulated += delta
            options.onIntermediateChunk?.(delta)
          } else {
            yield {
              delta,
              done: false,
              phase: 'generating',
              usedTranslationPipeline: false
            }
          }
        }
      }
    } finally {
      if (session) {
        try { session.destroy() } catch {}
      }
    }

    if (needsViPipeline) {
      if (options.signal?.aborted) {
        throw new ChromeAIError('chrome-ai.aborted', 'Text generation was aborted.')
      }
      options.onPhase?.('translating-output')
      const enToVi = await this.pool.acquireTranslator('en', 'vi', {
        signal: options.signal,
        runtime: this.runtime
      })
      let vietnameseOutput = ''
      try {
        vietnameseOutput = await enToVi.translate(englishAccumulated, { signal: options.signal })
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
        throw toChromeAIError(err, 'chrome-ai.translation-failed')
      }
      if (vietnameseOutput.length > 0) {
        yield {
          delta: vietnameseOutput,
          done: false,
          phase: 'translating-output',
          usedTranslationPipeline: true
        }
      }
    }

    yield {
      delta: '',
      done: true,
      phase: needsViPipeline ? 'translating-output' : 'generating',
      usedTranslationPipeline: needsViPipeline
    }
  }

  /**
   * Generates multiple variants from the same `systemPrompt` context by cloning
   * a single pooled base session via `session.clone()`.
   */
  async generateVariants(
    prompts: string[],
    options: ChromeLocalPromptOptions = {}
  ): Promise<ChromeLocalPromptResult[]> {
    const results: ChromeLocalPromptResult[] = []
    for (const item of prompts) {
      if (options.signal?.aborted) {
        throw new ChromeAIError('chrome-ai.aborted', 'Variant generation was aborted.')
      }
      results.push(await this.prompt(item, options))
    }
    return results
  }

  /** Releases all pooled `LanguageModel` and `Translator` sessions to free VRAM/RAM. */
  destroy(): void {
    this.pool.destroyAll()
  }
}

export function createChromeLocalProvider(
  options: ChromeLocalProviderOptions = {}
): ChromeLocalProvider {
  return new ChromeLocalProvider(options)
}
