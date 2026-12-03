import {
  ChromeLocalAIClient,
  type ChromeLocalAIClientOptions,
  type CompatibleAIClientLike,
  type CompatibleAIMessage,
  type CompatibleChatResult,
  type CompatibleStreamChunk
} from './aiClient'
import { checkSystemHealth, type CheckSystemHealthOptions } from './diagnostics'
import { ChromeAIError } from './errors'
import type { ChromeAILanguageCode, SystemHealthReport } from './types'

export interface MultiProviderChatOptions {
  model?: string
  temperature?: number
  maxTokens?: number
  timeoutMs?: number
  signal?: AbortSignal
  outputLanguage?: ChromeAILanguageCode
}

export interface ChromeLocalAIAdapterOptions extends ChromeLocalAIClientOptions {
  /** Optional fallback provider (e.g. OpenAI / Gemini Cloud / Claude) when Chrome Built-in AI is unavailable. */
  fallback?: CompatibleAIClientLike
  fallbackModel?: string
  onFallback?: (reason: string, error: ChromeAIError) => void
}

/**
 * Standardized multi-provider adapter (`id: 'chrome-local'`, `requiresApiKey: false`)
 * that plugs cleanly into any multi-provider registry or orchestrator alongside
 * cloud providers (OpenAI, Gemini Cloud, Anthropic).
 */
export class ChromeLocalAIAdapter {
  readonly id = 'chrome-local' as const
  readonly providerKey = 'chrome_local' as const
  readonly name = 'Chrome Built-in AI (Gemini Nano - Local)'
  readonly requiresApiKey = false as const

  private readonly localClient: ChromeLocalAIClient
  private readonly fallback?: CompatibleAIClientLike
  private readonly fallbackModel?: string
  private readonly onFallback?: (reason: string, error: ChromeAIError) => void

  constructor(options: ChromeLocalAIAdapterOptions = {}) {
    this.localClient = new ChromeLocalAIClient(options)
    this.fallback = options.fallback
    this.fallbackModel = options.fallbackModel
    this.onFallback = options.onFallback
  }

  async isAvailable(requireVietnamesePipeline = false): Promise<boolean> {
    const status = await this.localClient.provider.checkStatus(requireVietnamesePipeline)
    return status.overallStatus === 'READY'
  }

  async checkHealth(options?: CheckSystemHealthOptions): Promise<SystemHealthReport> {
    return checkSystemHealth({
      runtime: options?.runtime,
      ...options
    })
  }

  private shouldUseFallback(err: unknown): err is ChromeAIError {
    return err instanceof ChromeAIError && err.fallbackSuggested && Boolean(this.fallback)
  }

  async chat(
    messages: CompatibleAIMessage[],
    options: MultiProviderChatOptions = {}
  ): Promise<CompatibleChatResult> {
    const request = {
      model: options.model || 'gemini-nano',
      messages,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      timeoutMs: options.timeoutMs,
      signal: options.signal,
      outputLanguage: options.outputLanguage
    }
    try {
      return await this.localClient.chat(request)
    } catch (err) {
      if (this.shouldUseFallback(err)) {
        this.onFallback?.(err.message, err)
        return await this.fallback!.chat({
          ...request,
          model: this.fallbackModel || request.model
        })
      }
      throw err
    }
  }

  async streamChat(
    messages: CompatibleAIMessage[],
    options: MultiProviderChatOptions = {},
    onChunk?: (chunk: CompatibleStreamChunk) => void
  ): Promise<string> {
    const request = {
      model: options.model || 'gemini-nano',
      messages,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      timeoutMs: options.timeoutMs,
      signal: options.signal,
      outputLanguage: options.outputLanguage
    }

    let full = ''
    let emittedAny = false

    try {
      for await (const chunk of this.localClient.stream(request)) {
        if (chunk.delta) {
          emittedAny = true
          full += chunk.delta
        }
        onChunk?.(chunk)
      }
      return full
    } catch (err) {
      if (!emittedAny && this.shouldUseFallback(err)) {
        this.onFallback?.(err.message, err)
        for await (const chunk of this.fallback!.stream({
          ...request,
          model: this.fallbackModel || request.model
        })) {
          if (chunk.delta) full += chunk.delta
          onChunk?.(chunk)
        }
        return full
      }
      throw err
    }
  }

  dispose(): void {
    this.localClient.destroy()
  }
}

export function createChromeLocalAIAdapter(
  options: ChromeLocalAIAdapterOptions = {}
): ChromeLocalAIAdapter {
  return new ChromeLocalAIAdapter(options)
}
