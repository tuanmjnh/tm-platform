import {
  ChromeAIError,
  ChromeAIModelNotReadyError,
  ChromeAIUnsupportedError,
  isAbortError,
  toChromeAIError
} from './errors'
import {
  ChromeLocalProvider,
  looksLikeVietnamese,
  type ChromeLocalPromptOptions,
  type ChromeLocalPromptResult,
  type ChromeLocalStreamChunk
} from './provider'
import {
  ChromeAISessionPool,
  defaultChromeAISessionPool
} from './sessionPool'
import { normalizeChromeAvailability, resolveChromeAIRuntime } from './status'
import type {
  AICreateMonitor,
  ChromeAIAvailability,
  ChromeAIRuntime,
  ChromeAITaskType,
  DownloadProgressEvent,
  LanguageDetectionResult,
  LanguageDetectorCreateOptions,
  ProofreadResult,
  ProofreaderCreateOptions,
  RewriterCreateOptions,
  RewriterTone,
  SummarizerCreateOptions,
  WriterCreateOptions
} from './types'

export interface HighLevelTaskOptions {
  runtime?: ChromeAIRuntime
  sessionPool?: ChromeAISessionPool
  signal?: AbortSignal
  /** Automatically trigger download when status is `downloadable` (default: false — requires user activation). */
  autoDownload?: boolean
  onDownloadProgress?: (percent: number, event: DownloadProgressEvent) => void
}

export interface GenerateTextOptions extends ChromeLocalPromptOptions, HighLevelTaskOptions {}

export interface StreamTextOptions extends GenerateTextOptions {
  /**
   * Controls how Vietnamese (`vi`) streaming behaves:
   * - `'sentence'`: translates completed English sentences/paragraphs as they arrive
   * - `'full'` (default): translates the complete English output at the end for best accuracy
   */
  viStreamMode?: 'full' | 'sentence'
}

export type StreamTextChunkHandler = (delta: string, meta: ChromeLocalStreamChunk) => void

/**
 * Generates text using Chrome Built-in AI (`LanguageModel`), automatically applying
 * the `vi -> en -> LanguageModel -> en -> vi` pipeline when `outputLanguage === 'vi'`
 * (or Vietnamese is auto-detected) and calling `LanguageModel` directly for `en`, `ja`,
 * `es`, `fr`, and `de`.
 */
export async function generateText(
  prompt: string,
  options: GenerateTextOptions = {}
): Promise<ChromeLocalPromptResult> {
  const provider = new ChromeLocalProvider({
    runtime: options.runtime,
    sessionPool: options.sessionPool ?? defaultChromeAISessionPool
  })
  return provider.prompt(prompt, options)
}

function splitCompleteSentences(buffer: string): { ready: string[]; rest: string } {
  const ready: string[] = []
  let remaining = buffer
  const boundaryRe = /^([\s\S]*?(?:[.!?]\s+|\n{2,}))([\s\S]*)$/
  while (true) {
    const match = boundaryRe.exec(remaining)
    if (!match) break
    const segment = match[1]!.trim()
    if (segment) ready.push(segment)
    remaining = match[2]!
  }
  return { ready, rest: remaining }
}

/**
 * Streams text from Chrome Built-in AI (`LanguageModel`), calling `onChunk` for each
 * emitted delta and returning the full concatenated output string.
 */
export async function streamText(
  prompt: string,
  options: StreamTextOptions = {},
  onChunk?: StreamTextChunkHandler
): Promise<string> {
  const pool = options.sessionPool ?? defaultChromeAISessionPool
  const provider = new ChromeLocalProvider({
    runtime: options.runtime,
    sessionPool: pool
  })

  const isSentenceViMode =
    options.viStreamMode === 'sentence'
    && (options.outputLanguage === 'vi' || (!options.outputLanguage && looksLikeVietnamese(prompt)))

  if (!isSentenceViMode) {
    let full = ''
    for await (const chunk of provider.promptStreaming(prompt, options)) {
      if (chunk.delta) {
        full += chunk.delta
      }
      onChunk?.(chunk.delta, chunk)
    }
    return full
  }

  // Incremental sentence-by-sentence translation streaming for Vietnamese
  let englishBuffer = ''
  let translatedFull = ''
  const pendingEnglish: string[] = []

  for await (const chunk of provider.promptStreaming(prompt, {
    ...options,
    outputLanguage: 'en',
    onIntermediateChunk: undefined
  })) {
    if (chunk.delta) {
      englishBuffer += chunk.delta
      const { ready, rest } = splitCompleteSentences(englishBuffer)
      englishBuffer = rest
      if (ready.length > 0) {
        const enToVi = await pool.acquireTranslator('en', 'vi', {
          signal: options.signal,
          runtime: options.runtime
        })
        for (const sentence of ready) {
          const vi = await enToVi.translate(sentence, { signal: options.signal })
          const delta = translatedFull ? ` ${vi}` : vi
          translatedFull += delta
          onChunk?.(delta, {
            delta,
            done: false,
            phase: 'translating-output',
            usedTranslationPipeline: true
          })
        }
      }
    }
    if (chunk.done && englishBuffer.trim()) {
      pendingEnglish.push(englishBuffer.trim())
    }
  }

  if (pendingEnglish.length > 0) {
    const enToVi = await pool.acquireTranslator('en', 'vi', {
      signal: options.signal,
      runtime: options.runtime
    })
    const vi = await enToVi.translate(pendingEnglish.join(' '), { signal: options.signal })
    const delta = translatedFull ? ` ${vi}` : vi
    translatedFull += delta
    onChunk?.(delta, {
      delta,
      done: false,
      phase: 'translating-output',
      usedTranslationPipeline: true
    })
  }

  onChunk?.('', {
    delta: '',
    done: true,
    phase: 'translating-output',
    usedTranslationPipeline: true
  })

  return translatedFull
}

// ---------------------------------------------------------------------------
// extractJSON
// ---------------------------------------------------------------------------

export interface ExtractJSONOptions<T = unknown> extends HighLevelTaskOptions {
  /** Optional JSON Schema passed to `LanguageModelSession.prompt(..., { responseConstraint })`. */
  responseSchema?: Record<string, unknown>
  /** Optional validator/transformer applied to the parsed JSON object. */
  validate?: (value: unknown) => T
  temperature?: number
  topK?: number
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim()
  const fenceMatch = trimmed.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i)
  return fenceMatch ? fenceMatch[1]!.trim() : trimmed
}

function parseJsonSafe(raw: string): unknown {
  const cleaned = stripMarkdownFences(raw)
  try {
    return JSON.parse(cleaned)
  } catch {
    // Try extracting first balanced JSON object or array
    const objStart = cleaned.indexOf('{')
    const arrStart = cleaned.indexOf('[')
    let start = -1
    if (objStart >= 0 && arrStart >= 0) start = Math.min(objStart, arrStart)
    else start = Math.max(objStart, arrStart)

    if (start >= 0) {
      const openChar = cleaned[start]
      const closeChar = openChar === '{' ? '}' : ']'
      const end = cleaned.lastIndexOf(closeChar)
      if (end > start) {
        try {
          return JSON.parse(cleaned.slice(start, end + 1))
        } catch {
          // Fall through to structured error
        }
      }
    }
    throw new ChromeAIError(
      'chrome-ai.json-parse-failed',
      `Không thể parse JSON hợp lệ từ phản hồi của Gemini Nano: ${cleaned.slice(0, 160)}`,
      { fallbackSuggested: false }
    )
  }
}

/**
 * Extracts structured JSON of type `T` from unstructured text using Gemini Nano.
 * Uses Chrome's native `responseConstraint` JSON Schema when `options.responseSchema`
 * is provided (falling back automatically if the runtime rejects `responseConstraint`).
 */
export async function extractJSON<T = Record<string, unknown>>(
  text: string,
  schemaDescription: string,
  options: ExtractJSONOptions<T> = {}
): Promise<T> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Input text for extractJSON cannot be empty.', {
      fallbackSuggested: false
    })
  }

  const provider = new ChromeLocalProvider({
    runtime: options.runtime,
    sessionPool: options.sessionPool ?? defaultChromeAISessionPool
  })

  const systemPrompt =
    'You are a strict JSON extraction engine. Return ONLY valid JSON matching the requested schema. Do not include markdown, prose, or explanations.'
  const userPrompt = [
    `Target JSON schema / structure:\n${schemaDescription.trim()}`,
    `Source text:\n${text.trim()}`,
    'Output valid JSON only:'
  ].join('\n\n')

  let rawOutput: string
  try {
    const res = await provider.prompt(userPrompt, {
      systemPrompt,
      outputLanguage: 'en',
      temperature: options.temperature ?? 0.1,
      topK: options.topK,
      signal: options.signal,
      ...(options.responseSchema ? { responseConstraint: options.responseSchema } : {})
    })
    rawOutput = res.content
  } catch (err) {
    if (options.responseSchema && !isAbortError(err) && !(err instanceof ChromeAIUnsupportedError) && !(err instanceof ChromeAIModelNotReadyError)) {
      // Retry once without responseConstraint in case runtime rejects schema features
      const res = await provider.prompt(userPrompt, {
        systemPrompt,
        outputLanguage: 'en',
        temperature: options.temperature ?? 0.1,
        topK: options.topK,
        signal: options.signal
      })
      rawOutput = res.content
    } else {
      throw err
    }
  }

  const parsed = parseJsonSafe(rawOutput)
  if (options.validate) {
    return options.validate(parsed)
  }
  return parsed as T
}

// ---------------------------------------------------------------------------
// translateObject (recursive i18n JSON translator with placeholder preservation)
// ---------------------------------------------------------------------------

export interface TranslateObjectProgress {
  completed: number
  total: number
  percent: number
  path: string
}

export interface TranslateObjectOptions extends HighLevelTaskOptions {
  /** Custom regex list for placeholders to preserve verbatim. */
  placeholderPatterns?: RegExp[]
}

const DEFAULT_PLACEHOLDER_PATTERNS: readonly RegExp[] = [
  /\{\{[^}]+\}\}/g,
  /\{[A-Za-z0-9_.-]+\}/g,
  /\$\{[^}]+\}/g,
  /%(?:\d+\$)?[sdif]/g
]

function maskPlaceholders(
  text: string,
  patterns: readonly RegExp[]
): { masked: string; tokens: string[] } {
  const tokens: string[] = []
  let masked = text
  for (const pattern of patterns) {
    const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`)
    masked = masked.replace(re, (match) => {
      const idx = tokens.length
      tokens.push(match)
      return `__TM_PH_${idx}__`
    })
  }
  return { masked, tokens }
}

function restorePlaceholders(text: string, tokens: string[]): string {
  return text.replace(/__TM_PH_(\d+)__/g, (full, idxStr) => {
    const idx = Number.parseInt(idxStr, 10)
    return idx >= 0 && idx < tokens.length ? tokens[idx]! : full
  })
}

function countTranslatableStrings(value: unknown): number {
  if (typeof value === 'string') return value.trim().length > 0 ? 1 : 0
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countTranslatableStrings(item), 0)
  if (value && typeof value === 'object') {
    return Object.values(value).reduce((sum, item) => sum + countTranslatableStrings(item), 0)
  }
  return 0
}

/**
 * Recursively translates all non-empty string values in a JSON/i18n object
 * from `sourceLang` to `targetLang`, preserving placeholders (`{name}`, `{{count}}`,
 * `${val}`, `%s`) and skipping empty strings and non-string primitives.
 */
export async function translateObject<T>(
  jsonObj: T,
  sourceLang: string,
  targetLang: string,
  onProgress?: (progress: TranslateObjectProgress) => void,
  options: TranslateObjectOptions = {}
): Promise<T> {
  if (options.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', 'Quá trình dịch object đã bị hủy.', {
      fallbackSuggested: false
    })
  }
  if (!sourceLang?.trim() || !targetLang?.trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'sourceLang và targetLang là bắt buộc.', {
      fallbackSuggested: false
    })
  }

  const total = countTranslatableStrings(jsonObj)
  if (total === 0) {
    onProgress?.({ completed: 0, total: 0, percent: 100, path: '' })
    return structuredCloneSafe(jsonObj)
  }

  const runtime = resolveChromeAIRuntime(options.runtime)
  if (!runtime.Translator?.availability || !runtime.Translator?.create) {
    throw new ChromeAIUnsupportedError('Trình duyệt không hỗ trợ Translator API.', {
      taskType: 'translator'
    })
  }

  const avail = normalizeChromeAvailability(
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  )
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(
      `Gói dịch ${sourceLang} -> ${targetLang} không khả dụng trên thiết bị này.`,
      { code: 'chrome-ai.unavailable', taskType: 'translator' }
    )
  }
  if ((avail === 'downloadable' || avail === 'downloading') && !options.autoDownload) {
    throw new ChromeAIModelNotReadyError(
      `Gói dịch ${sourceLang} -> ${targetLang} cần được tải về (${avail}).`,
      { taskType: 'translator', availability: avail }
    )
  }

  const pool = options.sessionPool ?? defaultChromeAISessionPool
  const translator = await pool.acquireTranslator(sourceLang, targetLang, {
    signal: options.signal,
    runtime
  })
  const patterns = options.placeholderPatterns ?? DEFAULT_PLACEHOLDER_PATTERNS
  let completed = 0

  async function walk(node: unknown, path: string): Promise<unknown> {
    if (options.signal?.aborted) {
      throw new ChromeAIError('chrome-ai.aborted', 'Quá trình dịch object đã bị hủy.', {
        fallbackSuggested: false
      })
    }
    if (typeof node === 'string') {
      if (!node.trim()) return node
      const { masked, tokens } = maskPlaceholders(node, patterns)
      let translated: string
      try {
        translated = await translator.translate(masked, { signal: options.signal })
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
        throw toChromeAIError(err, 'chrome-ai.translation-failed')
      }
      const restored = restorePlaceholders(translated, tokens)
      completed++
      onProgress?.({
        completed,
        total,
        percent: Math.round((completed / total) * 100),
        path
      })
      return restored
    }
    if (Array.isArray(node)) {
      const out: unknown[] = []
      for (let i = 0; i < node.length; i++) {
        out.push(await walk(node[i], `${path}[${i}]`))
      }
      return out
    }
    if (node && typeof node === 'object') {
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        out[k] = await walk(v, path ? `${path}.${k}` : k)
      }
      return out
    }
    return node
  }

  return (await walk(jsonObj, '')) as T
}

function structuredCloneSafe<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value)
  }
  return JSON.parse(JSON.stringify(value)) as T
}

// ---------------------------------------------------------------------------
// Small Expert Model Wrappers: Summarizer, Writer, Rewriter, Proofreader, LanguageDetector
// ---------------------------------------------------------------------------

async function runSmallExpertTask<
  TOpts extends Record<string, unknown>,
  TInst extends { destroy?(): void },
  TResult
>(
  taskType: ChromeAITaskType,
  api: {
    availability(opts?: any): Promise<ChromeAIAvailability>
    create(opts?: any): Promise<TInst>
  } | undefined,
  apiLabel: string,
  createOptions: TOpts,
  taskOptions: HighLevelTaskOptions,
  execute: (instance: TInst) => Promise<TResult>
): Promise<TResult> {
  if (taskOptions.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', `Tác vụ ${apiLabel} đã bị hủy.`, {
      fallbackSuggested: false
    })
  }
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Trình duyệt không hỗ trợ ${apiLabel} API.`, { taskType })
  }

  const avail = normalizeChromeAvailability(await api.availability(createOptions))
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(`${apiLabel} không khả dụng trên thiết bị này.`, {
      code: 'chrome-ai.unavailable',
      taskType
    })
  }
  if ((avail === 'downloadable' || avail === 'downloading') && !taskOptions.autoDownload) {
    throw new ChromeAIModelNotReadyError(
      `${apiLabel} cần được tải về trước khi sử dụng (${avail}).`,
      { taskType, availability: avail }
    )
  }

  const monitor = (m: AICreateMonitor) => {
    m?.addEventListener?.('downloadprogress', (event) => {
      const loaded = typeof event?.loaded === 'number' ? Math.max(0, Math.min(1, event.loaded)) : 0
      taskOptions.onDownloadProgress?.(Math.round(loaded * 100), { loaded, total: event?.total })
    })
  }

  let instance: TInst | null = null
  try {
    instance = await api.create({
      ...createOptions,
      signal: taskOptions.signal,
      monitor
    })
    return await execute(instance)
  } catch (err) {
    if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
    if (err instanceof ChromeAIError) throw err
    throw toChromeAIError(err)
  } finally {
    try {
      instance?.destroy?.()
    } catch {
      // Ignore cleanup errors
    }
  }
}

export interface SummarizeOptions
  extends Omit<SummarizerCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {
  context?: string
}

/** Summarizes text using Chrome's `Summarizer` API (`summarizer_small_expert_model`). */
export async function summarize(
  text: string,
  options: SummarizeOptions = {}
): Promise<string> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Văn bản cần tóm tắt không được để trống.', {
      fallbackSuggested: false
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  return runSmallExpertTask(
    'summarizer',
    runtime.Summarizer,
    'Summarizer (summarizer_small_expert_model)',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    instance => instance.summarize(text, { context, signal })
  )
}

export interface WriteOptions
  extends Omit<WriterCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {
  context?: string
}

/** Drafts text using Chrome's `Writer` API. */
export async function write(
  prompt: string,
  options: WriteOptions = {}
): Promise<string> {
  if (!String(prompt ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Prompt cho Writer không được để trống.', {
      fallbackSuggested: false
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  return runSmallExpertTask(
    'writer',
    runtime.Writer,
    'Writer',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    instance => instance.write(prompt, { context, signal })
  )
}

export interface RewriteOptions
  extends Omit<RewriterCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {
  context?: string
}

/** Rewrites text with a target tone/format/length using Chrome's `Rewriter` API. */
export async function rewrite(
  text: string,
  toneOrOptions: RewriterTone | RewriteOptions = {}
): Promise<string> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Văn bản cần viết lại không được để trống.', {
      fallbackSuggested: false
    })
  }
  const options: RewriteOptions =
    typeof toneOrOptions === 'string' ? { tone: toneOrOptions } : toneOrOptions
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  return runSmallExpertTask(
    'rewriter',
    runtime.Rewriter,
    'Rewriter',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    instance => instance.rewrite(text, { context, signal })
  )
}

export interface ProofreadOptions
  extends Omit<ProofreaderCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {}

/** Proofreads text for grammar/spelling using Chrome's `Proofreader` API (`proofreader_small_expert_model`). */
export async function proofread(
  text: string,
  options: ProofreadOptions = {}
): Promise<ProofreadResult> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Văn bản cần soát lỗi không được để trống.', {
      fallbackSuggested: false
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options
  return runSmallExpertTask(
    'proofreader',
    runtime.Proofreader,
    'Proofreader (proofreader_small_expert_model)',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    instance => instance.proofread(text, { signal })
  )
}

export interface DetectLanguageOptions
  extends Omit<LanguageDetectorCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {}

/** Detects the language(s) of input text using Chrome's `LanguageDetector` API. */
export async function detectLanguage(
  text: string,
  options: DetectLanguageOptions = {}
): Promise<LanguageDetectionResult[]> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Văn bản cần nhận diện ngôn ngữ không được để trống.', {
      fallbackSuggested: false
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options
  return runSmallExpertTask(
    'language-detector',
    runtime.LanguageDetector,
    'LanguageDetector',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    instance => instance.detect(text, { signal })
  )
}
