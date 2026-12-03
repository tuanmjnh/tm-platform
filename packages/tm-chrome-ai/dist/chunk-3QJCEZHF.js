import {
  ChromeAIError,
  checkChromeLocalAIStatus,
  defaultChromeAISessionPool,
  fitPromptToSessionQuota,
  isAbortError,
  isQuotaExceededError,
  resolveChromeAIRuntime,
  toChromeAIError,
  truncateTextToFitChars
} from "./chunk-OHJCW2IT.js";

// src/types.ts
var CHROME_AI_DIRECT_LANGUAGES = [
  "en",
  "ja",
  "es",
  "fr",
  "de"
];

// src/provider.ts
var DIRECT_LANGUAGE_SET = new Set(CHROME_AI_DIRECT_LANGUAGES);
var VIETNAMESE_CHAR_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
function looksLikeVietnamese(text) {
  return VIETNAMESE_CHAR_RE.test(text);
}
function isDirectLanguage(lang) {
  return typeof lang === "string" && DIRECT_LANGUAGE_SET.has(lang.toLowerCase());
}
async function* iterateStreamChunks(stream, signal) {
  const maybeReadable = stream;
  if (typeof maybeReadable.getReader === "function") {
    const reader = maybeReadable.getReader();
    try {
      while (true) {
        if (signal?.aborted) {
          await reader.cancel().catch(() => {
          });
          throw new ChromeAIError("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o n\u1ED9i dung.");
        }
        const { done, value } = await reader.read();
        if (done) break;
        if (typeof value === "string" && value.length > 0) {
          yield value;
        }
      }
    } finally {
      reader.releaseLock();
    }
    return;
  }
  for await (const chunk of stream) {
    if (signal?.aborted) {
      throw new ChromeAIError("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o n\u1ED9i dung.");
    }
    if (typeof chunk === "string" && chunk.length > 0) {
      yield chunk;
    }
  }
}
var ChromeLocalProvider = class {
  id = "chrome_local";
  name = "Chrome Built-in AI (Gemini Nano - Local)";
  keyless = true;
  runtime;
  pool;
  defaultSystemPrompt;
  defaultOutputLanguage;
  autoDetectVietnamese;
  defaultTemperature;
  defaultTopK;
  streamingChunkMode;
  constructor(options = {}) {
    this.runtime = options.runtime;
    this.pool = options.sessionPool ?? defaultChromeAISessionPool;
    this.defaultSystemPrompt = options.defaultSystemPrompt;
    this.defaultOutputLanguage = options.defaultOutputLanguage ?? "en";
    this.autoDetectVietnamese = options.autoDetectVietnamese ?? true;
    this.defaultTemperature = options.defaultTemperature;
    this.defaultTopK = options.defaultTopK;
    this.streamingChunkMode = options.streamingChunkMode ?? "delta";
  }
  async checkStatus(requireVietnameseTranslators = true) {
    return checkChromeLocalAIStatus({
      runtime: this.runtime,
      requireVietnameseTranslators
    });
  }
  resolveTargetLanguage(prompt, options) {
    if (options.outputLanguage) {
      return options.outputLanguage.toLowerCase();
    }
    const autoVi = options.autoDetectVietnamese ?? this.autoDetectVietnamese;
    if (autoVi && looksLikeVietnamese(prompt)) {
      return "vi";
    }
    return this.defaultOutputLanguage;
  }
  async ensureReady(needsVietnamesePipeline) {
    const status = await this.checkStatus(needsVietnamesePipeline);
    if (status.overallStatus === "READY") return status;
    if (status.overallStatus === "NEEDS_DOWNLOAD") {
      throw new ChromeAIError(
        "chrome-ai.needs-download",
        status.reason || "M\xF4 h\xECnh Chrome Built-in AI c\u1EA7n \u0111\u01B0\u1EE3c t\u1EA3i v\u1EC1 tr\u01B0\u1EDBc khi s\u1EED d\u1EE5ng.",
        { status, fallbackSuggested: true }
      );
    }
    if (status.overallStatus === "DOWNLOADING") {
      throw new ChromeAIError(
        "chrome-ai.downloading",
        status.reason || "M\xF4 h\xECnh Chrome Built-in AI \u0111ang t\u1EA3i xu\u1ED1ng.",
        { status, fallbackSuggested: true }
      );
    }
    throw new ChromeAIError(
      status.browserSupported ? "chrome-ai.unavailable" : "chrome-ai.unsupported",
      status.reason || "Thi\u1EBFt b\u1ECB ho\u1EB7c tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 Chrome Built-in AI.",
      { status, fallbackSuggested: true }
    );
  }
  async prepareExecution(prompt, options) {
    if (options.signal?.aborted) {
      throw new ChromeAIError("chrome-ai.aborted", "Y\xEAu c\u1EA7u \u0111\xE3 b\u1ECB h\u1EE7y.");
    }
    const cleanPrompt = String(prompt ?? "").trim();
    if (!cleanPrompt) {
      throw new ChromeAIError("chrome-ai.invalid-input", "Prompt kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
        fallbackSuggested: false
      });
    }
    const targetLanguage = this.resolveTargetLanguage(cleanPrompt, options);
    const needsViPipeline = targetLanguage === "vi";
    const lmLanguage = isDirectLanguage(targetLanguage) ? targetLanguage : "en";
    options.onPhase?.("checking");
    await this.ensureReady(needsViPipeline);
    const rawSystemPrompt = options.systemPrompt ?? this.defaultSystemPrompt;
    let effectiveSystemPrompt = rawSystemPrompt;
    let effectivePrompt = cleanPrompt;
    if (needsViPipeline) {
      options.onPhase?.("translating-input");
      const viToEn = await this.pool.acquireTranslator("vi", "en", {
        signal: options.signal,
        runtime: this.runtime
      });
      try {
        if (looksLikeVietnamese(cleanPrompt)) {
          effectivePrompt = await viToEn.translate(cleanPrompt, { signal: options.signal });
        }
        if (rawSystemPrompt && looksLikeVietnamese(rawSystemPrompt)) {
          effectiveSystemPrompt = await viToEn.translate(rawSystemPrompt, { signal: options.signal });
        }
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
        throw toChromeAIError(err, "chrome-ai.translation-failed");
      }
    }
    const sessionConfig = {
      systemPrompt: effectiveSystemPrompt,
      initialPrompts: options.initialPrompts,
      temperature: options.temperature ?? this.defaultTemperature,
      topK: options.topK ?? this.defaultTopK,
      expectedOutputs: [{ type: "text", languages: [lmLanguage] }]
    };
    return {
      targetLanguage,
      needsViPipeline,
      englishOrDirectPrompt: effectivePrompt,
      sessionConfig
    };
  }
  async runPromptWithQuotaRecovery(sessionConfig, inputPrompt, options) {
    const runtime = resolveChromeAIRuntime(this.runtime);
    let session = null;
    let truncated = false;
    try {
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime
      });
      const fitted = await fitPromptToSessionQuota(session, inputPrompt, { signal: options.signal });
      truncated = fitted.truncated;
      const output = await session.prompt(fitted.prompt, {
        signal: options.signal,
        ...options.responseConstraint ? { responseConstraint: options.responseConstraint } : {}
      });
      return {
        output,
        truncated,
        inputUsage: session.inputUsage,
        inputQuota: session.inputQuota
      };
    } catch (err) {
      if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
      if (!isQuotaExceededError(err)) throw toChromeAIError(err);
      if (session) {
        try {
          session.destroy();
        } catch {
        }
        session = null;
      }
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime,
        forceRecreate: true
      });
      const fallbackLimit = Math.max(128, Math.floor(inputPrompt.length * 0.5));
      const shortened = truncateTextToFitChars(inputPrompt, fallbackLimit);
      try {
        const output = await session.prompt(shortened, {
          signal: options.signal,
          ...options.responseConstraint ? { responseConstraint: options.responseConstraint } : {}
        });
        return {
          output,
          truncated: true,
          inputUsage: session.inputUsage,
          inputQuota: session.inputQuota
        };
      } catch (retryErr) {
        throw toChromeAIError(retryErr);
      }
    } finally {
      if (session) {
        try {
          session.destroy();
        } catch {
        }
      }
    }
  }
  async prompt(input, options = {}) {
    const startedAt = Date.now();
    const {
      targetLanguage,
      needsViPipeline,
      englishOrDirectPrompt,
      sessionConfig
    } = await this.prepareExecution(input, options);
    options.onPhase?.("generating");
    const raw = await this.runPromptWithQuotaRecovery(sessionConfig, englishOrDirectPrompt, options);
    let finalContent = raw.output;
    if (needsViPipeline) {
      options.onPhase?.("translating-output");
      const enToVi = await this.pool.acquireTranslator("en", "vi", {
        signal: options.signal,
        runtime: this.runtime
      });
      try {
        finalContent = await enToVi.translate(raw.output, { signal: options.signal });
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
        throw toChromeAIError(err, "chrome-ai.translation-failed");
      }
    }
    return {
      content: finalContent,
      model: "gemini-nano",
      provider: "chrome_local",
      outputLanguage: targetLanguage,
      usedTranslationPipeline: needsViPipeline,
      truncatedInput: raw.truncated,
      latencyMs: Date.now() - startedAt,
      inputUsage: raw.inputUsage,
      inputQuota: raw.inputQuota
    };
  }
  async *promptStreaming(input, options = {}) {
    const {
      needsViPipeline,
      englishOrDirectPrompt,
      sessionConfig
    } = await this.prepareExecution(input, options);
    const runtime = resolveChromeAIRuntime(this.runtime);
    const chunkMode = options.streamingChunkMode ?? this.streamingChunkMode;
    options.onPhase?.("generating");
    let session = null;
    let englishAccumulated = "";
    const runStreamOnce = async function* (targetSession, promptText) {
      const stream = targetSession.promptStreaming(promptText, {
        signal: options.signal,
        ...options.responseConstraint ? { responseConstraint: options.responseConstraint } : {}
      });
      let prev = "";
      for await (const rawChunk of iterateStreamChunks(stream, options.signal)) {
        let delta = rawChunk;
        if (chunkMode === "cumulative") {
          delta = rawChunk.startsWith(prev) ? rawChunk.slice(prev.length) : rawChunk;
          prev = rawChunk;
        }
        if (delta.length > 0) yield delta;
      }
    };
    try {
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime
      });
      const fitted = await fitPromptToSessionQuota(session, englishOrDirectPrompt, {
        signal: options.signal
      });
      try {
        for await (const delta of runStreamOnce(session, fitted.prompt)) {
          if (needsViPipeline) {
            englishAccumulated += delta;
            options.onIntermediateChunk?.(delta);
          } else {
            yield {
              delta,
              done: false,
              phase: "generating",
              usedTranslationPipeline: false
            };
          }
        }
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
        if (!isQuotaExceededError(err)) throw toChromeAIError(err);
        if (session) {
          try {
            session.destroy();
          } catch {
          }
          session = null;
        }
        englishAccumulated = "";
        session = await this.pool.cloneSession(sessionConfig, {
          signal: options.signal,
          runtime,
          forceRecreate: true
        });
        const shortened = truncateTextToFitChars(
          englishOrDirectPrompt,
          Math.max(128, Math.floor(englishOrDirectPrompt.length * 0.5))
        );
        for await (const delta of runStreamOnce(session, shortened)) {
          if (needsViPipeline) {
            englishAccumulated += delta;
            options.onIntermediateChunk?.(delta);
          } else {
            yield {
              delta,
              done: false,
              phase: "generating",
              usedTranslationPipeline: false
            };
          }
        }
      }
    } finally {
      if (session) {
        try {
          session.destroy();
        } catch {
        }
      }
    }
    if (needsViPipeline) {
      if (options.signal?.aborted) {
        throw new ChromeAIError("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o n\u1ED9i dung.");
      }
      options.onPhase?.("translating-output");
      const enToVi = await this.pool.acquireTranslator("en", "vi", {
        signal: options.signal,
        runtime: this.runtime
      });
      let vietnameseOutput = "";
      try {
        vietnameseOutput = await enToVi.translate(englishAccumulated, { signal: options.signal });
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
        throw toChromeAIError(err, "chrome-ai.translation-failed");
      }
      if (vietnameseOutput.length > 0) {
        yield {
          delta: vietnameseOutput,
          done: false,
          phase: "translating-output",
          usedTranslationPipeline: true
        };
      }
    }
    yield {
      delta: "",
      done: true,
      phase: needsViPipeline ? "translating-output" : "generating",
      usedTranslationPipeline: needsViPipeline
    };
  }
  /**
   * Generates multiple variants from the same `systemPrompt` context by cloning
   * a single pooled base session via `session.clone()`.
   */
  async generateVariants(prompts, options = {}) {
    const results = [];
    for (const item of prompts) {
      if (options.signal?.aborted) {
        throw new ChromeAIError("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o bi\u1EBFn th\u1EC3.");
      }
      results.push(await this.prompt(item, options));
    }
    return results;
  }
  /** Releases all pooled `LanguageModel` and `Translator` sessions to free VRAM/RAM. */
  destroy() {
    this.pool.destroyAll();
  }
};
function createChromeLocalProvider(options = {}) {
  return new ChromeLocalProvider(options);
}

// src/aiClient.ts
function splitMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ChromeAIError("chrome-ai.invalid-input", "messages must be a non-empty array", {
      fallbackSuggested: false
    });
  }
  const systemParts = [];
  const conversation = [];
  for (const msg of messages) {
    if (msg.role === "system") {
      if (msg.content.trim()) systemParts.push(msg.content.trim());
    } else {
      conversation.push({ role: msg.role, content: msg.content });
    }
  }
  const last = conversation.pop();
  const userPrompt = last?.content?.trim() || "";
  if (!userPrompt) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Final prompt message cannot be empty", {
      fallbackSuggested: false
    });
  }
  return {
    ...systemParts.length > 0 ? { systemPrompt: systemParts.join("\n\n") } : {},
    initialPrompts: conversation,
    userPrompt
  };
}
function withTimeoutSignal(userSignal, timeoutMs) {
  if (!timeoutMs || timeoutMs <= 0) {
    return { signal: userSignal, cleanup: () => {
    } };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new ChromeAIError("chrome-ai.aborted", `Timed out after ${timeoutMs}ms`));
  }, timeoutMs);
  const signal = userSignal && typeof AbortSignal.any === "function" ? AbortSignal.any([userSignal, controller.signal]) : controller.signal;
  return {
    signal,
    cleanup: () => clearTimeout(timer)
  };
}
var ChromeLocalAIClient = class {
  provider;
  defaultTimeoutMs;
  constructor(options = {}) {
    this.provider = new ChromeLocalProvider(options);
    this.defaultTimeoutMs = options.defaultTimeoutMs;
  }
  async chat(request) {
    const { systemPrompt, initialPrompts, userPrompt } = splitMessages(request.messages);
    const { signal, cleanup } = withTimeoutSignal(request.signal, request.timeoutMs ?? this.defaultTimeoutMs);
    try {
      const promptOptions = {
        systemPrompt,
        initialPrompts,
        temperature: request.temperature,
        outputLanguage: request.outputLanguage,
        signal
      };
      const res = await this.provider.prompt(userPrompt, promptOptions);
      return {
        content: res.content,
        model: request.model || res.model,
        provider: "chrome_local",
        usage: res.inputUsage !== void 0 ? { inputTokens: res.inputUsage } : null,
        latencyMs: res.latencyMs
      };
    } finally {
      cleanup();
    }
  }
  async *stream(request) {
    const { systemPrompt, initialPrompts, userPrompt } = splitMessages(request.messages);
    const { signal, cleanup } = withTimeoutSignal(request.signal, request.timeoutMs ?? this.defaultTimeoutMs);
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
        };
      }
    } finally {
      cleanup();
    }
  }
  async listModels() {
    const status = await this.provider.checkStatus(false);
    return {
      models: status.canRunOffline ? [{ id: "gemini-nano", label: "Gemini Nano (Chrome Built-in Local)" }] : [],
      provider: "chrome_local",
      baseUrl: "chrome://ai",
      count: status.canRunOffline ? 1 : 0
    };
  }
  destroy() {
    this.provider.destroy();
  }
};
function createChromeLocalAIClient(options = {}) {
  return new ChromeLocalAIClient(options);
}
function createAIClientWithChromeLocalFallback(options) {
  const { localClient, fallbackClient, fallbackModel, onFallback } = options;
  function shouldFallback(err) {
    return err instanceof ChromeAIError && err.fallbackSuggested && Boolean(fallbackClient);
  }
  return {
    async chat(request) {
      try {
        return await localClient.chat(request);
      } catch (err) {
        if (shouldFallback(err)) {
          onFallback?.(err.message, err);
          return await fallbackClient.chat({
            ...request,
            model: fallbackModel || request.model
          });
        }
        throw err;
      }
    },
    async *stream(request) {
      let emittedAny = false;
      try {
        for await (const chunk of localClient.stream(request)) {
          if (chunk.delta) emittedAny = true;
          yield chunk;
        }
      } catch (err) {
        if (!emittedAny && shouldFallback(err)) {
          onFallback?.(err.message, err);
          yield* fallbackClient.stream({
            ...request,
            model: fallbackModel || request.model
          });
          return;
        }
        throw err;
      }
    },
    async listModels() {
      const local = await localClient.listModels();
      if (local.count > 0 || !fallbackClient?.listModels) return local;
      return await fallbackClient.listModels();
    }
  };
}

export {
  CHROME_AI_DIRECT_LANGUAGES,
  looksLikeVietnamese,
  isDirectLanguage,
  ChromeLocalProvider,
  createChromeLocalProvider,
  ChromeLocalAIClient,
  createChromeLocalAIClient,
  createAIClientWithChromeLocalFallback
};
//# sourceMappingURL=chunk-3QJCEZHF.js.map