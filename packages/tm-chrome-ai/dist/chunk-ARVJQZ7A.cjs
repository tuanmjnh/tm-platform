"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; } var _class;// src/errors.ts
var CHROME_AI_ERROR_CODES = {
  UNSUPPORTED: "chrome-ai.unsupported",
  UNAVAILABLE: "chrome-ai.unavailable",
  NEEDS_DOWNLOAD: "chrome-ai.needs-download",
  DOWNLOADING: "chrome-ai.downloading",
  ABORTED: "chrome-ai.aborted",
  QUOTA_EXCEEDED: "chrome-ai.quota-exceeded",
  TRANSLATION_FAILED: "chrome-ai.translation-failed",
  JSON_PARSE_FAILED: "chrome-ai.json-parse-failed",
  EXTENSION_POPUP_BLOCKED: "chrome-ai.extension-popup-blocked",
  INVALID_INPUT: "chrome-ai.invalid-input",
  UNKNOWN: "chrome-ai.unknown"
};
var ChromeAIError = class extends Error {
  
  
  
  
  
  constructor(code, message, extra = {}) {
    super(message, extra.cause !== void 0 ? { cause: extra.cause } : void 0);
    this.name = "ChromeAIError";
    this.code = code;
    this.messageParams = extra.messageParams;
    this.fallbackSuggested = _nullishCoalesce(extra.fallbackSuggested, () => ( (code === CHROME_AI_ERROR_CODES.UNSUPPORTED || code === CHROME_AI_ERROR_CODES.UNAVAILABLE || code === CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD || code === CHROME_AI_ERROR_CODES.DOWNLOADING)));
    this.status = extra.status;
    this.surface = extra.surface;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      ...this.messageParams ? { messageParams: this.messageParams } : {},
      fallbackSuggested: this.fallbackSuggested,
      ...this.surface ? { surface: this.surface } : {}
    };
  }
};
var ChromeAIUnsupportedError = class extends ChromeAIError {
  
  constructor(message, extra = {}) {
    super(_nullishCoalesce(extra.code, () => ( CHROME_AI_ERROR_CODES.UNSUPPORTED)), message, {
      ...extra,
      fallbackSuggested: _nullishCoalesce(extra.fallbackSuggested, () => ( true))
    });
    this.name = "ChromeAIUnsupportedError";
    this.taskType = extra.taskType;
  }
};
var ChromeAIModelNotReadyError = class extends ChromeAIError {
  
  
  constructor(message, extra = {}) {
    const code = _nullishCoalesce(extra.code, () => ( (extra.availability === "downloading" ? CHROME_AI_ERROR_CODES.DOWNLOADING : CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD)));
    super(code, message, {
      ...extra,
      fallbackSuggested: _nullishCoalesce(extra.fallbackSuggested, () => ( true))
    });
    this.name = "ChromeAIModelNotReadyError";
    this.taskType = extra.taskType;
    this.availability = extra.availability;
  }
};
function isAbortError(err) {
  if (!err || typeof err !== "object") return false;
  const candidate = err;
  return candidate.name === "AbortError" || candidate.code === CHROME_AI_ERROR_CODES.ABORTED;
}
function isQuotaExceededError(err) {
  if (!err || typeof err !== "object") return false;
  const candidate = err;
  return candidate.name === "QuotaExceededError" || candidate.code === CHROME_AI_ERROR_CODES.QUOTA_EXCEEDED || typeof candidate.message === "string" && /quotaexceeded/i.test(candidate.message);
}
function toChromeAIError(err, fallbackCode = CHROME_AI_ERROR_CODES.UNKNOWN) {
  if (err instanceof ChromeAIError) return err;
  if (isAbortError(err)) {
    return new ChromeAIError(CHROME_AI_ERROR_CODES.ABORTED, "Chrome Built-in AI request was aborted.", {
      cause: err,
      fallbackSuggested: false
    });
  }
  if (isQuotaExceededError(err)) {
    return new ChromeAIError(
      CHROME_AI_ERROR_CODES.QUOTA_EXCEEDED,
      "Input exceeds Gemini Nano context window quota.",
      { cause: err, fallbackSuggested: true }
    );
  }
  const message = err instanceof Error ? err.message : String(err || "Unknown Chrome Built-in AI error");
  return new ChromeAIError(fallbackCode, message, { cause: err });
}

// src/status.ts
var DEFAULT_LANGUAGE_MODEL_OPTIONS = {
  expectedOutputs: [{ type: "text", languages: ["en"] }]
};
var DEFAULT_FALLBACK_HINT = "Switch to a configured API-key provider (OpenAI, Gemini Cloud, Anthropic) or local Ollama.";
function resolveChromeAIRuntime(custom) {
  if (custom) return custom;
  const scope = globalThis;
  return {
    LanguageModel: "LanguageModel" in scope ? scope.LanguageModel : void 0,
    Translator: "Translator" in scope ? scope.Translator : void 0,
    LanguageDetector: "LanguageDetector" in scope ? scope.LanguageDetector : void 0,
    Summarizer: "Summarizer" in scope ? scope.Summarizer : void 0,
    Writer: "Writer" in scope ? scope.Writer : void 0,
    Rewriter: "Rewriter" in scope ? scope.Rewriter : void 0,
    Proofreader: "Proofreader" in scope ? scope.Proofreader : void 0
  };
}
function normalizeChromeAvailability(value) {
  if (value === "available" || value === "downloadable" || value === "downloading" || value === "unavailable") {
    return value;
  }
  if (value === "readily") return "available";
  if (value === "after-download") return "downloadable";
  return "unavailable";
}
function resolveOverallStatus(browserSupported, parts) {
  if (!browserSupported) {
    return {
      overallStatus: "UNSUPPORTED",
      reason: "Browser does not support Chrome Built-in AI (missing LanguageModel or Translator API)."
    };
  }
  if (parts.some((p) => p === "unavailable")) {
    return {
      overallStatus: "UNSUPPORTED",
      reason: "Device or browser does not meet hardware/storage requirements for Gemini Nano (requires compatible GPU/RAM and ~22GB free disk space)."
    };
  }
  if (parts.some((p) => p === "downloading")) {
    return {
      overallStatus: "DOWNLOADING",
      reason: "AI model or translation pack is currently downloading in the background."
    };
  }
  if (parts.some((p) => p === "downloadable")) {
    return {
      overallStatus: "NEEDS_DOWNLOAD",
      reason: "Gemini Nano (~4GB) or Vietnamese-English translation packs must be downloaded before use."
    };
  }
  return { overallStatus: "READY" };
}
async function checkChromeLocalAIStatus(options = {}) {
  const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
  const runtime = resolveChromeAIRuntime(options.runtime);
  const hasLanguageModelAPI = Boolean(
    runtime.LanguageModel && typeof runtime.LanguageModel.availability === "function" && typeof runtime.LanguageModel.create === "function"
  );
  const hasTranslatorAPI = Boolean(
    runtime.Translator && typeof runtime.Translator.availability === "function" && typeof runtime.Translator.create === "function"
  );
  const requireVi = options.requireVietnameseTranslators !== false;
  const browserSupported = hasLanguageModelAPI && (!requireVi || hasTranslatorAPI);
  if (!hasLanguageModelAPI) {
    return {
      overallStatus: "UNSUPPORTED",
      browserSupported: false,
      hasLanguageModelAPI,
      hasTranslatorAPI,
      canRunOffline: false,
      supportsVietnamesePipeline: false,
      components: {
        languageModel: "unavailable",
        translatorViToEn: "unavailable",
        translatorEnToVi: "unavailable"
      },
      params: null,
      reason: "Browser does not support LanguageModel API (Chrome Built-in AI).",
      fallbackHint: DEFAULT_FALLBACK_HINT,
      checkedAt
    };
  }
  const lmOpts = _nullishCoalesce(options.languageModelOptions, () => ( DEFAULT_LANGUAGE_MODEL_OPTIONS));
  const [lmRaw, viToEnRaw, enToViRaw, params] = await Promise.all([
    runtime.LanguageModel.availability(lmOpts).catch(() => "unavailable"),
    hasTranslatorAPI ? runtime.Translator.availability({ sourceLanguage: "vi", targetLanguage: "en" }).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasTranslatorAPI ? runtime.Translator.availability({ sourceLanguage: "en", targetLanguage: "vi" }).catch(() => "unavailable") : Promise.resolve("unavailable"),
    typeof runtime.LanguageModel.params === "function" ? runtime.LanguageModel.params().catch(() => null) : Promise.resolve(null)
  ]);
  const languageModel = normalizeChromeAvailability(lmRaw);
  const translatorViToEn = normalizeChromeAvailability(viToEnRaw);
  const translatorEnToVi = normalizeChromeAvailability(enToViRaw);
  const requiredParts = requireVi ? [languageModel, translatorViToEn, translatorEnToVi] : [languageModel];
  const { overallStatus, reason } = resolveOverallStatus(browserSupported, requiredParts);
  const supportsVietnamesePipeline = languageModel === "available" && translatorViToEn === "available" && translatorEnToVi === "available";
  return {
    overallStatus,
    browserSupported,
    hasLanguageModelAPI,
    hasTranslatorAPI,
    canRunOffline: languageModel === "available",
    supportsVietnamesePipeline,
    components: {
      languageModel,
      translatorViToEn,
      translatorEnToVi
    },
    params,
    ...reason ? { reason } : {},
    ...overallStatus === "UNSUPPORTED" ? { fallbackHint: DEFAULT_FALLBACK_HINT } : {},
    checkedAt
  };
}

// src/sessionPool.ts
function stableIOKey(io) {
  if (!io || io.length === 0) return "";
  return io.map((item) => `${item.type}:${(_nullishCoalesce(item.languages, () => ( []))).slice().sort().join(",")}`).sort().join("|");
}
function buildSessionPoolKey(config = {}) {
  const initialKey = (_nullishCoalesce(config.initialPrompts, () => ( []))).map((m) => `${m.role}:${m.content}`).join("");
  return JSON.stringify({
    s: _nullishCoalesce(config.systemPrompt, () => ( "")),
    i: initialKey,
    t: _nullishCoalesce(config.temperature, () => ( null)),
    k: _nullishCoalesce(config.topK, () => ( null)),
    in: stableIOKey(config.expectedInputs),
    out: stableIOKey(_nullishCoalesce(config.expectedOutputs, () => ( DEFAULT_LANGUAGE_MODEL_OPTIONS.expectedOutputs)))
  });
}
function buildCreateOptions(config) {
  const initialPrompts = [];
  if (config.systemPrompt && config.systemPrompt.trim()) {
    initialPrompts.push({ role: "system", content: config.systemPrompt.trim() });
  }
  if (config.initialPrompts && config.initialPrompts.length > 0) {
    initialPrompts.push(...config.initialPrompts);
  }
  return {
    ...initialPrompts.length > 0 ? { initialPrompts } : {},
    ...config.temperature !== void 0 ? { temperature: config.temperature } : {},
    ...config.topK !== void 0 ? { topK: config.topK } : {},
    ...config.expectedInputs ? { expectedInputs: config.expectedInputs } : {},
    expectedOutputs: _nullishCoalesce(config.expectedOutputs, () => ( DEFAULT_LANGUAGE_MODEL_OPTIONS.expectedOutputs))
  };
}
var CHARS_PER_TOKEN_ESTIMATE = 3.5;
function truncateTextToFitChars(text, maxChars) {
  if (maxChars <= 0) return "";
  if (text.length <= maxChars) return text;
  const marker = "\n...[truncated to fit context window]...\n";
  if (maxChars <= marker.length + 32) {
    return text.slice(0, Math.max(1, maxChars));
  }
  const available = maxChars - marker.length;
  const head = Math.ceil(available * 0.75);
  const tail = available - head;
  return `${text.slice(0, head)}${marker}${tail > 0 ? text.slice(-tail) : ""}`;
}
async function fitPromptToSessionQuota(session, prompt, options = {}) {
  const quota = Number.isFinite(session.inputQuota) && session.inputQuota > 0 ? session.inputQuota : 4096;
  const usage = Number.isFinite(session.inputUsage) && session.inputUsage >= 0 ? session.inputUsage : 0;
  const reserve = Math.max(64, _nullishCoalesce(options.reserveOutputTokens, () => ( 256)));
  const remainingQuota = Math.max(64, quota - usage - reserve);
  let measuredTokens;
  if (typeof session.measureInputUsage === "function") {
    try {
      measuredTokens = await session.measureInputUsage(prompt, { signal: options.signal });
    } catch (err) {
      if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
      measuredTokens = Math.ceil(prompt.length / CHARS_PER_TOKEN_ESTIMATE);
    }
  } else {
    measuredTokens = Math.ceil(prompt.length / CHARS_PER_TOKEN_ESTIMATE);
  }
  if (measuredTokens <= remainingQuota) {
    return {
      prompt,
      truncated: false,
      estimatedTokens: measuredTokens,
      remainingQuota
    };
  }
  const ratio = Math.max(0.1, remainingQuota * 0.85 / Math.max(1, measuredTokens));
  const targetChars = Math.max(64, Math.floor(prompt.length * ratio));
  const truncatedPrompt = truncateTextToFitChars(prompt, targetChars);
  return {
    prompt: truncatedPrompt,
    truncated: true,
    estimatedTokens: Math.ceil(truncatedPrompt.length / CHARS_PER_TOKEN_ESTIMATE),
    remainingQuota
  };
}
var ChromeAISessionPool = (_class = class {
  __init() {this.sessions = /* @__PURE__ */ new Map()}
  __init2() {this.pendingSessions = /* @__PURE__ */ new Map()}
  __init3() {this.translators = /* @__PURE__ */ new Map()}
  __init4() {this.pendingTranslators = /* @__PURE__ */ new Map()}
  
  constructor(options = {}) {;_class.prototype.__init.call(this);_class.prototype.__init2.call(this);_class.prototype.__init3.call(this);_class.prototype.__init4.call(this);
    this.runtime = options.runtime;
  }
  getRuntime(override) {
    return resolveChromeAIRuntime(_nullishCoalesce(override, () => ( this.runtime)));
  }
  async acquireBaseSession(config = {}, options = {}) {
    if (_optionalChain([options, 'access', _ => _.signal, 'optionalAccess', _2 => _2.aborted])) {
      throw new ChromeAIError("chrome-ai.aborted", "Session creation was aborted.");
    }
    const runtime = this.getRuntime(options.runtime);
    if (!runtime.LanguageModel || typeof runtime.LanguageModel.create !== "function") {
      throw new ChromeAIError(
        "chrome-ai.unsupported",
        "Browser does not support the LanguageModel API.",
        { messageParams: { apiName: "LanguageModel" } }
      );
    }
    const key = buildSessionPoolKey(config);
    if (options.forceRecreate) {
      this.destroySessionByKey(key);
    }
    const existing = this.sessions.get(key);
    if (existing) {
      return existing;
    }
    const pending = this.pendingSessions.get(key);
    if (pending) {
      return pending;
    }
    const createOpts = buildCreateOptions(config);
    const promise = runtime.LanguageModel.create({
      ...createOpts,
      signal: options.signal
    }).then((session) => {
      this.sessions.set(key, session);
      return session;
    }).catch((err) => {
      throw toChromeAIError(err);
    }).finally(() => {
      this.pendingSessions.delete(key);
    });
    this.pendingSessions.set(key, promise);
    return promise;
  }
  /**
   * Acquires an isolated session via `baseSession.clone()`, preserving systemPrompt
   * and weights without polluting the pooled base session's `inputUsage`.
   * Callers should call `cloned.destroy()` in a `finally` block when finished.
   */
  async cloneSession(config = {}, options = {}) {
    const base = await this.acquireBaseSession(config, options);
    if (typeof base.clone === "function") {
      try {
        return await base.clone({ signal: options.signal });
      } catch (err) {
        if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
        if (isQuotaExceededError(err)) {
          const fresh = await this.acquireBaseSession(config, { ...options, forceRecreate: true });
          return await fresh.clone({ signal: options.signal });
        }
        throw toChromeAIError(err);
      }
    }
    return await this.acquireBaseSession(config, { ...options, forceRecreate: true });
  }
  async acquireTranslator(sourceLanguage, targetLanguage, options = {}) {
    if (_optionalChain([options, 'access', _3 => _3.signal, 'optionalAccess', _4 => _4.aborted])) {
      throw new ChromeAIError("chrome-ai.aborted", "Translator request was aborted.");
    }
    const runtime = this.getRuntime(options.runtime);
    if (!runtime.Translator || typeof runtime.Translator.create !== "function") {
      throw new ChromeAIError(
        "chrome-ai.unsupported",
        "Browser does not support the Translator API.",
        { messageParams: { apiName: "Translator" } }
      );
    }
    const key = `${sourceLanguage}->${targetLanguage}`;
    const existing = this.translators.get(key);
    if (existing) {
      return existing;
    }
    const pending = this.pendingTranslators.get(key);
    if (pending) {
      return pending;
    }
    const promise = runtime.Translator.create({
      sourceLanguage,
      targetLanguage,
      signal: options.signal
    }).then((instance) => {
      this.translators.set(key, instance);
      return instance;
    }).catch((err) => {
      throw toChromeAIError(err, "chrome-ai.translation-failed");
    }).finally(() => {
      this.pendingTranslators.delete(key);
    });
    this.pendingTranslators.set(key, promise);
    return promise;
  }
  destroySession(config = {}) {
    return this.destroySessionByKey(buildSessionPoolKey(config));
  }
  destroySessionByKey(key) {
    const existing = this.sessions.get(key);
    if (!existing) return false;
    this.sessions.delete(key);
    try {
      existing.destroy();
    } catch (e) {
    }
    return true;
  }
  destroyAll() {
    for (const key of Array.from(this.sessions.keys())) {
      this.destroySessionByKey(key);
    }
    for (const [key, translator] of this.translators.entries()) {
      this.translators.delete(key);
      try {
        _optionalChain([translator, 'access', _5 => _5.destroy, 'optionalCall', _6 => _6()]);
      } catch (e2) {
      }
    }
    this.pendingSessions.clear();
    this.pendingTranslators.clear();
  }
  getStats() {
    return {
      languageModelSessions: this.sessions.size,
      translatorInstances: this.translators.size,
      keys: Array.from(this.sessions.keys())
    };
  }
}, _class);
var defaultChromeAISessionPool = new ChromeAISessionPool();
function disposeAll() {
  defaultChromeAISessionPool.destroyAll();
}





















exports.CHROME_AI_ERROR_CODES = CHROME_AI_ERROR_CODES; exports.ChromeAIError = ChromeAIError; exports.ChromeAIUnsupportedError = ChromeAIUnsupportedError; exports.ChromeAIModelNotReadyError = ChromeAIModelNotReadyError; exports.isAbortError = isAbortError; exports.isQuotaExceededError = isQuotaExceededError; exports.toChromeAIError = toChromeAIError; exports.DEFAULT_LANGUAGE_MODEL_OPTIONS = DEFAULT_LANGUAGE_MODEL_OPTIONS; exports.DEFAULT_FALLBACK_HINT = DEFAULT_FALLBACK_HINT; exports.resolveChromeAIRuntime = resolveChromeAIRuntime; exports.normalizeChromeAvailability = normalizeChromeAvailability; exports.checkChromeLocalAIStatus = checkChromeLocalAIStatus; exports.buildSessionPoolKey = buildSessionPoolKey; exports.buildCreateOptions = buildCreateOptions; exports.truncateTextToFitChars = truncateTextToFitChars; exports.fitPromptToSessionQuota = fitPromptToSessionQuota; exports.ChromeAISessionPool = ChromeAISessionPool; exports.defaultChromeAISessionPool = defaultChromeAISessionPool; exports.disposeAll = disposeAll;
//# sourceMappingURL=chunk-ARVJQZ7A.cjs.map