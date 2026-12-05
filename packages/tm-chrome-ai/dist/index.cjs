"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; } var _class;

var _chunk6I4NWSVWcjs = require('./chunk-6I4NWSVW.cjs');









var _chunk2MI2JCNScjs = require('./chunk-2MI2JCNS.cjs');




















var _chunkARVJQZ7Acjs = require('./chunk-ARVJQZ7A.cjs');

// src/diagnostics.ts
var CHROME_TASK_MODEL_CATALOG = {
  "language-model": {
    taskType: "language-model",
    apiName: "LanguageModel",
    internalModelName: "nano_v3_cpu_model",
    modelCategory: "foundation",
    estimatedSize: "~4 GB",
    purpose: "General-purpose brain for free-form chat, ideation, post drafting, classification, and structured JSON extraction (heaviest RAM/VRAM footprint).",
    modelHint: "nano_v3_cpu_model (Gemini Nano ~4 GB)",
    supportedLanguages: ["en", "ja", "es", "fr", "de"]
  },
  translator: {
    taskType: "translator",
    apiName: "Translator",
    internalModelName: "TranslateKit",
    modelCategory: "small-expert",
    estimatedSize: "~30-50 MB / pair",
    purpose: "Bidirectional on-device translation packs (strong Vietnamese vi <-> en support) and i18n JSON localization.",
    modelHint: "TranslateKit bidirectional language packs (incl. vi <-> en)",
    supportedLanguages: ["vi", "en", "ja", "es", "fr", "de", "ko", "zh"]
  },
  "language-detector": {
    taskType: "language-detector",
    apiName: "LanguageDetector",
    internalModelName: "TranslateKit",
    modelCategory: "small-expert",
    estimatedSize: "~20-40 MB",
    purpose: "Lightweight on-device language identification returning ranked language codes and confidence scores.",
    modelHint: "TranslateKit lightweight language identification model",
    supportedLanguages: ["*"]
  },
  summarizer: {
    taskType: "summarizer",
    apiName: "Summarizer",
    internalModelName: "summarizer_small_expert_model",
    modelCategory: "small-expert",
    estimatedSize: "~30-80 MB",
    purpose: "Lightweight summarization expert for articles, web pages, emails, and comments (key-points, tldr, teaser, headline). Prefer this over 4GB LanguageModel for summarization.",
    modelHint: "summarizer_small_expert_model (fast summarization)",
    supportedLanguages: ["en", "ja", "es"]
  },
  writer: {
    taskType: "writer",
    apiName: "Writer",
    internalModelName: "laya_en_wint8 / laya_ml_wint8",
    modelCategory: "small-expert",
    estimatedSize: "~100-300 MB",
    purpose: "Lightweight LoRA writer adapter (en for English, ml for multilingual) for fast draft generation with tone, format, and length controls.",
    modelHint: "laya_en_wint8 (English) & laya_ml_wint8 (Multilingual) LoRA adapters",
    supportedLanguages: ["en", "ja", "es"]
  },
  rewriter: {
    taskType: "rewriter",
    apiName: "Rewriter",
    internalModelName: "laya_en_wint8 / laya_ml_wint8",
    modelCategory: "small-expert",
    estimatedSize: "~100-300 MB",
    purpose: "Lightweight LoRA rewriter adapter (en for English, ml for multilingual) to adjust tone (more-formal/more-casual) and length (shorter/longer).",
    modelHint: "laya_en_wint8 (English) & laya_ml_wint8 (Multilingual) LoRA adapters",
    supportedLanguages: ["en", "ja", "es"]
  },
  proofreader: {
    taskType: "proofreader",
    apiName: "Proofreader",
    internalModelName: "proofreader_small_expert_model",
    modelCategory: "small-expert",
    estimatedSize: "~30-80 MB",
    purpose: "Lightweight proofreading expert that fixes spelling, grammar, and punctuation in text inputs while preserving the author voice.",
    modelHint: "proofreader_small_expert_model (grammar & spelling correction)",
    supportedLanguages: ["en"]
  }
};
var CHROME_SYSTEM_RESERVED_MODELS = [
  {
    id: "gemma4_cpu_model",
    internalModelName: "gemma4_cpu_model",
    apiName: "Chrome Internal System",
    modelCategory: "system-reserved",
    estimatedSize: "~4 GB",
    purpose: "Next-generation Chrome system-reserved model used internally for browser features (anti-scam protection, smart history). No public Web or Extension API is exposed yet.",
    publicApiAvailable: false
  }
];
function buildTaskStatus(taskType, supported, availability) {
  const meta = CHROME_TASK_MODEL_CATALOG[taskType];
  return {
    taskType,
    apiName: meta.apiName,
    supported,
    availability,
    ready: supported && availability === "available",
    needsDownload: supported && availability === "downloadable",
    downloading: supported && availability === "downloading",
    modelCategory: meta.modelCategory,
    internalModelName: meta.internalModelName,
    estimatedSize: meta.estimatedSize,
    purpose: meta.purpose,
    modelHint: meta.modelHint
  };
}
function combineAvailabilities(list) {
  if (list.some((a) => a === "unavailable")) return "unavailable";
  if (list.some((a) => a === "downloading")) return "downloading";
  if (list.some((a) => a === "downloadable")) return "downloadable";
  return "available";
}
async function checkSystemHealth(options = {}) {
  const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const lmOpts = _nullishCoalesce(options.languageModelOptions, () => ( _chunkARVJQZ7Acjs.DEFAULT_LANGUAGE_MODEL_OPTIONS));
  const hasLM = Boolean(_optionalChain([runtime, 'access', _ => _.LanguageModel, 'optionalAccess', _2 => _2.availability]) && _optionalChain([runtime, 'access', _3 => _3.LanguageModel, 'optionalAccess', _4 => _4.create]));
  const hasTranslator = Boolean(_optionalChain([runtime, 'access', _5 => _5.Translator, 'optionalAccess', _6 => _6.availability]) && _optionalChain([runtime, 'access', _7 => _7.Translator, 'optionalAccess', _8 => _8.create]));
  const hasDetector = Boolean(_optionalChain([runtime, 'access', _9 => _9.LanguageDetector, 'optionalAccess', _10 => _10.availability]) && _optionalChain([runtime, 'access', _11 => _11.LanguageDetector, 'optionalAccess', _12 => _12.create]));
  const hasSummarizer = Boolean(_optionalChain([runtime, 'access', _13 => _13.Summarizer, 'optionalAccess', _14 => _14.availability]) && _optionalChain([runtime, 'access', _15 => _15.Summarizer, 'optionalAccess', _16 => _16.create]));
  const hasWriter = Boolean(_optionalChain([runtime, 'access', _17 => _17.Writer, 'optionalAccess', _18 => _18.availability]) && _optionalChain([runtime, 'access', _19 => _19.Writer, 'optionalAccess', _20 => _20.create]));
  const hasRewriter = Boolean(_optionalChain([runtime, 'access', _21 => _21.Rewriter, 'optionalAccess', _22 => _22.availability]) && _optionalChain([runtime, 'access', _23 => _23.Rewriter, 'optionalAccess', _24 => _24.create]));
  const hasProofreader = Boolean(_optionalChain([runtime, 'access', _25 => _25.Proofreader, 'optionalAccess', _26 => _26.availability]) && _optionalChain([runtime, 'access', _27 => _27.Proofreader, 'optionalAccess', _28 => _28.create]));
  const [
    lmRaw,
    viToEnRaw,
    enToViRaw,
    detectorRaw,
    summarizerRaw,
    writerRaw,
    rewriterRaw,
    proofreaderRaw,
    lmParams
  ] = await Promise.all([
    hasLM ? runtime.LanguageModel.availability(lmOpts).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasTranslator ? runtime.Translator.availability(_nullishCoalesce(options.translatorPair, () => ( { sourceLanguage: "vi", targetLanguage: "en" }))).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasTranslator ? runtime.Translator.availability({ sourceLanguage: "en", targetLanguage: "vi" }).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasDetector ? runtime.LanguageDetector.availability(options.languageDetectorOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasSummarizer ? runtime.Summarizer.availability(options.summarizerOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasWriter ? runtime.Writer.availability(options.writerOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasRewriter ? runtime.Rewriter.availability(options.rewriterOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasProofreader ? runtime.Proofreader.availability(options.proofreaderOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasLM && typeof runtime.LanguageModel.params === "function" ? runtime.LanguageModel.params().catch(() => null) : Promise.resolve(null)
  ]);
  const lmAvail = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, lmRaw);
  const viToEn = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, viToEnRaw);
  const enToVi = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, enToViRaw);
  const translatorAvail = hasTranslator ? combineAvailabilities([viToEn, enToVi]) : "unavailable";
  const tasks = {
    "language-model": buildTaskStatus("language-model", hasLM, lmAvail),
    translator: buildTaskStatus("translator", hasTranslator, translatorAvail),
    "language-detector": buildTaskStatus("language-detector", hasDetector, _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, detectorRaw)),
    summarizer: buildTaskStatus("summarizer", hasSummarizer, _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, summarizerRaw)),
    writer: buildTaskStatus("writer", hasWriter, _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, writerRaw)),
    rewriter: buildTaskStatus("rewriter", hasRewriter, _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, rewriterRaw)),
    proofreader: buildTaskStatus("proofreader", hasProofreader, _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, proofreaderRaw))
  };
  const allTaskList = Object.values(tasks);
  const readyTasks = allTaskList.filter((t) => t.ready).map((t) => t.taskType);
  const downloadableTasks = allTaskList.filter((t) => t.needsDownload).map((t) => t.taskType);
  const downloadingTasks = allTaskList.filter((t) => t.downloading).map((t) => t.taskType);
  const unavailableTasks = allTaskList.filter((t) => t.supported && t.availability === "unavailable").map((t) => t.taskType);
  const unsupportedApis = allTaskList.filter((t) => !t.supported).map((t) => t.taskType);
  const browserSupported = allTaskList.some((t) => t.supported);
  const canRunPromptOffline = tasks["language-model"].ready;
  const supportsVietnamesePipeline = canRunPromptOffline && tasks.translator.ready;
  let overallStatus;
  let reason;
  if (!hasLM || lmAvail === "unavailable") {
    if (readyTasks.length > 0) {
      overallStatus = "READY";
    } else if (downloadingTasks.length > 0) {
      overallStatus = "DOWNLOADING";
    } else if (downloadableTasks.length > 0) {
      overallStatus = "NEEDS_DOWNLOAD";
    } else {
      overallStatus = "UNSUPPORTED";
      reason = hasLM ? "Device does not meet hardware or free disk space (~22GB) requirements for Chrome Built-in AI." : "Browser does not support Chrome Built-in AI APIs.";
    }
  } else if (lmAvail === "downloading" || hasTranslator && translatorAvail === "downloading") {
    overallStatus = "DOWNLOADING";
    reason = "AI model or translation pack is currently downloading in the background.";
  } else if (lmAvail === "downloadable" || hasTranslator && translatorAvail === "downloadable") {
    overallStatus = "NEEDS_DOWNLOAD";
    reason = "Gemini Nano (~4GB) or Vietnamese-English translation packs must be downloaded before use.";
  } else {
    overallStatus = "READY";
  }
  return {
    checkedAt,
    overallStatus,
    browserSupported,
    canRunPromptOffline,
    supportsVietnamesePipeline,
    languageModelParams: lmParams,
    translatorPairs: { viToEn, enToVi },
    tasks,
    readyTasks,
    downloadableTasks,
    downloadingTasks,
    unavailableTasks,
    unsupportedApis,
    ...reason ? { reason } : {},
    ...overallStatus === "UNSUPPORTED" ? { fallbackHint: _chunkARVJQZ7Acjs.DEFAULT_FALLBACK_HINT } : {}
  };
}
async function getAllModelsStatus(options = {}) {
  const health = await checkSystemHealth(options);
  const models = Object.keys(health.tasks).map((id) => {
    const task = health.tasks[id];
    const meta = CHROME_TASK_MODEL_CATALOG[id];
    return {
      id,
      apiName: task.apiName,
      internalModelName: task.internalModelName,
      modelCategory: meta.modelCategory,
      estimatedSize: task.estimatedSize,
      purpose: task.purpose,
      supported: task.supported,
      status: task.availability,
      ready: task.ready,
      needsDownload: task.needsDownload,
      downloading: task.downloading,
      supportedLanguages: meta.supportedLanguages
    };
  });
  const byId = models.reduce((acc, entry) => {
    acc[entry.id] = entry;
    return acc;
  }, {});
  return {
    checkedAt: health.checkedAt,
    overallStatus: health.overallStatus,
    languageModelParams: health.languageModelParams,
    translatorPairs: health.translatorPairs,
    models,
    byId,
    systemModels: [...CHROME_SYSTEM_RESERVED_MODELS]
  };
}
function makePercentMonitor(onProgress) {
  return (monitor) => {
    if (!monitor || typeof monitor.addEventListener !== "function") return;
    monitor.addEventListener("downloadprogress", (event) => {
      const raw = typeof _optionalChain([event, 'optionalAccess', _29 => _29.loaded]) === "number" && Number.isFinite(event.loaded) ? event.loaded : 0;
      const loaded = Math.max(0, Math.min(1, raw));
      const percent = Math.round(loaded * 100);
      _optionalChain([onProgress, 'optionalCall', _30 => _30(percent, { loaded, total: _optionalChain([event, 'optionalAccess', _31 => _31.total]) })]);
    });
  };
}
async function ensureSimpleTaskReady(taskType, api, apiLabel, opts, signal, monitor, onProgress) {
  if (!_optionalChain([api, 'optionalAccess', _32 => _32.availability]) || !_optionalChain([api, 'optionalAccess', _33 => _33.create])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const avail = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, await api.availability(opts));
  if (avail === "available") {
    _optionalChain([onProgress, 'optionalCall', _34 => _34(100, { loaded: 1 })]);
    return "available";
  }
  if (avail === "unavailable") {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(`${apiLabel} is unavailable on this device.`, {
      code: _chunkARVJQZ7Acjs.CHROME_AI_ERROR_CODES.UNAVAILABLE,
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const instance = await api.create({ ...opts, signal, monitor });
  try {
    _optionalChain([onProgress, 'optionalCall', _35 => _35(100, { loaded: 1 })]);
  } finally {
    _optionalChain([instance, 'access', _36 => _36.destroy, 'optionalCall', _37 => _37()]);
  }
  return "available";
}
async function ensureModelReady(taskType, options = {}, onProgress) {
  if (_optionalChain([options, 'access', _38 => _38.signal, 'optionalAccess', _39 => _39.aborted])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)(_chunkARVJQZ7Acjs.CHROME_AI_ERROR_CODES.ABORTED, "Model download was aborted.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const monitor = makePercentMonitor(onProgress);
  const { runtime: _r, signal: _s, ...apiOptions } = options;
  try {
    if (taskType === "language-model") {
      const opts = {
        ..._chunkARVJQZ7Acjs.DEFAULT_LANGUAGE_MODEL_OPTIONS,
        ...apiOptions
      };
      return await ensureSimpleTaskReady(
        taskType,
        runtime.LanguageModel,
        "LanguageModel",
        opts,
        options.signal,
        monitor,
        onProgress
      );
    }
    if (taskType === "translator") {
      const trOpts = apiOptions;
      const pair = {
        sourceLanguage: _nullishCoalesce(trOpts.sourceLanguage, () => ( "vi")),
        targetLanguage: _nullishCoalesce(trOpts.targetLanguage, () => ( "en"))
      };
      return await ensureSimpleTaskReady(
        taskType,
        runtime.Translator,
        "Translator",
        pair,
        options.signal,
        monitor,
        onProgress
      );
    }
    const simpleMap = {
      "language-detector": { api: runtime.LanguageDetector, label: "LanguageDetector" },
      summarizer: { api: runtime.Summarizer, label: "Summarizer" },
      writer: { api: runtime.Writer, label: "Writer" },
      rewriter: { api: runtime.Rewriter, label: "Rewriter" },
      proofreader: { api: runtime.Proofreader, label: "Proofreader" }
    };
    const entry = simpleMap[taskType];
    return await ensureSimpleTaskReady(
      taskType,
      entry.api,
      entry.label,
      apiOptions,
      options.signal,
      monitor,
      onProgress
    );
  } catch (err) {
    if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, _chunkARVJQZ7Acjs.CHROME_AI_ERROR_CODES.ABORTED);
    if (err instanceof _chunkARVJQZ7Acjs.ChromeAIError) throw err;
    throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err);
  }
}
async function downloadModelById(modelId, options = {}, onProgress) {
  await ensureModelReady(modelId, options, onProgress);
  const report = await getAllModelsStatus({ runtime: options.runtime });
  return report.byId[modelId];
}

// src/pipeline.ts
function makeProgressMonitor(onProgress) {
  return (m) => {
    _optionalChain([m, 'optionalAccess', _40 => _40.addEventListener, 'optionalCall', _41 => _41("downloadprogress", (event) => {
      const raw = typeof _optionalChain([event, 'optionalAccess', _42 => _42.loaded]) === "number" && Number.isFinite(event.loaded) ? event.loaded : 0;
      const loaded = Math.max(0, Math.min(1, raw));
      _optionalChain([onProgress, 'optionalCall', _43 => _43(Math.round(loaded * 100), { loaded, total: _optionalChain([event, 'optionalAccess', _44 => _44.total]) })]);
    })]);
  };
}
async function* iterateTextStream(stream, signal) {
  const maybeReadable = stream;
  if (typeof maybeReadable.getReader === "function") {
    const reader = maybeReadable.getReader();
    try {
      while (true) {
        if (_optionalChain([signal, 'optionalAccess', _45 => _45.aborted])) {
          await reader.cancel().catch(() => {
          });
          throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "Streaming generation was aborted.");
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
    if (_optionalChain([signal, 'optionalAccess', _46 => _46.aborted])) {
      throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "Streaming generation was aborted.");
    }
    if (typeof chunk === "string" && chunk.length > 0) {
      yield chunk;
    }
  }
}
async function generateText(prompt, options = {}) {
  const provider = new (0, _chunk2MI2JCNScjs.ChromeLocalProvider)({
    runtime: options.runtime,
    sessionPool: _nullishCoalesce(options.sessionPool, () => ( _chunkARVJQZ7Acjs.defaultChromeAISessionPool))
  });
  return provider.prompt(prompt, options);
}
function splitCompleteSentences(buffer) {
  const ready = [];
  let remaining = buffer;
  const boundaryRe = /^([\s\S]*?(?:[.!?]\s+|\n{2,}))([\s\S]*)$/;
  while (true) {
    const match = boundaryRe.exec(remaining);
    if (!match) break;
    const segment = match[1].trim();
    if (segment) ready.push(segment);
    remaining = match[2];
  }
  return { ready, rest: remaining };
}
async function streamText(prompt, options = {}, onChunk) {
  const pool = _nullishCoalesce(options.sessionPool, () => ( _chunkARVJQZ7Acjs.defaultChromeAISessionPool));
  const provider = new (0, _chunk2MI2JCNScjs.ChromeLocalProvider)({
    runtime: options.runtime,
    sessionPool: pool
  });
  const isSentenceViMode = options.viStreamMode === "sentence" && (options.outputLanguage === "vi" || !options.outputLanguage && _chunk2MI2JCNScjs.looksLikeVietnamese.call(void 0, prompt));
  if (!isSentenceViMode) {
    let full = "";
    for await (const chunk of provider.promptStreaming(prompt, options)) {
      if (chunk.delta) full += chunk.delta;
      _optionalChain([onChunk, 'optionalCall', _47 => _47(chunk.delta, chunk)]);
    }
    return full;
  }
  let englishBuffer = "";
  let translatedFull = "";
  const pendingEnglish = [];
  for await (const chunk of provider.promptStreaming(prompt, {
    ...options,
    outputLanguage: "en",
    onIntermediateChunk: void 0
  })) {
    if (chunk.delta) {
      englishBuffer += chunk.delta;
      const { ready, rest } = splitCompleteSentences(englishBuffer);
      englishBuffer = rest;
      if (ready.length > 0) {
        const enToVi = await pool.acquireTranslator("en", "vi", {
          signal: options.signal,
          runtime: options.runtime
        });
        for (const sentence of ready) {
          const vi = await enToVi.translate(sentence, { signal: options.signal });
          const delta = translatedFull ? ` ${vi}` : vi;
          translatedFull += delta;
          _optionalChain([onChunk, 'optionalCall', _48 => _48(delta, {
            delta,
            done: false,
            phase: "translating-output",
            usedTranslationPipeline: true
          })]);
        }
      }
    }
    if (chunk.done && englishBuffer.trim()) {
      pendingEnglish.push(englishBuffer.trim());
    }
  }
  if (pendingEnglish.length > 0) {
    const enToVi = await pool.acquireTranslator("en", "vi", {
      signal: options.signal,
      runtime: options.runtime
    });
    const vi = await enToVi.translate(pendingEnglish.join(" "), { signal: options.signal });
    const delta = translatedFull ? ` ${vi}` : vi;
    translatedFull += delta;
    _optionalChain([onChunk, 'optionalCall', _49 => _49(delta, {
      delta,
      done: false,
      phase: "translating-output",
      usedTranslationPipeline: true
    })]);
  }
  _optionalChain([onChunk, 'optionalCall', _50 => _50("", {
    delta: "",
    done: true,
    phase: "translating-output",
    usedTranslationPipeline: true
  })]);
  return translatedFull;
}
function stripMarkdownFences(raw) {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}
function parseJsonSafe(raw) {
  const cleaned = stripMarkdownFences(raw);
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const objStart = cleaned.indexOf("{");
    const arrStart = cleaned.indexOf("[");
    let start = -1;
    if (objStart >= 0 && arrStart >= 0) start = Math.min(objStart, arrStart);
    else start = Math.max(objStart, arrStart);
    if (start >= 0) {
      const openChar = cleaned[start];
      const closeChar = openChar === "{" ? "}" : "]";
      const end = cleaned.lastIndexOf(closeChar);
      if (end > start) {
        try {
          return JSON.parse(cleaned.slice(start, end + 1));
        } catch (e2) {
        }
      }
    }
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)(
      "chrome-ai.json-parse-failed",
      `Failed to parse valid JSON from model output: ${cleaned.slice(0, 160)}`,
      { fallbackSuggested: false }
    );
  }
}
async function extractJSON(text, schemaDescription, options = {}) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Input text for extractJSON cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Input text cannot be empty" }
    });
  }
  const provider = new (0, _chunk2MI2JCNScjs.ChromeLocalProvider)({
    runtime: options.runtime,
    sessionPool: _nullishCoalesce(options.sessionPool, () => ( _chunkARVJQZ7Acjs.defaultChromeAISessionPool))
  });
  const systemPrompt = "You are a strict JSON extraction engine. Return ONLY valid JSON matching the requested schema. Do not include markdown, prose, or explanations.";
  const userPrompt = [
    `Target JSON schema / structure:
${schemaDescription.trim()}`,
    `Source text:
${text.trim()}`,
    "Output valid JSON only:"
  ].join("\n\n");
  let rawOutput;
  try {
    const res = await provider.prompt(userPrompt, {
      systemPrompt,
      outputLanguage: "en",
      temperature: _nullishCoalesce(options.temperature, () => ( 0.1)),
      topK: options.topK,
      signal: options.signal,
      ...options.responseSchema ? { responseConstraint: options.responseSchema } : {}
    });
    rawOutput = res.content;
  } catch (err) {
    if (options.responseSchema && !_chunkARVJQZ7Acjs.isAbortError.call(void 0, err) && !(err instanceof _chunkARVJQZ7Acjs.ChromeAIUnsupportedError) && !(err instanceof _chunkARVJQZ7Acjs.ChromeAIModelNotReadyError)) {
      const res = await provider.prompt(userPrompt, {
        systemPrompt,
        outputLanguage: "en",
        temperature: _nullishCoalesce(options.temperature, () => ( 0.1)),
        topK: options.topK,
        signal: options.signal
      });
      rawOutput = res.content;
    } else {
      throw err;
    }
  }
  const parsed = parseJsonSafe(rawOutput);
  return options.validate ? options.validate(parsed) : parsed;
}
async function translateText(text, sourceLang, targetLang, onProgressOrOptions, maybeOptions = {}) {
  const onProgress = typeof onProgressOrOptions === "function" ? onProgressOrOptions : _optionalChain([onProgressOrOptions, 'optionalAccess', _51 => _51.onDownloadProgress]);
  const options = typeof onProgressOrOptions === "function" ? maybeOptions : _nullishCoalesce(onProgressOrOptions, () => ( maybeOptions));
  if (_optionalChain([options, 'access', _52 => _52.signal, 'optionalAccess', _53 => _53.aborted])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "Translation request was aborted.", {
      fallbackSuggested: false
    });
  }
  if (!_optionalChain([sourceLang, 'optionalAccess', _54 => _54.trim, 'call', _55 => _55()]) || !_optionalChain([targetLang, 'optionalAccess', _56 => _56.trim, 'call', _57 => _57()])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "sourceLang and targetLang are required.", {
      fallbackSuggested: false,
      messageParams: { detail: "sourceLang and targetLang are required" }
    });
  }
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) return text;
  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) return text;
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  if (!_optionalChain([runtime, 'access', _58 => _58.Translator, 'optionalAccess', _59 => _59.availability]) || !_optionalChain([runtime, 'access', _60 => _60.Translator, 'optionalAccess', _61 => _61.create])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)("Browser does not support the Translator API.", {
      taskType: "translator",
      messageParams: { apiName: "Translator" }
    });
  }
  const avail = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, 
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  );
  if (avail === "unavailable") {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(
      `Translation pack ${sourceLang} -> ${targetLang} is unavailable on this device.`,
      {
        code: "chrome-ai.unavailable",
        taskType: "translator",
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  if ((avail === "downloadable" || avail === "downloading") && !options.autoDownload && !onProgress) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIModelNotReadyError)(
      `Translation pack ${sourceLang} -> ${targetLang} must be downloaded (${avail}).`,
      {
        taskType: "translator",
        availability: avail,
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  if (options.reuseSession && !onProgress) {
    const pool = _nullishCoalesce(options.sessionPool, () => ( _chunkARVJQZ7Acjs.defaultChromeAISessionPool));
    const translator = await pool.acquireTranslator(sourceLang, targetLang, {
      signal: options.signal,
      runtime
    });
    try {
      return await translator.translate(text, { signal: options.signal });
    } catch (err) {
      if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
      throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
    }
  }
  const instance = await runtime.Translator.create({
    sourceLanguage: sourceLang,
    targetLanguage: targetLang,
    signal: options.signal,
    monitor: makeProgressMonitor(onProgress)
  });
  try {
    return await instance.translate(text, { signal: options.signal });
  } catch (err) {
    if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
  } finally {
    try {
      _optionalChain([instance, 'access', _62 => _62.destroy, 'optionalCall', _63 => _63()]);
    } catch (e3) {
    }
  }
}
var DEFAULT_PLACEHOLDER_PATTERNS = [
  /\{\{[^}]+\}\}/g,
  /\{[A-Za-z0-9_.-]+\}/g,
  /\$\{[^}]+\}/g,
  /%(?:\d+\$)?[sdif]/g
];
function maskPlaceholders(text, patterns) {
  const tokens = [];
  let masked = text;
  for (const pattern of patterns) {
    const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
    masked = masked.replace(re, (match) => {
      const idx = tokens.length;
      tokens.push(match);
      return `__TM_PH_${idx}__`;
    });
  }
  return { masked, tokens };
}
function restorePlaceholders(text, tokens) {
  return text.replace(/__TM_PH_(\d+)__/g, (full, idxStr) => {
    const idx = Number.parseInt(idxStr, 10);
    return idx >= 0 && idx < tokens.length ? tokens[idx] : full;
  });
}
function countTranslatableStrings(value) {
  if (typeof value === "string") return value.trim().length > 0 ? 1 : 0;
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countTranslatableStrings(item), 0);
  if (value && typeof value === "object") {
    return Object.values(value).reduce((sum, item) => sum + countTranslatableStrings(item), 0);
  }
  return 0;
}
function structuredCloneSafe(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}
async function translateJSON(jsonObj, sourceLang, targetLang, onProgress, options = {}) {
  if (_optionalChain([options, 'access', _64 => _64.signal, 'optionalAccess', _65 => _65.aborted])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "Object translation was aborted.", {
      fallbackSuggested: false
    });
  }
  if (!_optionalChain([sourceLang, 'optionalAccess', _66 => _66.trim, 'call', _67 => _67()]) || !_optionalChain([targetLang, 'optionalAccess', _68 => _68.trim, 'call', _69 => _69()])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "sourceLang and targetLang are required.", {
      fallbackSuggested: false,
      messageParams: { detail: "sourceLang and targetLang are required" }
    });
  }
  const total = countTranslatableStrings(jsonObj);
  if (total === 0) {
    _optionalChain([onProgress, 'optionalCall', _70 => _70({ completed: 0, total: 0, percent: 100, path: "" })]);
    return structuredCloneSafe(jsonObj);
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  if (!_optionalChain([runtime, 'access', _71 => _71.Translator, 'optionalAccess', _72 => _72.availability]) || !_optionalChain([runtime, 'access', _73 => _73.Translator, 'optionalAccess', _74 => _74.create])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)("Browser does not support the Translator API.", {
      taskType: "translator",
      messageParams: { apiName: "Translator" }
    });
  }
  const avail = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, 
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  );
  if (avail === "unavailable") {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(
      `Translation pack ${sourceLang} -> ${targetLang} is unavailable on this device.`,
      {
        code: "chrome-ai.unavailable",
        taskType: "translator",
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  if ((avail === "downloadable" || avail === "downloading") && !options.autoDownload) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIModelNotReadyError)(
      `Translation pack ${sourceLang} -> ${targetLang} must be downloaded (${avail}).`,
      {
        taskType: "translator",
        availability: avail,
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  const pool = _nullishCoalesce(options.sessionPool, () => ( _chunkARVJQZ7Acjs.defaultChromeAISessionPool));
  const translator = await pool.acquireTranslator(sourceLang, targetLang, {
    signal: options.signal,
    runtime
  });
  const patterns = _nullishCoalesce(options.placeholderPatterns, () => ( DEFAULT_PLACEHOLDER_PATTERNS));
  let completed = 0;
  async function walk(node, path) {
    if (_optionalChain([options, 'access', _75 => _75.signal, 'optionalAccess', _76 => _76.aborted])) {
      throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "Object translation was aborted.", {
        fallbackSuggested: false
      });
    }
    if (typeof node === "string") {
      if (!node.trim()) return node;
      const { masked, tokens } = maskPlaceholders(node, patterns);
      let translated;
      try {
        translated = await translator.translate(masked, { signal: options.signal });
      } catch (err) {
        if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
        throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
      }
      const restored = restorePlaceholders(translated, tokens);
      completed++;
      _optionalChain([onProgress, 'optionalCall', _77 => _77({
        completed,
        total,
        percent: Math.round(completed / total * 100),
        path
      })]);
      return restored;
    }
    if (Array.isArray(node)) {
      const out = [];
      for (let i = 0; i < node.length; i++) {
        out.push(await walk(node[i], `${path}[${i}]`));
      }
      return out;
    }
    if (node && typeof node === "object") {
      const out = {};
      for (const [k, v] of Object.entries(node)) {
        out[k] = await walk(v, path ? `${path}.${k}` : k);
      }
      return out;
    }
    return node;
  }
  return await walk(jsonObj, "");
}
var translateObject = translateJSON;
async function runSmallExpertTask(taskType, api, apiLabel, createOptions, taskOptions, execute) {
  if (_optionalChain([taskOptions, 'access', _78 => _78.signal, 'optionalAccess', _79 => _79.aborted])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", `${apiLabel} request was aborted.`, {
      fallbackSuggested: false
    });
  }
  if (!_optionalChain([api, 'optionalAccess', _80 => _80.availability]) || !_optionalChain([api, 'optionalAccess', _81 => _81.create])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const avail = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, await api.availability(createOptions));
  if (avail === "unavailable") {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(`${apiLabel} is unavailable on this device.`, {
      code: "chrome-ai.unavailable",
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  if ((avail === "downloadable" || avail === "downloading") && !taskOptions.autoDownload && !taskOptions.onDownloadProgress) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIModelNotReadyError)(
      `${apiLabel} model must be downloaded before use (${avail}).`,
      { taskType, availability: avail, messageParams: { apiName: apiLabel } }
    );
  }
  let instance = null;
  try {
    instance = await api.create({
      ...createOptions,
      signal: taskOptions.signal,
      monitor: makeProgressMonitor(taskOptions.onDownloadProgress)
    });
    return await execute(instance);
  } catch (err) {
    if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    if (err instanceof _chunkARVJQZ7Acjs.ChromeAIError) throw err;
    throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err);
  } finally {
    try {
      _optionalChain([instance, 'optionalAccess', _82 => _82.destroy, 'optionalCall', _83 => _83()]);
    } catch (e4) {
    }
  }
}
async function* streamSmallExpertTask(taskType, api, apiLabel, createOptions, taskOptions, getStream, onChunk) {
  if (_optionalChain([taskOptions, 'access', _84 => _84.signal, 'optionalAccess', _85 => _85.aborted])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", `${apiLabel} streaming request was aborted.`, {
      fallbackSuggested: false
    });
  }
  if (!_optionalChain([api, 'optionalAccess', _86 => _86.availability]) || !_optionalChain([api, 'optionalAccess', _87 => _87.create])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const avail = _chunkARVJQZ7Acjs.normalizeChromeAvailability.call(void 0, await api.availability(createOptions));
  if (avail === "unavailable") {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIUnsupportedError)(`${apiLabel} is unavailable on this device.`, {
      code: "chrome-ai.unavailable",
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  if ((avail === "downloadable" || avail === "downloading") && !taskOptions.autoDownload && !taskOptions.onDownloadProgress) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIModelNotReadyError)(
      `${apiLabel} model must be downloaded before use (${avail}).`,
      { taskType, availability: avail, messageParams: { apiName: apiLabel } }
    );
  }
  let instance = null;
  try {
    instance = await api.create({
      ...createOptions,
      signal: taskOptions.signal,
      monitor: makeProgressMonitor(taskOptions.onDownloadProgress)
    });
    const streamOrPromise = getStream(instance);
    if (streamOrPromise && (typeof streamOrPromise.getReader === "function" || typeof streamOrPromise[Symbol.asyncIterator] === "function")) {
      for await (const delta of iterateTextStream(
        streamOrPromise,
        taskOptions.signal
      )) {
        _optionalChain([onChunk, 'optionalCall', _88 => _88(delta)]);
        yield delta;
      }
    } else {
      const full = await streamOrPromise;
      if (full) {
        _optionalChain([onChunk, 'optionalCall', _89 => _89(full)]);
        yield full;
      }
    }
  } catch (err) {
    if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    if (err instanceof _chunkARVJQZ7Acjs.ChromeAIError) throw err;
    throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err);
  } finally {
    try {
      _optionalChain([instance, 'optionalAccess', _90 => _90.destroy, 'optionalCall', _91 => _91()]);
    } catch (e5) {
    }
  }
}
async function summarizeText(text, options = {}, onProgress) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Text to summarize cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to summarize cannot be empty" }
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "summarizer",
    runtime.Summarizer,
    "Summarizer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => instance.summarize(text, { context, signal })
  );
}
var summarize = summarizeText;
async function* summarizeStreaming(text, options = {}, onChunk, onProgress) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Text to summarize cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to summarize cannot be empty" }
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  yield* streamSmallExpertTask(
    "summarizer",
    runtime.Summarizer,
    "Summarizer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => typeof instance.summarizeStreaming === "function" ? instance.summarizeStreaming(text, { context, signal }) : instance.summarize(text, { context, signal }),
    onChunk
  );
}
async function writeDraft(prompt, options = {}, onProgress) {
  if (!String(_nullishCoalesce(prompt, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Writer prompt cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Writer prompt cannot be empty" }
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "writer",
    runtime.Writer,
    "Writer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => instance.write(prompt, { context, signal })
  );
}
var write = writeDraft;
async function* writeStreaming(prompt, options = {}, onChunk, onProgress) {
  if (!String(_nullishCoalesce(prompt, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Writer prompt cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Writer prompt cannot be empty" }
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  yield* streamSmallExpertTask(
    "writer",
    runtime.Writer,
    "Writer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => typeof instance.writeStreaming === "function" ? instance.writeStreaming(prompt, { context, signal }) : instance.write(prompt, { context, signal }),
    onChunk
  );
}
async function rewriteText(text, toneOrOptions = {}, onProgress) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Text to rewrite cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to rewrite cannot be empty" }
    });
  }
  const options = typeof toneOrOptions === "string" ? { tone: toneOrOptions } : toneOrOptions;
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "rewriter",
    runtime.Rewriter,
    "Rewriter",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => instance.rewrite(text, { context, signal })
  );
}
var rewrite = rewriteText;
async function* rewriteStreaming(text, toneOrOptions = {}, onChunk, onProgress) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Text to rewrite cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to rewrite cannot be empty" }
    });
  }
  const options = typeof toneOrOptions === "string" ? { tone: toneOrOptions } : toneOrOptions;
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  yield* streamSmallExpertTask(
    "rewriter",
    runtime.Rewriter,
    "Rewriter",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => typeof instance.rewriteStreaming === "function" ? instance.rewriteStreaming(text, { context, signal }) : instance.rewrite(text, { context, signal }),
    onChunk
  );
}
async function proofreadText(text, options = {}, onProgress) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Text to proofread cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to proofread cannot be empty" }
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options;
  return runSmallExpertTask(
    "proofreader",
    runtime.Proofreader,
    "Proofreader",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => instance.proofread(text, { signal })
  );
}
var proofread = proofreadText;
async function detectLanguage(text, options = {}, onProgress) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.invalid-input", "Text for language detection cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text for language detection cannot be empty" }
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options;
  return runSmallExpertTask(
    "language-detector",
    runtime.LanguageDetector,
    "LanguageDetector",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: _nullishCoalesce(onProgress, () => ( onDownloadProgress)) },
    (instance) => instance.detect(text, { signal })
  );
}

// src/router.ts
function shouldFallbackToLanguageModel(err, allowFallback) {
  if (!allowFallback || _chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) return false;
  return err instanceof _chunkARVJQZ7Acjs.ChromeAIUnsupportedError;
}
var TaskDispatcher = class {
  
  
  
  
  constructor(options = {}) {
    this.runtime = options.runtime;
    this.sessionPool = options.sessionPool;
    this.allowFallback = _nullishCoalesce(options.allowLanguageModelFallback, () => ( true));
    this.defaultOutputLanguage = _nullishCoalesce(options.defaultOutputLanguage, () => ( "en"));
  }
  baseOpts(opts) {
    return {
      ...opts,
      runtime: _nullishCoalesce(opts.runtime, () => ( this.runtime)),
      sessionPool: _nullishCoalesce(opts.sessionPool, () => ( this.sessionPool))
    };
  }
  /** Routes translation strictly to `Translator` (`TranslateKit`). */
  async translate(text, sourceLang, targetLang, options = {}) {
    const startedAt = Date.now();
    const result = await translateText(text, sourceLang, targetLang, this.baseOpts(options));
    return {
      result,
      apiUsed: "Translator",
      modelUsed: "TranslateKit",
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    };
  }
  /** Routes language detection to `LanguageDetector` (`TranslateKit`). */
  async detectLanguage(text, options = {}) {
    const startedAt = Date.now();
    const result = await detectLanguage(text, this.baseOpts(options));
    return {
      result,
      apiUsed: "LanguageDetector",
      modelUsed: "TranslateKit",
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    };
  }
  /**
   * Prefers `Summarizer` (`summarizer_small_expert_model`); automatically falls back
   * to `LanguageModel` (`nano_v3_cpu_model`) if unavailable.
   */
  async summarize(text, options = {}) {
    const startedAt = Date.now();
    const merged = this.baseOpts(options);
    try {
      const result = await summarizeText(text, merged);
      return {
        result,
        apiUsed: "Summarizer",
        modelUsed: "summarizer_small_expert_model",
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      };
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err;
      const outLang = _nullishCoalesce(merged.outputLanguage, () => ( this.defaultOutputLanguage));
      const res = await generateText(
        `Summarize the following text (type: ${_nullishCoalesce(merged.type, () => ( "tldr"))}, length: ${_nullishCoalesce(merged.length, () => ( "medium"))}, format: ${_nullishCoalesce(merged.format, () => ( "plain-text"))}):

${text}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: outLang,
          systemPrompt: "You are a concise summarization assistant."
        }
      );
      return {
        result: res.content,
        apiUsed: "LanguageModel",
        modelUsed: "nano_v3_cpu_model",
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      };
    }
  }
  /**
   * Prefers `Writer` (`laya_en_wint8 / laya_ml_wint8`); falls back to `LanguageModel`
   * if unavailable.
   */
  async write(prompt, options = {}) {
    const startedAt = Date.now();
    const merged = this.baseOpts(options);
    try {
      const result = await writeDraft(prompt, merged);
      return {
        result,
        apiUsed: "Writer",
        modelUsed: "laya_en_wint8 / laya_ml_wint8",
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      };
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err;
      const outLang = _nullishCoalesce(merged.outputLanguage, () => ( this.defaultOutputLanguage));
      const res = await generateText(
        `Draft content (tone: ${_nullishCoalesce(merged.tone, () => ( "neutral"))}, length: ${_nullishCoalesce(merged.length, () => ( "medium"))}, format: ${_nullishCoalesce(merged.format, () => ( "plain-text"))}):

${prompt}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: outLang,
          systemPrompt: merged.sharedContext || "You are a helpful writing assistant."
        }
      );
      return {
        result: res.content,
        apiUsed: "LanguageModel",
        modelUsed: "nano_v3_cpu_model",
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      };
    }
  }
  /**
   * Prefers `Rewriter` (`laya_en_wint8 / laya_ml_wint8`); falls back to `LanguageModel`
   * if unavailable.
   */
  async rewrite(text, toneOrOptions = {}) {
    const startedAt = Date.now();
    const opts = typeof toneOrOptions === "string" ? { tone: toneOrOptions } : toneOrOptions;
    const merged = this.baseOpts(opts);
    try {
      const result = await rewriteText(text, merged);
      return {
        result,
        apiUsed: "Rewriter",
        modelUsed: "laya_en_wint8 / laya_ml_wint8",
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      };
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err;
      const outLang = _nullishCoalesce(merged.outputLanguage, () => ( this.defaultOutputLanguage));
      const res = await generateText(
        `Rewrite the following text (tone: ${_nullishCoalesce(merged.tone, () => ( "as-is"))}, length: ${_nullishCoalesce(merged.length, () => ( "as-is"))}):

${text}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: outLang,
          systemPrompt: "Rewrite the provided text preserving its core meaning."
        }
      );
      return {
        result: res.content,
        apiUsed: "LanguageModel",
        modelUsed: "nano_v3_cpu_model",
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      };
    }
  }
  /**
   * Prefers `Proofreader` (`proofreader_small_expert_model`); falls back to
   * `LanguageModel` returning `{ correctedInput, corrections: [] }` if unavailable.
   */
  async proofread(text, options = {}) {
    const startedAt = Date.now();
    const merged = this.baseOpts(options);
    try {
      const result = await proofreadText(text, merged);
      return {
        result,
        apiUsed: "Proofreader",
        modelUsed: "proofreader_small_expert_model",
        fallbackUsed: false,
        latencyMs: Date.now() - startedAt
      };
    } catch (err) {
      if (!shouldFallbackToLanguageModel(err, this.allowFallback)) throw err;
      const res = await generateText(
        `Fix spelling, grammar, and punctuation errors in the following text without changing its tone or meaning. Return ONLY the corrected text:

${text}`,
        {
          runtime: merged.runtime,
          sessionPool: merged.sessionPool,
          signal: merged.signal,
          outputLanguage: "en",
          temperature: 0.1
        }
      );
      return {
        result: { correctedInput: res.content, corrections: [] },
        apiUsed: "LanguageModel",
        modelUsed: "nano_v3_cpu_model",
        fallbackUsed: true,
        latencyMs: Date.now() - startedAt
      };
    }
  }
  /** Routes free-form generation to `LanguageModel` (`nano_v3_cpu_model` + `vi <-> en` pipeline). */
  async generate(prompt, options = {}) {
    const startedAt = Date.now();
    const merged = this.baseOpts(options);
    const res = await generateText(prompt, {
      ...merged,
      outputLanguage: _nullishCoalesce(merged.outputLanguage, () => ( this.defaultOutputLanguage))
    });
    return {
      result: res.content,
      apiUsed: "LanguageModel",
      modelUsed: "nano_v3_cpu_model",
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    };
  }
  /** Routes structured JSON extraction to `LanguageModel` (`nano_v3_cpu_model`). */
  async extractJSON(text, schemaDescription, options = {}) {
    const startedAt = Date.now();
    const result = await extractJSON(text, schemaDescription, this.baseOpts(options));
    return {
      result,
      apiUsed: "LanguageModel",
      modelUsed: "nano_v3_cpu_model",
      fallbackUsed: false,
      latencyMs: Date.now() - startedAt
    };
  }
};
function createTaskDispatcher(options = {}) {
  return new TaskDispatcher(options);
}
var smartRouter = new TaskDispatcher();

// src/adapter.ts
var ChromeLocalAIAdapter = (_class = class {
  __init() {this.id = "chrome-local"}
  __init2() {this.providerKey = "chrome_local"}
  __init3() {this.name = "Chrome Built-in AI (Gemini Nano - Local)"}
  __init4() {this.requiresApiKey = false}
  
  
  
  
  constructor(options = {}) {;_class.prototype.__init.call(this);_class.prototype.__init2.call(this);_class.prototype.__init3.call(this);_class.prototype.__init4.call(this);
    this.localClient = new (0, _chunk2MI2JCNScjs.ChromeLocalAIClient)(options);
    this.fallback = options.fallback;
    this.fallbackModel = options.fallbackModel;
    this.onFallback = options.onFallback;
  }
  async isAvailable(requireVietnamesePipeline = false) {
    const status = await this.localClient.provider.checkStatus(requireVietnamesePipeline);
    return status.overallStatus === "READY";
  }
  async checkHealth(options) {
    return checkSystemHealth({
      runtime: _optionalChain([options, 'optionalAccess', _92 => _92.runtime]),
      ...options
    });
  }
  shouldUseFallback(err) {
    return err instanceof _chunkARVJQZ7Acjs.ChromeAIError && err.fallbackSuggested && Boolean(this.fallback);
  }
  async chat(messages, options = {}) {
    const request = {
      model: options.model || "gemini-nano",
      messages,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      timeoutMs: options.timeoutMs,
      signal: options.signal,
      outputLanguage: options.outputLanguage
    };
    try {
      return await this.localClient.chat(request);
    } catch (err) {
      if (this.shouldUseFallback(err)) {
        _optionalChain([this, 'access', _93 => _93.onFallback, 'optionalCall', _94 => _94(err.message, err)]);
        return await this.fallback.chat({
          ...request,
          model: this.fallbackModel || request.model
        });
      }
      throw err;
    }
  }
  async streamChat(messages, options = {}, onChunk) {
    const request = {
      model: options.model || "gemini-nano",
      messages,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      timeoutMs: options.timeoutMs,
      signal: options.signal,
      outputLanguage: options.outputLanguage
    };
    let full = "";
    let emittedAny = false;
    try {
      for await (const chunk of this.localClient.stream(request)) {
        if (chunk.delta) {
          emittedAny = true;
          full += chunk.delta;
        }
        _optionalChain([onChunk, 'optionalCall', _95 => _95(chunk)]);
      }
      return full;
    } catch (err) {
      if (!emittedAny && this.shouldUseFallback(err)) {
        _optionalChain([this, 'access', _96 => _96.onFallback, 'optionalCall', _97 => _97(err.message, err)]);
        for await (const chunk of this.fallback.stream({
          ...request,
          model: this.fallbackModel || request.model
        })) {
          if (chunk.delta) full += chunk.delta;
          _optionalChain([onChunk, 'optionalCall', _98 => _98(chunk)]);
        }
        return full;
      }
      throw err;
    }
  }
  dispose() {
    this.localClient.destroy();
  }
}, _class);
function createChromeLocalAIAdapter(options = {}) {
  return new ChromeLocalAIAdapter(options);
}


























































exports.CHROME_AI_DIRECT_LANGUAGES = _chunk2MI2JCNScjs.CHROME_AI_DIRECT_LANGUAGES; exports.CHROME_AI_ERROR_CODES = _chunkARVJQZ7Acjs.CHROME_AI_ERROR_CODES; exports.CHROME_SYSTEM_RESERVED_MODELS = CHROME_SYSTEM_RESERVED_MODELS; exports.CHROME_TASK_MODEL_CATALOG = CHROME_TASK_MODEL_CATALOG; exports.ChromeAIError = _chunkARVJQZ7Acjs.ChromeAIError; exports.ChromeAIModelNotReadyError = _chunkARVJQZ7Acjs.ChromeAIModelNotReadyError; exports.ChromeAISessionPool = _chunkARVJQZ7Acjs.ChromeAISessionPool; exports.ChromeAIUnsupportedError = _chunkARVJQZ7Acjs.ChromeAIUnsupportedError; exports.ChromeLocalAIAdapter = ChromeLocalAIAdapter; exports.ChromeLocalAIClient = _chunk2MI2JCNScjs.ChromeLocalAIClient; exports.ChromeLocalProvider = _chunk2MI2JCNScjs.ChromeLocalProvider; exports.DEFAULT_FALLBACK_HINT = _chunkARVJQZ7Acjs.DEFAULT_FALLBACK_HINT; exports.DEFAULT_LANGUAGE_MODEL_OPTIONS = _chunkARVJQZ7Acjs.DEFAULT_LANGUAGE_MODEL_OPTIONS; exports.TaskDispatcher = TaskDispatcher; exports.buildCreateOptions = _chunkARVJQZ7Acjs.buildCreateOptions; exports.buildSessionPoolKey = _chunkARVJQZ7Acjs.buildSessionPoolKey; exports.checkChromeLocalAIStatus = _chunkARVJQZ7Acjs.checkChromeLocalAIStatus; exports.checkSystemHealth = checkSystemHealth; exports.createAIClientWithChromeLocalFallback = _chunk2MI2JCNScjs.createAIClientWithChromeLocalFallback; exports.createChromeLocalAIAdapter = createChromeLocalAIAdapter; exports.createChromeLocalAIClient = _chunk2MI2JCNScjs.createChromeLocalAIClient; exports.createChromeLocalProvider = _chunk2MI2JCNScjs.createChromeLocalProvider; exports.createTaskDispatcher = createTaskDispatcher; exports.defaultChromeAISessionPool = _chunkARVJQZ7Acjs.defaultChromeAISessionPool; exports.detectLanguage = detectLanguage; exports.disposeAll = _chunkARVJQZ7Acjs.disposeAll; exports.downloadChromeLocalModels = _chunk6I4NWSVWcjs.downloadChromeLocalModels; exports.downloadModelById = downloadModelById; exports.ensureModelReady = ensureModelReady; exports.extractJSON = extractJSON; exports.fitPromptToSessionQuota = _chunkARVJQZ7Acjs.fitPromptToSessionQuota; exports.generateText = generateText; exports.getAllModelsStatus = getAllModelsStatus; exports.isAbortError = _chunkARVJQZ7Acjs.isAbortError; exports.isDirectLanguage = _chunk2MI2JCNScjs.isDirectLanguage; exports.isQuotaExceededError = _chunkARVJQZ7Acjs.isQuotaExceededError; exports.looksLikeVietnamese = _chunk2MI2JCNScjs.looksLikeVietnamese; exports.normalizeChromeAvailability = _chunkARVJQZ7Acjs.normalizeChromeAvailability; exports.proofread = proofread; exports.proofreadText = proofreadText; exports.resolveChromeAIRuntime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime; exports.rewrite = rewrite; exports.rewriteStreaming = rewriteStreaming; exports.rewriteText = rewriteText; exports.smartRouter = smartRouter; exports.streamText = streamText; exports.summarize = summarize; exports.summarizeStreaming = summarizeStreaming; exports.summarizeText = summarizeText; exports.toChromeAIError = _chunkARVJQZ7Acjs.toChromeAIError; exports.translateJSON = translateJSON; exports.translateObject = translateObject; exports.translateText = translateText; exports.truncateTextToFitChars = _chunkARVJQZ7Acjs.truncateTextToFitChars; exports.write = write; exports.writeDraft = writeDraft; exports.writeStreaming = writeStreaming;
//# sourceMappingURL=index.cjs.map