import { ChromeAIUnsupportedError, isAbortError } from './errors'
import {
  detectLanguage,
  extractJSON,
  generateText,
  proofreadText,
  rewriteText,
  summarizeText,
  translateText,
  writeDraft,
  type DetectLanguageOptions,
  type ExtractJSONOptions,
  type GenerateTextOptions,
  type ProofreadOptions,
  type RewriteOptions,
  type SummarizeOptions,
  type TranslateTextOptions,
  type WriteOptions
} from './pipeline'
import type { ChromeAISessionPool } from './sessionPool'
import type {
  ChromeAILanguageCode,
  ChromeAIRuntime,
  LanguageDetectionResult,
  ProofreadResult,
  RewriterTone
} from './types'

export type SmartTaskKind =
  | 'translate'
  | 'detect-language'
  | 'summarize'
  | 'write'
  | 'rewrite'
  | 'proofread'
  | 'generate'
  | 'extract-json'

export interface SmartDispatchResult<T> {
  result: T
  apiUsed:
    | 'Translator'
    | 'LanguageDetector'
    | 'Summarizer'
    | 'Writer'
    | 'Rewriter'
    | 'Proofreader'
    | 'LanguageModel'
  modelUsed: string
  fallbackUsed: boolean
  latencyMs: number
}

export interface TaskDispatcherOptions {
  runtime?: ChromeAIRuntime
  sessionPool?: ChromeAISessionPool
  /** Allow falling back to 4GB `LanguageModel` when a Small Expert Model is unavailable (default: true). */
  allowLanguageModelFallback?: boolean
  defaultOutputLanguage?: ChromeAILanguageCode
}

function shouldFallbackToLanguageModel(err: unknown, allowFallback: boolean): boolean {
  if (!allowFallback || isAbortError(err)) return false
  return err instanceof ChromeAIUnsupportedError
}

/**
 * Smart task dispatcher (`smartRouter`) that automatically selects the lightest
 * optimal Chrome Built-in AI model for each task (`Translator`, `Summarizer`,
 * `Writer`, `Rewriter`, `Proofreader`, `LanguageDetector`) and falls back to
 * `LanguageModel` (Gemini Nano) when an expert model is unavailable.
 */
export class TaskDispatcher {
  private readonly runtime?: ChromeAIRuntime
  private readonly sessionPool?: ChromeAISessionPool
  private readonly allowFallback: boolean
  private readonly defaultOutputLanguage: ChromeAILanguageCode

  constructor(options: TaskDispatcherOptions = {}) {
    this.runtime = options.runtime
    this.sessionPool = options.sessionPool
    this.allowFallback = options.allowLanguageModelFallback ?? true
    this.defaultOutputLanguage = options.defaultOutputLanguage ?? 'en'
  }

  private baseOpts<T extends { runtime?: ChromeAIRuntime; sessionPool?: ChromeAISessionPool }>(
    opts: T
  ): T {
    return {
      ...opts,
      runtime: opts.runtime ?? this.runtime,
      sessionPool: opts.sessionPool ?? this.sessionPool
    }
  }

  /** Routes translation strictly to `Translator` (`TranslateKit`). */
  async translate(
    text: string,
    sourceLang: string,
    targetLang: string,
    options: TranslateTextOptions = {}
  ): Promise<SmartDispatchResult<string>> {
    const startedAt = Date.now()
    const result = await translateText(text, sourceLang, targetLang, this.baseOpts(options))
    return {
      result,
      apiUsed: 'Translator',
      modelUsed: 'TranslateKit',
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    }
  }

  /** Routes language detection to `LanguageDetector` (`TranslateKit`). */
  async detectLanguage(
    text: string,
    options: DetectLanguageOptions = {}
  ): Promise<SmartDispatchResult<LanguageDetectionResult[]>> {
    const startedAt = Date.now()
    const result = await detectLanguage(text, this.baseOpts(options))
    return {
      result,
      apiUsed: 'LanguageDetector',
      modelUsed: 'TranslateKit',
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    }
  }

  /**
   * Prefers `Summarizer` (`summarizer_small_expert_model`); automatically falls back
   * to `LanguageModel` (`nano_v3_cpu_model`) if unavailable.
   */
  async summarize(
    text: string,
    options: SummarizeOptions = {}
  ): Promise<SmartDispatchResult<string>> {
    const startedAt = Date.now()
    const merged = this.baseOpts(options)
    try {
      const result = await summarizeText(text, merged)
      return {
        result,
        apiUsed: 'Summarizer',
        modelUsed: 'summarizer_small_expert_model',
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      }
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err
      const outLang = (merged.outputLanguage ?? this.defaultOutputLanguage) as ChromeAILanguageCode
      const res = await generateText(
        `Summarize the following text (type: ${merged.type ?? 'tldr'}, length: ${merged.length ?? 'medium'}, format: ${merged.format ?? 'plain-text'}):\n\n${text}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: outLang,
          systemPrompt: 'You are a concise summarization assistant.'
        }
      )
      return {
        result: res.content,
        apiUsed: 'LanguageModel',
        modelUsed: 'nano_v3_cpu_model',
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      }
    }
  }

  /**
   * Prefers `Writer` (`laya_en_wint8 / laya_ml_wint8`); falls back to `LanguageModel`
   * if unavailable.
   */
  async write(
    prompt: string,
    options: WriteOptions = {}
  ): Promise<SmartDispatchResult<string>> {
    const startedAt = Date.now()
    const merged = this.baseOpts(options)
    try {
      const result = await writeDraft(prompt, merged)
      return {
        result,
        apiUsed: 'Writer',
        modelUsed: 'laya_en_wint8 / laya_ml_wint8',
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      }
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err
      const outLang = (merged.outputLanguage ?? this.defaultOutputLanguage) as ChromeAILanguageCode
      const res = await generateText(
        `Draft content (tone: ${merged.tone ?? 'neutral'}, length: ${merged.length ?? 'medium'}, format: ${merged.format ?? 'plain-text'}):\n\n${prompt}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: outLang,
          systemPrompt: merged.sharedContext || 'You are a helpful writing assistant.'
        }
      )
      return {
        result: res.content,
        apiUsed: 'LanguageModel',
        modelUsed: 'nano_v3_cpu_model',
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      }
    }
  }

  /**
   * Prefers `Rewriter` (`laya_en_wint8 / laya_ml_wint8`); falls back to `LanguageModel`
   * if unavailable.
   */
  async rewrite(
    text: string,
    toneOrOptions: RewriterTone | RewriteOptions = {}
  ): Promise<SmartDispatchResult<string>> {
    const startedAt = Date.now()
    const opts: RewriteOptions = typeof toneOrOptions === 'string' ? { tone: toneOrOptions } : toneOrOptions
    const merged = this.baseOpts(opts)
    try {
      const result = await rewriteText(text, merged)
      return {
        result,
        apiUsed: 'Rewriter',
        modelUsed: 'laya_en_wint8 / laya_ml_wint8',
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      }
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err
      const outLang = (merged.outputLanguage ?? this.defaultOutputLanguage) as ChromeAILanguageCode
      const res = await generateText(
        `Rewrite the following text (tone: ${merged.tone ?? 'as-is'}, length: ${merged.length ?? 'as-is'}):\n\n${text}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: outLang,
          systemPrompt: 'Rewrite the provided text preserving its core meaning.'
        }
      )
      return {
        result: res.content,
        apiUsed: 'LanguageModel',
        modelUsed: 'nano_v3_cpu_model',
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      }
    }
  }

  /**
   * Prefers `Proofreader` (`proofreader_small_expert_model`); falls back to
   * `LanguageModel` returning `{ correctedInput, corrections: [] }` if unavailable.
   */
  async proofread(
    text: string,
    options: ProofreadOptions = {}
  ): Promise<SmartDispatchResult<ProofreadResult>> {
    const startedAt = Date.now()
    const merged = this.baseOpts(options)
    try {
      const result = await proofreadText(text, merged)
      return {
        result,
        apiUsed: 'Proofreader',
        modelUsed: 'proofreader_small_expert_model',
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      }
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err
      const res = await generateText(
        `Fix spelling, grammar, and punctuation errors in the following text without changing its tone or meaning. Return ONLY the corrected text:\n\n${text}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: 'en',
          temperature: 0.1
        }
      )
      return {
        result: { correctedInput: res.content, corrections: [] },
        apiUsed: 'LanguageModel',
        modelUsed: 'nano_v3_cpu_model',
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      }
    }
  }

  /** Routes free-form generation to `LanguageModel` (`nano_v3_cpu_model` + `vi <-> en` pipeline). */
  async generate(
    prompt: string,
    options: GenerateTextOptions = {}
  ): Promise<SmartDispatchResult<string>> {
    const startedAt = Date.now()
    const merged = this.baseOpts(options)
    const res = await generateText(prompt, {
      ...merged,
      outputLanguage: merged.outputLanguage ?? this.defaultOutputLanguage
    })
    return {
      result: res.content,
      apiUsed: 'LanguageModel',
      modelUsed: 'nano_v3_cpu_model',
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    }
  }

  /** Routes structured JSON extraction to `LanguageModel` (`nano_v3_cpu_model`). */
  async extractJSON<T = Record<string, unknown>>(
    text: string,
    schemaDescription: string,
    options: ExtractJSONOptions<T> = {}
  ): Promise<SmartDispatchResult<T>> {
    const startedAt = Date.now()
    const result = await extractJSON<T>(text, schemaDescription, this.baseOpts(options))
    return {
      result,
      apiUsed: 'LanguageModel',
      modelUsed: 'nano_v3_cpu_model',
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    }
  }
}

export function createTaskDispatcher(options: TaskDispatcherOptions = {}): TaskDispatcher {
  return new TaskDispatcher(options)
}

/** Default singleton smart router ready for 1-line task dispatch. */
export const smartRouter = new TaskDispatcher()
