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

export type TaskDownloadProgressHandler = (
  percent: number,
  event: DownloadProgressEvent
) => void

export interface HighLevelTaskOptions {
  runtime?: ChromeAIRuntime
  sessionPool?: ChromeAISessionPool
  signal?: AbortSignal
  /** Automatically trigger download when status is `downloadable` (default: false — requires user activation). */
  autoDownload?: boolean
  onDownloadProgress?: TaskDownloadProgressHandler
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
export type SimpleStreamChunkHandler = (delta: string) => void

function makeProgressMonitor(onProgress?: TaskDownloadProgressHandler): (m: AICreateMonitor) => void {
  return (m: AICreateMonitor) => {
    m?.addEventListener?.('downloadprogress', (event) => {
      const raw = typeof event?.loaded === 'number' && Number.isFinite(event.loaded) ? event.loaded : 0
      const loaded = Math.max(0, Math.min(1, raw))
      onProgress?.(Math.round(loaded * 100), { loaded, total: event?.total })
    })
  }
}

async function* iterateTextStream(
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
          throw new ChromeAIError('chrome-ai.aborted', 'Streaming generation was aborted.')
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
      throw new ChromeAIError('chrome-ai.aborted', 'Streaming generation was aborted.')
    }
    if (typeof chunk === 'string' && chunk.length > 0) {
      yield chunk
    }
  }
}

/**
 * Generates free-form text using Gemini Nano (`nano_v3_cpu_model`, ~4 GB).
 *
 * - Best languages: `en`, `ja`, `es`, `fr`, `de` (native) and `vi` (automatic 2-API `vi <-> en` pipeline).
 * - When to use: open-ended chat, ideation, post drafting, reasoning, and classification.
 *   Prefer `summarizeText` / `proofreadText` / `translateText` for specialized tasks.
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
 * Streams text incrementally from Gemini Nano (`nano_v3_cpu_model`, ~4 GB).
 *
 * - Best languages: `en`, `ja`, `es`, `fr`, `de` (native chunk streaming) and `vi` (`'full'` or `'sentence'` streaming).
 * - When to use: live typing UI for open-ended responses.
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
      if (chunk.delta) full += chunk.delta
      onChunk?.(chunk.delta, chunk)
    }
    return full
  }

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
// extractJSON (LanguageModel / nano_v3_cpu_model)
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
      `Failed to parse valid JSON from model output: ${cleaned.slice(0, 160)}`,
      { fallbackSuggested: false }
    )
  }
}

/**
 * Extracts structured JSON of type `T` from unstructured text using Gemini Nano
 * (`nano_v3_cpu_model`, ~4 GB). Uses native `responseConstraint` JSON Schema when
 * `options.responseSchema` is provided and falls back cleanly if unsupported.
 *
 * - Best languages: `en` (or any input when schema keys are English).
 * - When to use: parsing contacts, entities, metadata, or structured forms from messy text.
 */
export async function extractJSON<T = Record<string, unknown>>(
  text: string,
  schemaDescription: string,
  options: ExtractJSONOptions<T> = {}
): Promise<T> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Input text for extractJSON cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Input text cannot be empty' }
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
    if (
      options.responseSchema
      && !isAbortError(err)
      && !(err instanceof ChromeAIUnsupportedError)
      && !(err instanceof ChromeAIModelNotReadyError)
    ) {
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
  return options.validate ? options.validate(parsed) : (parsed as T)
}

// ---------------------------------------------------------------------------
// Group 1: Translator & LanguageDetector (TranslateKit, ~30-50 MB / pair)
// ---------------------------------------------------------------------------

export interface TranslateTextOptions extends HighLevelTaskOptions {
  /** Keep Translator instance cached in pool after call (default: false -> destroy immediately). */
  reuseSession?: boolean
}

/**
 * Translates plain text directly using Chrome's `Translator` API (`TranslateKit`, ~30-50 MB / pair).
 *
 * - Best languages: `vi`, `en`, `ja`, `es`, `fr`, `de`, `ko`, `zh`, etc.
 * - When to use: direct translation without loading the 4 GB `LanguageModel`.
 */
export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string,
  onProgressOrOptions?: TaskDownloadProgressHandler | TranslateTextOptions,
  maybeOptions: TranslateTextOptions = {}
): Promise<string> {
  const onProgress = typeof onProgressOrOptions === 'function'
    ? onProgressOrOptions
    : onProgressOrOptions?.onDownloadProgress
  const options: TranslateTextOptions = typeof onProgressOrOptions === 'function'
    ? maybeOptions
    : (onProgressOrOptions ?? maybeOptions)

  if (options.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', 'Translation request was aborted.', {
      fallbackSuggested: false
    })
  }
  if (!sourceLang?.trim() || !targetLang?.trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'sourceLang and targetLang are required.', {
      fallbackSuggested: false,
      messageParams: { detail: 'sourceLang and targetLang are required' }
    })
  }
  if (!String(text ?? '').trim()) return text
  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) return text

  const runtime = resolveChromeAIRuntime(options.runtime)
  if (!runtime.Translator?.availability || !runtime.Translator?.create) {
    throw new ChromeAIUnsupportedError('Browser does not support the Translator API.', {
      taskType: 'translator',
      messageParams: { apiName: 'Translator' }
    })
  }

  const avail = normalizeChromeAvailability(
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  )
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(
      `Translation pack ${sourceLang} -> ${targetLang} is unavailable on this device.`,
      {
        code: 'chrome-ai.unavailable',
        taskType: 'translator',
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    )
  }
  if ((avail === 'downloadable' || avail === 'downloading') && !options.autoDownload && !onProgress) {
    throw new ChromeAIModelNotReadyError(
      `Translation pack ${sourceLang} -> ${targetLang} must be downloaded (${avail}).`,
      {
        taskType: 'translator',
        availability: avail,
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    )
  }

  if (options.reuseSession && !onProgress) {
    const pool = options.sessionPool ?? defaultChromeAISessionPool
    const translator = await pool.acquireTranslator(sourceLang, targetLang, {
      signal: options.signal,
      runtime
    })
    try {
      return await translator.translate(text, { signal: options.signal })
    } catch (err) {
      if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
      throw toChromeAIError(err, 'chrome-ai.translation-failed')
    }
  }

  const instance = await runtime.Translator.create({
    sourceLanguage: sourceLang,
    targetLanguage: targetLang,
    signal: options.signal,
    monitor: makeProgressMonitor(onProgress)
  })
  try {
    return await instance.translate(text, { signal: options.signal })
  } catch (err) {
    if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
    throw toChromeAIError(err, 'chrome-ai.translation-failed')
  } finally {
    try { instance.destroy?.() } catch {}
  }
}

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

function structuredCloneSafe<T>(value: T): T {
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value)) as T
}

/**
 * Recursively translates all non-empty string values in an i18n JSON object
 * from `sourceLang` to `targetLang` using `Translator` (`TranslateKit`, ~30-50 MB / pair).
 * Preserves `{var}`, `{{var}}`, `${var}`, and `%s` placeholders and skips empty strings.
 *
 * - Best languages: `vi`, `en`, `ja`, `es`, `fr`, `de`, etc.
 * - When to use: localizing i18n JSON files or nested config dictionaries offline.
 */
export async function translateJSON<T>(
  jsonObj: T,
  sourceLang: string,
  targetLang: string,
  onProgress?: (progress: TranslateObjectProgress) => void,
  options: TranslateObjectOptions = {}
): Promise<T> {
  if (options.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', 'Object translation was aborted.', {
      fallbackSuggested: false
    })
  }
  if (!sourceLang?.trim() || !targetLang?.trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'sourceLang and targetLang are required.', {
      fallbackSuggested: false,
      messageParams: { detail: 'sourceLang and targetLang are required' }
    })
  }

  const total = countTranslatableStrings(jsonObj)
  if (total === 0) {
    onProgress?.({ completed: 0, total: 0, percent: 100, path: '' })
    return structuredCloneSafe(jsonObj)
  }

  const runtime = resolveChromeAIRuntime(options.runtime)
  if (!runtime.Translator?.availability || !runtime.Translator?.create) {
    throw new ChromeAIUnsupportedError('Browser does not support the Translator API.', {
      taskType: 'translator',
      messageParams: { apiName: 'Translator' }
    })
  }

  const avail = normalizeChromeAvailability(
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  )
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(
      `Translation pack ${sourceLang} -> ${targetLang} is unavailable on this device.`,
      {
        code: 'chrome-ai.unavailable',
        taskType: 'translator',
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    )
  }
  if ((avail === 'downloadable' || avail === 'downloading') && !options.autoDownload) {
    throw new ChromeAIModelNotReadyError(
      `Translation pack ${sourceLang} -> ${targetLang} must be downloaded (${avail}).`,
      {
        taskType: 'translator',
        availability: avail,
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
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
      throw new ChromeAIError('chrome-ai.aborted', 'Object translation was aborted.', {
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

/** Alias of `translateJSON` for backward compatibility. */
export const translateObject = translateJSON

// ---------------------------------------------------------------------------
// Shared Small Expert Model runners (single-shot + streaming)
// ---------------------------------------------------------------------------

async function runSmallExpertTask<
  TOpts extends object,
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
    throw new ChromeAIError('chrome-ai.aborted', `${apiLabel} request was aborted.`, {
      fallbackSuggested: false
    })
  }
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    })
  }

  const avail = normalizeChromeAvailability(await api.availability(createOptions))
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(`${apiLabel} is unavailable on this device.`, {
      code: 'chrome-ai.unavailable',
      taskType,
      messageParams: { apiName: apiLabel }
    })
  }
  if ((avail === 'downloadable' || avail === 'downloading') && !taskOptions.autoDownload && !taskOptions.onDownloadProgress) {
    throw new ChromeAIModelNotReadyError(
      `${apiLabel} model must be downloaded before use (${avail}).`,
      { taskType, availability: avail, messageParams: { apiName: apiLabel } }
    )
  }

  let instance: TInst | null = null
  try {
    instance = await api.create({
      ...createOptions,
      signal: taskOptions.signal,
      monitor: makeProgressMonitor(taskOptions.onDownloadProgress)
    })
    return await execute(instance)
  } catch (err) {
    if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
    if (err instanceof ChromeAIError) throw err
    throw toChromeAIError(err)
  } finally {
    try { instance?.destroy?.() } catch {}
  }
}

async function* streamSmallExpertTask<
  TOpts extends object,
  TInst extends { destroy?(): void }
>(
  taskType: ChromeAITaskType,
  api: {
    availability(opts?: any): Promise<ChromeAIAvailability>
    create(opts?: any): Promise<TInst>
  } | undefined,
  apiLabel: string,
  createOptions: TOpts,
  taskOptions: HighLevelTaskOptions,
  getStream: (instance: TInst) => ReadableStream<string> | AsyncIterable<string> | Promise<string>,
  onChunk?: SimpleStreamChunkHandler
): AsyncGenerator<string> {
  if (taskOptions.signal?.aborted) {
    throw new ChromeAIError('chrome-ai.aborted', `${apiLabel} streaming request was aborted.`, {
      fallbackSuggested: false
    })
  }
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    })
  }

  const avail = normalizeChromeAvailability(await api.availability(createOptions))
  if (avail === 'unavailable') {
    throw new ChromeAIUnsupportedError(`${apiLabel} is unavailable on this device.`, {
      code: 'chrome-ai.unavailable',
      taskType,
      messageParams: { apiName: apiLabel }
    })
  }
  if ((avail === 'downloadable' || avail === 'downloading') && !taskOptions.autoDownload && !taskOptions.onDownloadProgress) {
    throw new ChromeAIModelNotReadyError(
      `${apiLabel} model must be downloaded before use (${avail}).`,
      { taskType, availability: avail, messageParams: { apiName: apiLabel } }
    )
  }

  let instance: TInst | null = null
  try {
    instance = await api.create({
      ...createOptions,
      signal: taskOptions.signal,
      monitor: makeProgressMonitor(taskOptions.onDownloadProgress)
    })
    const streamOrPromise = getStream(instance)
    if (
      streamOrPromise
      && (typeof (streamOrPromise as ReadableStream<string>).getReader === 'function'
        || typeof (streamOrPromise as AsyncIterable<string>)[Symbol.asyncIterator] === 'function')
    ) {
      for await (const delta of iterateTextStream(
        streamOrPromise as ReadableStream<string> | AsyncIterable<string>,
        taskOptions.signal
      )) {
        onChunk?.(delta)
        yield delta
      }
    } else {
      const full = await (streamOrPromise as Promise<string>)
      if (full) {
        onChunk?.(full)
        yield full
      }
    }
  } catch (err) {
    if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
    if (err instanceof ChromeAIError) throw err
    throw toChromeAIError(err)
  } finally {
    try { instance?.destroy?.() } catch {}
  }
}

// ---------------------------------------------------------------------------
// Group 2: Summarizer (summarizer_small_expert_model, tens of MB)
// ---------------------------------------------------------------------------

export interface SummarizeOptions
  extends Omit<SummarizerCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {
  context?: string
}

/**
 * Summarizes text using Chrome's `Summarizer` API (`summarizer_small_expert_model`, ~30-80 MB).
 *
 * - Best languages: `en`, `ja`, `es`.
 * - When to use: summarizing articles, web pages, emails, or comments into `key-points`,
 *   `tldr`, `teaser`, or `headline`. Much lighter and faster than 4 GB `LanguageModel`.
 */
export async function summarizeText(
  text: string,
  options: SummarizeOptions = {},
  onProgress?: TaskDownloadProgressHandler
): Promise<string> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Text to summarize cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Text to summarize cannot be empty' }
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  return runSmallExpertTask(
    'summarizer',
    runtime.Summarizer,
    'Summarizer',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => instance.summarize(text, { context, signal })
  )
}

/** Alias of `summarizeText` for concise usage. */
export const summarize = summarizeText

/**
 * Streams a summary chunk-by-chunk using Chrome's `Summarizer` API (`summarizer_small_expert_model`).
 * Falls back to yielding the single `summarize()` result if the browser lacks `summarizeStreaming`.
 */
export async function* summarizeStreaming(
  text: string,
  options: SummarizeOptions = {},
  onChunk?: SimpleStreamChunkHandler,
  onProgress?: TaskDownloadProgressHandler
): AsyncGenerator<string> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Text to summarize cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Text to summarize cannot be empty' }
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  yield* streamSmallExpertTask(
    'summarizer',
    runtime.Summarizer,
    'Summarizer',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => typeof instance.summarizeStreaming === 'function'
      ? instance.summarizeStreaming(text, { context, signal })
      : instance.summarize(text, { context, signal }),
    onChunk
  )
}

// ---------------------------------------------------------------------------
// Group 3: Writer (laya_en_wint8 / laya_ml_wint8)
// ---------------------------------------------------------------------------

export interface WriteOptions
  extends Omit<WriterCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {
  context?: string
}

/**
 * Drafts new content using Chrome's `Writer` API (`laya_en_wint8` / `laya_ml_wint8` LoRA adapters).
 *
 * - Best languages: `en` (`laya_en_wint8`) and `ja` / `es` (`laya_ml_wint8`).
 * - When to use: fast structured drafting with explicit `tone`, `format`, and `length` controls.
 */
export async function writeDraft(
  prompt: string,
  options: WriteOptions = {},
  onProgress?: TaskDownloadProgressHandler
): Promise<string> {
  if (!String(prompt ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Writer prompt cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Writer prompt cannot be empty' }
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  return runSmallExpertTask(
    'writer',
    runtime.Writer,
    'Writer',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => instance.write(prompt, { context, signal })
  )
}

/** Alias of `writeDraft`. */
export const write = writeDraft

/**
 * Streams drafted text using Chrome's `Writer` API (`laya_en_wint8` / `laya_ml_wint8`).
 */
export async function* writeStreaming(
  prompt: string,
  options: WriteOptions = {},
  onChunk?: SimpleStreamChunkHandler,
  onProgress?: TaskDownloadProgressHandler
): AsyncGenerator<string> {
  if (!String(prompt ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Writer prompt cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Writer prompt cannot be empty' }
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  yield* streamSmallExpertTask(
    'writer',
    runtime.Writer,
    'Writer',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => typeof instance.writeStreaming === 'function'
      ? instance.writeStreaming(prompt, { context, signal })
      : instance.write(prompt, { context, signal }),
    onChunk
  )
}

// ---------------------------------------------------------------------------
// Group 4: Rewriter (laya_en_wint8 / laya_ml_wint8)
// ---------------------------------------------------------------------------

export interface RewriteOptions
  extends Omit<RewriterCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {
  context?: string
}

/**
 * Rewrites existing text with a target tone, format, or length using Chrome's `Rewriter` API
 * (`laya_en_wint8` / `laya_ml_wint8` LoRA adapters).
 *
 * - Best languages: `en` (`laya_en_wint8`) and `ja` / `es` (`laya_ml_wint8`).
 * - When to use: adjusting tone (`more-formal`, `more-casual`), condensing (`shorter`), or expanding (`longer`).
 */
export async function rewriteText(
  text: string,
  toneOrOptions: RewriterTone | RewriteOptions = {},
  onProgress?: TaskDownloadProgressHandler
): Promise<string> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Text to rewrite cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Text to rewrite cannot be empty' }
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
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => instance.rewrite(text, { context, signal })
  )
}

/** Alias of `rewriteText`. */
export const rewrite = rewriteText

/**
 * Streams rewritten text using Chrome's `Rewriter` API (`laya_en_wint8` / `laya_ml_wint8`).
 */
export async function* rewriteStreaming(
  text: string,
  toneOrOptions: RewriterTone | RewriteOptions = {},
  onChunk?: SimpleStreamChunkHandler,
  onProgress?: TaskDownloadProgressHandler
): AsyncGenerator<string> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Text to rewrite cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Text to rewrite cannot be empty' }
    })
  }
  const options: RewriteOptions =
    typeof toneOrOptions === 'string' ? { tone: toneOrOptions } : toneOrOptions
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options
  yield* streamSmallExpertTask(
    'rewriter',
    runtime.Rewriter,
    'Rewriter',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => typeof instance.rewriteStreaming === 'function'
      ? instance.rewriteStreaming(text, { context, signal })
      : instance.rewrite(text, { context, signal }),
    onChunk
  )
}

// ---------------------------------------------------------------------------
// Group 5: Proofreader (proofreader_small_expert_model, tens of MB)
// ---------------------------------------------------------------------------

export interface ProofreadOptions
  extends Omit<ProofreaderCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {}

/**
 * Checks spelling, grammar, and punctuation while preserving the author's original voice
 * using Chrome's `Proofreader` API (`proofreader_small_expert_model`, ~30-80 MB).
 *
 * - Best languages: `en`.
 * - When to use: inline proofreading inside text inputs/editors, returning both `correctedInput` and `corrections`.
 */
export async function proofreadText(
  text: string,
  options: ProofreadOptions = {},
  onProgress?: TaskDownloadProgressHandler
): Promise<ProofreadResult> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Text to proofread cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Text to proofread cannot be empty' }
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options
  return runSmallExpertTask(
    'proofreader',
    runtime.Proofreader,
    'Proofreader',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => instance.proofread(text, { signal })
  )
}

/** Alias of `proofreadText`. */
export const proofread = proofreadText

// ---------------------------------------------------------------------------
// Group 1b: LanguageDetector (TranslateKit, ~20-40 MB)
// ---------------------------------------------------------------------------

export interface DetectLanguageOptions
  extends Omit<LanguageDetectorCreateOptions, 'signal' | 'monitor'>,
    HighLevelTaskOptions {}

/**
 * Identifies the language(s) of input text using Chrome's `LanguageDetector` API
 * (`TranslateKit`, ~20-40 MB), returning ranked `{ detectedLanguage, confidence }` entries.
 *
 * - Best languages: all major languages including `vi`, `en`, `ja`, `es`, `fr`, `de`.
 * - When to use: auto-detecting user input language before routing to `Translator` or `LanguageModel`.
 */
export async function detectLanguage(
  text: string,
  options: DetectLanguageOptions = {},
  onProgress?: TaskDownloadProgressHandler
): Promise<LanguageDetectionResult[]> {
  if (!String(text ?? '').trim()) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Text for language detection cannot be empty.', {
      fallbackSuggested: false,
      messageParams: { detail: 'Text for language detection cannot be empty' }
    })
  }
  const runtime = resolveChromeAIRuntime(options.runtime)
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options
  return runSmallExpertTask(
    'language-detector',
    runtime.LanguageDetector,
    'LanguageDetector',
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    instance => instance.detect(text, { signal })
  )
}
