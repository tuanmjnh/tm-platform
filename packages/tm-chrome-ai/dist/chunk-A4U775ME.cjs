"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; } var _class;









var _chunk4QB3X3AEcjs = require('./chunk-4QB3X3AE.cjs');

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
        if (_optionalChain([signal, 'optionalAccess', _ => _.aborted])) {
          await reader.cancel().catch(() => {
          });
          throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o n\u1ED9i dung.");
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
    if (_optionalChain([signal, 'optionalAccess', _2 => _2.aborted])) {
      throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o n\u1ED9i dung.");
    }
    if (typeof chunk === "string" && chunk.length > 0) {
      yield chunk;
    }
  }
}
var ChromeLocalProvider = (_class = class {
  __init() {this.id = "chrome_local"}
  __init2() {this.name = "Chrome Built-in AI (Gemini Nano - Local)"}
  __init3() {this.keyless = true}
  
  
  
  
  
  
  
  
  constructor(options = {}) {;_class.prototype.__init.call(this);_class.prototype.__init2.call(this);_class.prototype.__init3.call(this);
    this.runtime = options.runtime;
    this.pool = _nullishCoalesce(options.sessionPool, () => ( _chunk4QB3X3AEcjs.defaultChromeAISessionPool));
    this.defaultSystemPrompt = options.defaultSystemPrompt;
    this.defaultOutputLanguage = _nullishCoalesce(options.defaultOutputLanguage, () => ( "en"));
    this.autoDetectVietnamese = _nullishCoalesce(options.autoDetectVietnamese, () => ( true));
    this.defaultTemperature = options.defaultTemperature;
    this.defaultTopK = options.defaultTopK;
    this.streamingChunkMode = _nullishCoalesce(options.streamingChunkMode, () => ( "delta"));
  }
  async checkStatus(requireVietnameseTranslators = true) {
    return _chunk4QB3X3AEcjs.checkChromeLocalAIStatus.call(void 0, {
      runtime: this.runtime,
      requireVietnameseTranslators
    });
  }
  resolveTargetLanguage(prompt, options) {
    if (options.outputLanguage) {
      return options.outputLanguage.toLowerCase();
    }
    const autoVi = _nullishCoalesce(options.autoDetectVietnamese, () => ( this.autoDetectVietnamese));
    if (autoVi && looksLikeVietnamese(prompt)) {
      return "vi";
    }
    return this.defaultOutputLanguage;
  }
  async ensureReady(needsVietnamesePipeline) {
    const status = await this.checkStatus(needsVietnamesePipeline);
    if (status.overallStatus === "READY") return status;
    if (status.overallStatus === "NEEDS_DOWNLOAD") {
      throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)(
        "chrome-ai.needs-download",
        status.reason || "M\xF4 h\xECnh Chrome Built-in AI c\u1EA7n \u0111\u01B0\u1EE3c t\u1EA3i v\u1EC1 tr\u01B0\u1EDBc khi s\u1EED d\u1EE5ng.",
        { status, fallbackSuggested: true }
      );
    }
    if (status.overallStatus === "DOWNLOADING") {
      throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)(
        "chrome-ai.downloading",
        status.reason || "M\xF4 h\xECnh Chrome Built-in AI \u0111ang t\u1EA3i xu\u1ED1ng.",
        { status, fallbackSuggested: true }
      );
    }
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)(
      status.browserSupported ? "chrome-ai.unavailable" : "chrome-ai.unsupported",
      status.reason || "Thi\u1EBFt b\u1ECB ho\u1EB7c tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 Chrome Built-in AI.",
      { status, fallbackSuggested: true }
    );
  }
  async prepareExecution(prompt, options) {
    if (_optionalChain([options, 'access', _3 => _3.signal, 'optionalAccess', _4 => _4.aborted])) {
      throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "Y\xEAu c\u1EA7u \u0111\xE3 b\u1ECB h\u1EE7y.");
    }
    const cleanPrompt = String(_nullishCoalesce(prompt, () => ( ""))).trim();
    if (!cleanPrompt) {
      throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "Prompt kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
        fallbackSuggested: false
      });
    }
    const targetLanguage = this.resolveTargetLanguage(cleanPrompt, options);
    const needsViPipeline = targetLanguage === "vi";
    const lmLanguage = isDirectLanguage(targetLanguage) ? targetLanguage : "en";
    _optionalChain([options, 'access', _5 => _5.onPhase, 'optionalCall', _6 => _6("checking")]);
    await this.ensureReady(needsViPipeline);
    const rawSystemPrompt = _nullishCoalesce(options.systemPrompt, () => ( this.defaultSystemPrompt));
    let effectiveSystemPrompt = rawSystemPrompt;
    let effectivePrompt = cleanPrompt;
    if (needsViPipeline) {
      _optionalChain([options, 'access', _7 => _7.onPhase, 'optionalCall', _8 => _8("translating-input")]);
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
        if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
        throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
      }
    }
    const sessionConfig = {
      systemPrompt: effectiveSystemPrompt,
      initialPrompts: options.initialPrompts,
      temperature: _nullishCoalesce(options.temperature, () => ( this.defaultTemperature)),
      topK: _nullishCoalesce(options.topK, () => ( this.defaultTopK)),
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
    const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, this.runtime);
    let session = null;
    let truncated = false;
    try {
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime
      });
      const fitted = await _chunk4QB3X3AEcjs.fitPromptToSessionQuota.call(void 0, session, inputPrompt, { signal: options.signal });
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
      if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
      if (!_chunk4QB3X3AEcjs.isQuotaExceededError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err);
      if (session) {
        try {
          session.destroy();
        } catch (e) {
        }
        session = null;
      }
      session = await this.pool.cloneSession(sessionConfig, {
        signal: options.signal,
        runtime,
        forceRecreate: true
      });
      const fallbackLimit = Math.max(128, Math.floor(inputPrompt.length * 0.5));
      const shortened = _chunk4QB3X3AEcjs.truncateTextToFitChars.call(void 0, inputPrompt, fallbackLimit);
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
        throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, retryErr);
      }
    } finally {
      if (session) {
        try {
          session.destroy();
        } catch (e2) {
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
    _optionalChain([options, 'access', _9 => _9.onPhase, 'optionalCall', _10 => _10("generating")]);
    const raw = await this.runPromptWithQuotaRecovery(sessionConfig, englishOrDirectPrompt, options);
    let finalContent = raw.output;
    if (needsViPipeline) {
      _optionalChain([options, 'access', _11 => _11.onPhase, 'optionalCall', _12 => _12("translating-output")]);
      const enToVi = await this.pool.acquireTranslator("en", "vi", {
        signal: options.signal,
        runtime: this.runtime
      });
      try {
        finalContent = await enToVi.translate(raw.output, { signal: options.signal });
      } catch (err) {
        if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
        throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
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
    const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, this.runtime);
    const chunkMode = _nullishCoalesce(options.streamingChunkMode, () => ( this.streamingChunkMode));
    _optionalChain([options, 'access', _13 => _13.onPhase, 'optionalCall', _14 => _14("generating")]);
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
      const fitted = await _chunk4QB3X3AEcjs.fitPromptToSessionQuota.call(void 0, session, englishOrDirectPrompt, {
        signal: options.signal
      });
      try {
        for await (const delta of runStreamOnce(session, fitted.prompt)) {
          if (needsViPipeline) {
            englishAccumulated += delta;
            _optionalChain([options, 'access', _15 => _15.onIntermediateChunk, 'optionalCall', _16 => _16(delta)]);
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
        if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
        if (!_chunk4QB3X3AEcjs.isQuotaExceededError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err);
        if (session) {
          try {
            session.destroy();
          } catch (e3) {
          }
          session = null;
        }
        englishAccumulated = "";
        session = await this.pool.cloneSession(sessionConfig, {
          signal: options.signal,
          runtime,
          forceRecreate: true
        });
        const shortened = _chunk4QB3X3AEcjs.truncateTextToFitChars.call(void 0, 
          englishOrDirectPrompt,
          Math.max(128, Math.floor(englishOrDirectPrompt.length * 0.5))
        );
        for await (const delta of runStreamOnce(session, shortened)) {
          if (needsViPipeline) {
            englishAccumulated += delta;
            _optionalChain([options, 'access', _17 => _17.onIntermediateChunk, 'optionalCall', _18 => _18(delta)]);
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
        } catch (e4) {
        }
      }
    }
    if (needsViPipeline) {
      if (_optionalChain([options, 'access', _19 => _19.signal, 'optionalAccess', _20 => _20.aborted])) {
        throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o n\u1ED9i dung.");
      }
      _optionalChain([options, 'access', _21 => _21.onPhase, 'optionalCall', _22 => _22("translating-output")]);
      const enToVi = await this.pool.acquireTranslator("en", "vi", {
        signal: options.signal,
        runtime: this.runtime
      });
      let vietnameseOutput = "";
      try {
        vietnameseOutput = await enToVi.translate(englishAccumulated, { signal: options.signal });
      } catch (err) {
        if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
        throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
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
      if (_optionalChain([options, 'access', _23 => _23.signal, 'optionalAccess', _24 => _24.aborted])) {
        throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "\u0110\xE3 d\u1EEBng t\u1EA1o bi\u1EBFn th\u1EC3.");
      }
      results.push(await this.prompt(item, options));
    }
    return results;
  }
  /** Releases all pooled `LanguageModel` and `Translator` sessions to free VRAM/RAM. */
  destroy() {
    this.pool.destroyAll();
  }
}, _class);
function createChromeLocalProvider(options = {}) {
  return new ChromeLocalProvider(options);
}

// src/aiClient.ts
function splitMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "messages must be a non-empty array", {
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
  const userPrompt = _optionalChain([last, 'optionalAccess', _25 => _25.content, 'optionalAccess', _26 => _26.trim, 'call', _27 => _27()]) || "";
  if (!userPrompt) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "Final prompt message cannot be empty", {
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
    controller.abort(new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", `Timed out after ${timeoutMs}ms`));
  }, timeoutMs);
  const signal = userSignal && typeof AbortSignal.any === "function" ? AbortSignal.any([userSignal, controller.signal]) : controller.signal;
  return {
    signal,
    cleanup: () => clearTimeout(timer)
  };
}
var ChromeLocalAIClient = class {
  
  
  constructor(options = {}) {
    this.provider = new ChromeLocalProvider(options);
    this.defaultTimeoutMs = options.defaultTimeoutMs;
  }
  async chat(request) {
    const { systemPrompt, initialPrompts, userPrompt } = splitMessages(request.messages);
    const { signal, cleanup } = withTimeoutSignal(request.signal, _nullishCoalesce(request.timeoutMs, () => ( this.defaultTimeoutMs)));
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
    const { signal, cleanup } = withTimeoutSignal(request.signal, _nullishCoalesce(request.timeoutMs, () => ( this.defaultTimeoutMs)));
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
    return err instanceof _chunk4QB3X3AEcjs.ChromeAIError && err.fallbackSuggested && Boolean(fallbackClient);
  }
  return {
    async chat(request) {
      try {
        return await localClient.chat(request);
      } catch (err) {
        if (shouldFallback(err)) {
          _optionalChain([onFallback, 'optionalCall', _28 => _28(err.message, err)]);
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
          _optionalChain([onFallback, 'optionalCall', _29 => _29(err.message, err)]);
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
      if (local.count > 0 || !_optionalChain([fallbackClient, 'optionalAccess', _30 => _30.listModels])) return local;
      return await fallbackClient.listModels();
    }
  };
}










exports.CHROME_AI_DIRECT_LANGUAGES = CHROME_AI_DIRECT_LANGUAGES; exports.looksLikeVietnamese = looksLikeVietnamese; exports.isDirectLanguage = isDirectLanguage; exports.ChromeLocalProvider = ChromeLocalProvider; exports.createChromeLocalProvider = createChromeLocalProvider; exports.ChromeLocalAIClient = ChromeLocalAIClient; exports.createChromeLocalAIClient = createChromeLocalAIClient; exports.createAIClientWithChromeLocalFallback = createAIClientWithChromeLocalFallback;
//# sourceMappingURL=chunk-A4U775ME.cjs.map