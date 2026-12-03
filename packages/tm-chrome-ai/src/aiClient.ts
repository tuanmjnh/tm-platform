import { ChromeAIError } from './errors'
import {
  ChromeLocalProvider,
  type ChromeLocalPromptOptions,
  type ChromeLocalProviderOptions
} from './provider'
import type { ChromeAILanguageCode, LanguageModelMessage } from './types'

/** Structural mirror of `@tuanmjnh/tm-ai-client` message/chat contracts (zero runtime coupling). */
export interface CompatibleAIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface CompatibleChatRequest {
  model: string
  messages: CompatibleAIMessage[]
  maxTokens?: number
  temperature?: number
  jsonMode?: boolean
  timeoutMs?: number
  signal?: AbortSignal
  outputLanguage?: ChromeAILanguageCode
}

export interface CompatibleAIUsage {
  inputTokens?: number
  outputTokens?: number
  totalTokens?: number
}

export interface CompatibleChatResult {
  content: string
  model: string
  provider: string
  usage: CompatibleAIUsage | null
  latencyMs: number
}

export interface CompatibleStreamChunk {
  delta: string
  done: boolean
  usage?: CompatibleAIUsage | null
}

export interface CompatibleModelListResult {
  models: Array<{ id: string; label: string }>
  provider: string
  baseUrl: string
  count: number
}

export interface CompatibleAIClientLike {
  chat(request: CompatibleChatRequest): Promise<CompatibleChatResult>
  stream(request: CompatibleChatRequest): AsyncGenerator<CompatibleStreamChunk>
  listModels?(): Promise<CompatibleModelListResult>
}

export interface ChromeLocalAIClientOptions extends ChromeLocalProviderOptions {
  defaultTimeoutMs?: number
}

function splitMessages(messages: CompatibleAIMessage[]): {
  systemPrompt?: string
  initialPrompts: LanguageModelMessage[]
  userPrompt: string
} {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'messages must be a non-empty array', {
      fallbackSuggested: false
    })
  }
  const systemParts: string[] = []
  const conversation: LanguageModelMessage[] = []
  for (const msg of messages) {
    if (msg.role === 'system') {
      if (msg.content.trim()) systemParts.push(msg.content.trim())
    } else {
      conversation.push({ role: msg.role, content: msg.content })
    }
  }
  const last = conversation.pop()
  const userPrompt = last?.content?.trim() || ''
  if (!userPrompt) {
    throw new ChromeAIError('chrome-ai.invalid-input', 'Final prompt message cannot be empty', {
      fallbackSuggested: false
    })
  }
  return {
    ...(systemParts.length > 0 ? { systemPrompt: systemParts.join('\n\n') } : {}),
    initialPrompts: conversation,
    userPrompt
  }
}

function withTimeoutSignal(
  userSignal: AbortSignal | undefined,
  timeoutMs: number | undefined
): { signal: AbortSignal | undefined; cleanup: () => void } {
  if (!timeoutMs || timeoutMs <= 0) {
    return { signal: userSignal, cleanup: () => {} }
  }
  const controller = new AbortController()
  const timer = setTimeout(() => {
    controller.abort(new ChromeAIError('chrome-ai.aborted', `Timed out after ${timeoutMs}ms`))
  }, timeoutMs)
  const signal = userSignal && typeof AbortSignal.any === 'function'
    ? AbortSignal.any([userSignal, controller.signal])
    : controller.signal
  return {
    signal,
    cleanup: () => clearTimeout(timer)
  }
}

/**
 * Wraps `ChromeLocalProvider` with the exact `chat()` / `stream()` / `listModels()`
 * signature used by `@tuanmjnh/tm-ai-client` so TM apps can swap providers transparently.
 */
export class ChromeLocalAIClient implements CompatibleAIClientLike {
  readonly provider: ChromeLocalProvider
  private readonly defaultTimeoutMs?: number

  constructor(options: ChromeLocalAIClientOptions = {}) {
    this.provider = new ChromeLocalProvider(options)
    this.defaultTimeoutMs = options.defaultTimeoutMs
  }

  async chat(request: CompatibleChatRequest): Promise<CompatibleChatResult> {
    const { systemPrompt, initialPrompts, userPrompt } = splitMessages(request.messages)
    const { signal, cleanup } = withTimeoutSignal(request.signal, request.timeoutMs ?? this.defaultTimeoutMs)
    try {
      const promptOptions: ChromeLocalPromptOptions = {
        systemPrompt,
        initialPrompts,
        temperature: request.temperature,
        outputLanguage: request.outputLanguage,
        signal
      }
      const res = await this.provider.prompt(userPrompt, promptOptions)
      return {
        content: res.content,
        model: request.model || res.model,
        provider: 'chrome_local',
        usage: res.inputUsage !== undefined ? { inputTokens: res.inputUsage } : null,
        latencyMs: res.latencyMs
      }
    } finally {
      cleanup()
    }
  }

  async *stream(request: CompatibleChatRequest): AsyncGenerator<CompatibleStreamChunk> {
    const { systemPrompt, initialPrompts, userPrompt } = splitMessages(request.messages)
    const { signal, cleanup } = withTimeoutSignal(request.signal, request.timeoutMs ?? this.defaultTimeoutMs)
    try {
      for await (const chunk of this.provider.promptStreaming(userPrompt, {
        systemPrompt,
        initialPrompts,
        temperature: request.temperature,
        outputLanguage: request.outputLanguage,
        signal
      })) {
        yield {
          delta: chunk.delta,
          done: chunk.done,
          usage: null
        }
      }
    } finally {
      cleanup()
    }
  }

  async listModels(): Promise<CompatibleModelListResult> {
    const status = await this.provider.checkStatus(false)
    return {
      models: status.canRunOffline
        ? [{ id: 'gemini-nano', label: 'Gemini Nano (Chrome Built-in Local)' }]
        : [],
      provider: 'chrome_local',
      baseUrl: 'chrome://ai',
      count: status.canRunOffline ? 1 : 0
    }
  }

  destroy(): void {
    this.provider.destroy()
  }
}

export function createChromeLocalAIClient(
  options: ChromeLocalAIClientOptions = {}
): ChromeLocalAIClient {
  return new ChromeLocalAIClient(options)
}

export interface ChromeLocalFallbackOptions {
  localClient: ChromeLocalAIClient
  fallbackClient?: CompatibleAIClientLike
  fallbackModel?: string
  onFallback?: (reason: string, error: ChromeAIError) => void
}

/**
 * Attempts local Chrome Built-in AI first and seamlessly falls back to a configured
 * API-key `AIClient` when the browser/device does not support Gemini Nano or it is
 * not yet downloaded.
 */
export function createAIClientWithChromeLocalFallback(
  options: ChromeLocalFallbackOptions
): CompatibleAIClientLike {
  const { localClient, fallbackClient, fallbackModel, onFallback } = options

  function shouldFallback(err: unknown): err is ChromeAIError {
    return err instanceof ChromeAIError && err.fallbackSuggested && Boolean(fallbackClient)
  }

  return {
    async chat(request: CompatibleChatRequest): Promise<CompatibleChatResult> {
      try {
        return await localClient.chat(request)
      } catch (err) {
        if (shouldFallback(err)) {
          onFallback?.(err.message, err)
          return await fallbackClient!.chat({
            ...request,
            model: fallbackModel || request.model
          })
        }
        throw err
      }
    },

    async *stream(request: CompatibleChatRequest): AsyncGenerator<CompatibleStreamChunk> {
      let emittedAny = false
      try {
        for await (const chunk of localClient.stream(request)) {
          if (chunk.delta) emittedAny = true
          yield chunk
        }
      } catch (err) {
        if (!emittedAny && shouldFallback(err)) {
          onFallback?.(err.message, err)
          yield* fallbackClient!.stream({
            ...request,
            model: fallbackModel || request.model
          })
          return
        }
        throw err
      }
    },

    async listModels(): Promise<CompatibleModelListResult> {
      const local = await localClient.listModels()
      if (local.count > 0 || !fallbackClient?.listModels) return local
      return await fallbackClient.listModels()
    }
  }
}
