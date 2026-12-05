import { ChromeAIError, isAbortError, isQuotaExceededError, toChromeAIError } from './errors'
import { DEFAULT_LANGUAGE_MODEL_OPTIONS, resolveChromeAIRuntime } from './status'
import type {
  ChromeAIRuntime,
  LanguageModelCreateOptions,
  LanguageModelExpectedIO,
  LanguageModelMessage,
  LanguageModelSession,
  TranslatorInstance
} from './types'

export interface PooledSessionConfig {
  systemPrompt?: string
  initialPrompts?: LanguageModelMessage[]
  temperature?: number
  topK?: number
  expectedInputs?: LanguageModelExpectedIO[]
  expectedOutputs?: LanguageModelExpectedIO[]
}

export interface SessionPoolStats {
  languageModelSessions: number
  translatorInstances: number
  keys: string[]
}

function stableIOKey(io?: LanguageModelExpectedIO[]): string {
  if (!io || io.length === 0) return ''
  return io
    .map(item => `${item.type}:${(item.languages ?? []).slice().sort().join(',')}`)
    .sort()
    .join('|')
}

export function buildSessionPoolKey(config: PooledSessionConfig = {}): string {
  const initialKey = (config.initialPrompts ?? [])
    .map(m => `${m.role}:${m.content}`)
    .join('\u0001')
  return JSON.stringify({
    s: config.systemPrompt ?? '',
    i: initialKey,
    t: config.temperature ?? null,
    k: config.topK ?? null,
    in: stableIOKey(config.expectedInputs),
    out: stableIOKey(config.expectedOutputs ?? DEFAULT_LANGUAGE_MODEL_OPTIONS.expectedOutputs)
  })
}

export function buildCreateOptions(config: PooledSessionConfig): LanguageModelCreateOptions {
  const initialPrompts: LanguageModelMessage[] = []
  if (config.systemPrompt && config.systemPrompt.trim()) {
    initialPrompts.push({ role: 'system', content: config.systemPrompt.trim() })
  }
  if (config.initialPrompts && config.initialPrompts.length > 0) {
    initialPrompts.push(...config.initialPrompts)
  }

  return {
    ...(initialPrompts.length > 0 ? { initialPrompts } : {}),
    ...(config.temperature !== undefined ? { temperature: config.temperature } : {}),
    ...(config.topK !== undefined ? { topK: config.topK } : {}),
    ...(config.expectedInputs ? { expectedInputs: config.expectedInputs } : {}),
    expectedOutputs: config.expectedOutputs ?? DEFAULT_LANGUAGE_MODEL_OPTIONS.expectedOutputs
  }
}

/** Rough char-to-token ratio fallback when `measureInputUsage` is unavailable. */
const CHARS_PER_TOKEN_ESTIMATE = 3.5

/**
 * Truncates text so it fits safely within the available context quota while
 * preserving the beginning and a short tail note.
 */
export function truncateTextToFitChars(text: string, maxChars: number): string {
  if (maxChars <= 0) return ''
  if (text.length <= maxChars) return text
  const marker = '\n...[truncated to fit context window]...\n'
  if (maxChars <= marker.length + 32) {
    return text.slice(0, Math.max(1, maxChars))
  }
  const available = maxChars - marker.length
  const head = Math.ceil(available * 0.75)
  const tail = available - head
  return `${text.slice(0, head)}${marker}${tail > 0 ? text.slice(-tail) : ''}`
}

/**
 * Estimates/measures input usage against `session.inputQuota - session.inputUsage`
 * and truncates the prompt if it would overflow Gemini Nano's context window.
 */
export async function fitPromptToSessionQuota(
  session: LanguageModelSession,
  prompt: string,
  options: { reserveOutputTokens?: number; signal?: AbortSignal } = {}
): Promise<{ prompt: string; truncated: boolean; estimatedTokens: number; remainingQuota: number }> {
  const quota = Number.isFinite(session.inputQuota) && session.inputQuota > 0
    ? session.inputQuota
    : 4096
  const usage = Number.isFinite(session.inputUsage) && session.inputUsage >= 0
    ? session.inputUsage
    : 0
  const reserve = Math.max(64, options.reserveOutputTokens ?? 256)
  const remainingQuota = Math.max(64, quota - usage - reserve)

  let measuredTokens: number
  if (typeof session.measureInputUsage === 'function') {
    try {
      measuredTokens = await session.measureInputUsage(prompt, { signal: options.signal })
    } catch (err) {
      if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
      measuredTokens = Math.ceil(prompt.length / CHARS_PER_TOKEN_ESTIMATE)
    }
  } else {
    measuredTokens = Math.ceil(prompt.length / CHARS_PER_TOKEN_ESTIMATE)
  }

  if (measuredTokens <= remainingQuota) {
    return {
      prompt,
      truncated: false,
      estimatedTokens: measuredTokens,
      remainingQuota
    }
  }

  const ratio = Math.max(0.1, (remainingQuota * 0.85) / Math.max(1, measuredTokens))
  const targetChars = Math.max(64, Math.floor(prompt.length * ratio))
  const truncatedPrompt = truncateTextToFitChars(prompt, targetChars)

  return {
    prompt: truncatedPrompt,
    truncated: true,
    estimatedTokens: Math.ceil(truncatedPrompt.length / CHARS_PER_TOKEN_ESTIMATE),
    remainingQuota
  }
}

/**
 * Manages singleton/pooled `LanguageModelSession` and `TranslatorInstance` objects
 * keyed by configuration so model weights are not reloaded unnecessarily.
 */
export class ChromeAISessionPool {
  private readonly sessions = new Map<string, LanguageModelSession>()
  private readonly pendingSessions = new Map<string, Promise<LanguageModelSession>>()
  private readonly translators = new Map<string, TranslatorInstance>()
  private readonly pendingTranslators = new Map<string, Promise<TranslatorInstance>>()
  private readonly runtime?: ChromeAIRuntime

  constructor(options: { runtime?: ChromeAIRuntime } = {}) {
    this.runtime = options.runtime
  }

  private getRuntime(override?: ChromeAIRuntime): ChromeAIRuntime {
    return resolveChromeAIRuntime(override ?? this.runtime)
  }

  async acquireBaseSession(
    config: PooledSessionConfig = {},
    options: { signal?: AbortSignal; runtime?: ChromeAIRuntime; forceRecreate?: boolean } = {}
  ): Promise<LanguageModelSession> {
    if (options.signal?.aborted) {
      throw new ChromeAIError('chrome-ai.aborted', 'Session creation was aborted.')
    }

    const runtime = this.getRuntime(options.runtime)
    if (!runtime.LanguageModel || typeof runtime.LanguageModel.create !== 'function') {
      throw new ChromeAIError(
        'chrome-ai.unsupported',
        'Browser does not support the LanguageModel API.',
        { messageParams: { apiName: 'LanguageModel' } }
      )
    }

    const key = buildSessionPoolKey(config)
    if (options.forceRecreate) {
      this.destroySessionByKey(key)
    }

    const existing = this.sessions.get(key)
    if (existing) {
      return existing
    }

    const pending = this.pendingSessions.get(key)
    if (pending) {
      return pending
    }

    const createOpts = buildCreateOptions(config)
    const promise = runtime.LanguageModel.create({
      ...createOpts,
      signal: options.signal
    })
      .then((session) => {
        this.sessions.set(key, session)
        return session
      })
      .catch((err) => {
        throw toChromeAIError(err)
      })
      .finally(() => {
        this.pendingSessions.delete(key)
      })

    this.pendingSessions.set(key, promise)
    return promise
  }

  /**
   * Acquires an isolated session via `baseSession.clone()`, preserving systemPrompt
   * and weights without polluting the pooled base session's `inputUsage`.
   * Callers should call `cloned.destroy()` in a `finally` block when finished.
   */
  async cloneSession(
    config: PooledSessionConfig = {},
    options: { signal?: AbortSignal; runtime?: ChromeAIRuntime; forceRecreate?: boolean } = {}
  ): Promise<LanguageModelSession> {
    const base = await this.acquireBaseSession(config, options)
    if (typeof base.clone === 'function') {
      try {
        return await base.clone({ signal: options.signal })
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, 'chrome-ai.aborted')
        if (isQuotaExceededError(err)) {
          // Base session itself reached quota; recreate cleanly and clone again
          const fresh = await this.acquireBaseSession(config, { ...options, forceRecreate: true })
          return await fresh.clone({ signal: options.signal })
        }
        throw toChromeAIError(err)
      }
    }
    // Fallback if a mock/shim does not implement clone()
    return await this.acquireBaseSession(config, { ...options, forceRecreate: true })
  }

  async acquireTranslator(
    sourceLanguage: string,
    targetLanguage: string,
    options: { signal?: AbortSignal; runtime?: ChromeAIRuntime } = {}
  ): Promise<TranslatorInstance> {
    if (options.signal?.aborted) {
      throw new ChromeAIError('chrome-ai.aborted', 'Translator request was aborted.')
    }

    const runtime = this.getRuntime(options.runtime)
    if (!runtime.Translator || typeof runtime.Translator.create !== 'function') {
      throw new ChromeAIError(
        'chrome-ai.unsupported',
        'Browser does not support the Translator API.',
        { messageParams: { apiName: 'Translator' } }
      )
    }

    const key = `${sourceLanguage}->${targetLanguage}`
    const existing = this.translators.get(key)
    if (existing) {
      return existing
    }

    const pending = this.pendingTranslators.get(key)
    if (pending) {
      return pending
    }

    const promise = runtime.Translator.create({
      sourceLanguage,
      targetLanguage,
      signal: options.signal
    })
      .then((instance) => {
        this.translators.set(key, instance)
        return instance
      })
      .catch((err) => {
        throw toChromeAIError(err, 'chrome-ai.translation-failed')
      })
      .finally(() => {
        this.pendingTranslators.delete(key)
      })

    this.pendingTranslators.set(key, promise)
    return promise
  }

  destroySession(config: PooledSessionConfig = {}): boolean {
    return this.destroySessionByKey(buildSessionPoolKey(config))
  }

  private destroySessionByKey(key: string): boolean {
    const existing = this.sessions.get(key)
    if (!existing) return false
    this.sessions.delete(key)
    try {
      existing.destroy()
    } catch {
      // Ignore destroy errors during cleanup
    }
    return true
  }

  destroyAll(): void {
    for (const key of Array.from(this.sessions.keys())) {
      this.destroySessionByKey(key)
    }
    for (const [key, translator] of this.translators.entries()) {
      this.translators.delete(key)
      try {
        translator.destroy?.()
      } catch {
        // Ignore destroy errors during cleanup
      }
    }
    this.pendingSessions.clear()
    this.pendingTranslators.clear()
  }

  getStats(): SessionPoolStats {
    return {
      languageModelSessions: this.sessions.size,
      translatorInstances: this.translators.size,
      keys: Array.from(this.sessions.keys())
    }
  }
}

/** Module-level singleton session pool shared across calls unless isolated. */
export const defaultChromeAISessionPool = new ChromeAISessionPool()

/** Convenience alias to destroy all sessions & translators in the default pool. */
export function disposeAll(): void {
  defaultChromeAISessionPool.destroyAll()
}
