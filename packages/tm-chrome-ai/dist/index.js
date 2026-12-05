import {
  downloadChromeLocalModels
} from "./chunk-SQSHUGZ6.js";
import {
  CHROME_AI_DIRECT_LANGUAGES,
  ChromeLocalAIClient,
  ChromeLocalProvider,
  createAIClientWithChromeLocalFallback,
  createChromeLocalAIClient,
  createChromeLocalProvider,
  isDirectLanguage,
  looksLikeVietnamese
} from "./chunk-CPF2NV44.js";
import {
  CHROME_AI_ERROR_CODES,
  ChromeAIError,
  ChromeAIModelNotReadyError,
  ChromeAISessionPool,
  ChromeAIUnsupportedError,
  DEFAULT_FALLBACK_HINT,
  DEFAULT_LANGUAGE_MODEL_OPTIONS,
  buildCreateOptions,
  buildSessionPoolKey,
  checkChromeLocalAIStatus,
  defaultChromeAISessionPool,
  disposeAll,
  fitPromptToSessionQuota,
  isAbortError,
  isQuotaExceededError,
  normalizeChromeAvailability,
  resolveChromeAIRuntime,
  toChromeAIError,
  truncateTextToFitChars
} from "./chunk-ALQWMRCG.js";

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
  const runtime = resolveChromeAIRuntime(options.runtime);
  const lmOpts = options.languageModelOptions ?? DEFAULT_LANGUAGE_MODEL_OPTIONS;
  const hasLM = Boolean(runtime.LanguageModel?.availability && runtime.LanguageModel?.create);
  const hasTranslator = Boolean(runtime.Translator?.availability && runtime.Translator?.create);
  const hasDetector = Boolean(runtime.LanguageDetector?.availability && runtime.LanguageDetector?.create);
  const hasSummarizer = Boolean(runtime.Summarizer?.availability && runtime.Summarizer?.create);
  const hasWriter = Boolean(runtime.Writer?.availability && runtime.Writer?.create);
  const hasRewriter = Boolean(runtime.Rewriter?.availability && runtime.Rewriter?.create);
  const hasProofreader = Boolean(runtime.Proofreader?.availability && runtime.Proofreader?.create);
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
    hasTranslator ? runtime.Translator.availability(options.translatorPair ?? { sourceLanguage: "vi", targetLanguage: "en" }).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasTranslator ? runtime.Translator.availability({ sourceLanguage: "en", targetLanguage: "vi" }).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasDetector ? runtime.LanguageDetector.availability(options.languageDetectorOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasSummarizer ? runtime.Summarizer.availability(options.summarizerOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasWriter ? runtime.Writer.availability(options.writerOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasRewriter ? runtime.Rewriter.availability(options.rewriterOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasProofreader ? runtime.Proofreader.availability(options.proofreaderOptions).catch(() => "unavailable") : Promise.resolve("unavailable"),
    hasLM && typeof runtime.LanguageModel.params === "function" ? runtime.LanguageModel.params().catch(() => null) : Promise.resolve(null)
  ]);
  const lmAvail = normalizeChromeAvailability(lmRaw);
  const viToEn = normalizeChromeAvailability(viToEnRaw);
  const enToVi = normalizeChromeAvailability(enToViRaw);
  const translatorAvail = hasTranslator ? combineAvailabilities([viToEn, enToVi]) : "unavailable";
  const tasks = {
    "language-model": buildTaskStatus("language-model", hasLM, lmAvail),
    translator: buildTaskStatus("translator", hasTranslator, translatorAvail),
    "language-detector": buildTaskStatus("language-detector", hasDetector, normalizeChromeAvailability(detectorRaw)),
    summarizer: buildTaskStatus("summarizer", hasSummarizer, normalizeChromeAvailability(summarizerRaw)),
    writer: buildTaskStatus("writer", hasWriter, normalizeChromeAvailability(writerRaw)),
    rewriter: buildTaskStatus("rewriter", hasRewriter, normalizeChromeAvailability(rewriterRaw)),
    proofreader: buildTaskStatus("proofreader", hasProofreader, normalizeChromeAvailability(proofreaderRaw))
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
    ...overallStatus === "UNSUPPORTED" ? { fallbackHint: DEFAULT_FALLBACK_HINT } : {}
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
      const raw = typeof event?.loaded === "number" && Number.isFinite(event.loaded) ? event.loaded : 0;
      const loaded = Math.max(0, Math.min(1, raw));
      const percent = Math.round(loaded * 100);
      onProgress?.(percent, { loaded, total: event?.total });
    });
  };
}
async function ensureSimpleTaskReady(taskType, api, apiLabel, opts, signal, monitor, onProgress) {
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const avail = normalizeChromeAvailability(await api.availability(opts));
  if (avail === "available") {
    onProgress?.(100, { loaded: 1 });
    return "available";
  }
  if (avail === "unavailable") {
    throw new ChromeAIUnsupportedError(`${apiLabel} is unavailable on this device.`, {
      code: CHROME_AI_ERROR_CODES.UNAVAILABLE,
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const instance = await api.create({ ...opts, signal, monitor });
  try {
    onProgress?.(100, { loaded: 1 });
  } finally {
    instance.destroy?.();
  }
  return "available";
}
async function ensureModelReady(taskType, options = {}, onProgress) {
  if (options.signal?.aborted) {
    throw new ChromeAIError(CHROME_AI_ERROR_CODES.ABORTED, "Model download was aborted.", {
      fallbackSuggested: false
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const monitor = makePercentMonitor(onProgress);
  const { runtime: _r, signal: _s, ...apiOptions } = options;
  try {
    if (taskType === "language-model") {
      const opts = {
        ...DEFAULT_LANGUAGE_MODEL_OPTIONS,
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
        sourceLanguage: trOpts.sourceLanguage ?? "vi",
        targetLanguage: trOpts.targetLanguage ?? "en"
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
    if (isAbortError(err)) throw toChromeAIError(err, CHROME_AI_ERROR_CODES.ABORTED);
    if (err instanceof ChromeAIError) throw err;
    throw toChromeAIError(err);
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
    m?.addEventListener?.("downloadprogress", (event) => {
      const raw = typeof event?.loaded === "number" && Number.isFinite(event.loaded) ? event.loaded : 0;
      const loaded = Math.max(0, Math.min(1, raw));
      onProgress?.(Math.round(loaded * 100), { loaded, total: event?.total });
    });
  };
}
async function* iterateTextStream(stream, signal) {
  const maybeReadable = stream;
  if (typeof maybeReadable.getReader === "function") {
    const reader = maybeReadable.getReader();
    try {
      while (true) {
        if (signal?.aborted) {
          await reader.cancel().catch(() => {
          });
          throw new ChromeAIError("chrome-ai.aborted", "Streaming generation was aborted.");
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
      throw new ChromeAIError("chrome-ai.aborted", "Streaming generation was aborted.");
    }
    if (typeof chunk === "string" && chunk.length > 0) {
      yield chunk;
    }
  }
}
async function generateText(prompt, options = {}) {
  const provider = new ChromeLocalProvider({
    runtime: options.runtime,
    sessionPool: options.sessionPool ?? defaultChromeAISessionPool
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
  const pool = options.sessionPool ?? defaultChromeAISessionPool;
  const provider = new ChromeLocalProvider({
    runtime: options.runtime,
    sessionPool: pool
  });
  const isSentenceViMode = options.viStreamMode === "sentence" && (options.outputLanguage === "vi" || !options.outputLanguage && looksLikeVietnamese(prompt));
  if (!isSentenceViMode) {
    let full = "";
    for await (const chunk of provider.promptStreaming(prompt, options)) {
      if (chunk.delta) full += chunk.delta;
      onChunk?.(chunk.delta, chunk);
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
          onChunk?.(delta, {
            delta,
            done: false,
            phase: "translating-output",
            usedTranslationPipeline: true
          });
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
    onChunk?.(delta, {
      delta,
      done: false,
      phase: "translating-output",
      usedTranslationPipeline: true
    });
  }
  onChunk?.("", {
    delta: "",
    done: true,
    phase: "translating-output",
    usedTranslationPipeline: true
  });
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
  } catch {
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
        } catch {
        }
      }
    }
    throw new ChromeAIError(
      "chrome-ai.json-parse-failed",
      `Failed to parse valid JSON from model output: ${cleaned.slice(0, 160)}`,
      { fallbackSuggested: false }
    );
  }
}
async function extractJSON(text, schemaDescription, options = {}) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Input text for extractJSON cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Input text cannot be empty" }
    });
  }
  const provider = new ChromeLocalProvider({
    runtime: options.runtime,
    sessionPool: options.sessionPool ?? defaultChromeAISessionPool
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
      temperature: options.temperature ?? 0.1,
      topK: options.topK,
      signal: options.signal,
      ...options.responseSchema ? { responseConstraint: options.responseSchema } : {}
    });
    rawOutput = res.content;
  } catch (err) {
    if (options.responseSchema && !isAbortError(err) && !(err instanceof ChromeAIUnsupportedError) && !(err instanceof ChromeAIModelNotReadyError)) {
      const res = await provider.prompt(userPrompt, {
        systemPrompt,
        outputLanguage: "en",
        temperature: options.temperature ?? 0.1,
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
  const onProgress = typeof onProgressOrOptions === "function" ? onProgressOrOptions : onProgressOrOptions?.onDownloadProgress;
  const options = typeof onProgressOrOptions === "function" ? maybeOptions : onProgressOrOptions ?? maybeOptions;
  if (options.signal?.aborted) {
    throw new ChromeAIError("chrome-ai.aborted", "Translation request was aborted.", {
      fallbackSuggested: false
    });
  }
  if (!sourceLang?.trim() || !targetLang?.trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "sourceLang and targetLang are required.", {
      fallbackSuggested: false,
      messageParams: { detail: "sourceLang and targetLang are required" }
    });
  }
  if (!String(text ?? "").trim()) return text;
  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) return text;
  const runtime = resolveChromeAIRuntime(options.runtime);
  if (!runtime.Translator?.availability || !runtime.Translator?.create) {
    throw new ChromeAIUnsupportedError("Browser does not support the Translator API.", {
      taskType: "translator",
      messageParams: { apiName: "Translator" }
    });
  }
  const avail = normalizeChromeAvailability(
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  );
  if (avail === "unavailable") {
    throw new ChromeAIUnsupportedError(
      `Translation pack ${sourceLang} -> ${targetLang} is unavailable on this device.`,
      {
        code: "chrome-ai.unavailable",
        taskType: "translator",
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  if ((avail === "downloadable" || avail === "downloading") && !options.autoDownload && !onProgress) {
    throw new ChromeAIModelNotReadyError(
      `Translation pack ${sourceLang} -> ${targetLang} must be downloaded (${avail}).`,
      {
        taskType: "translator",
        availability: avail,
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  if (options.reuseSession && !onProgress) {
    const pool = options.sessionPool ?? defaultChromeAISessionPool;
    const translator = await pool.acquireTranslator(sourceLang, targetLang, {
      signal: options.signal,
      runtime
    });
    try {
      return await translator.translate(text, { signal: options.signal });
    } catch (err) {
      if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
      throw toChromeAIError(err, "chrome-ai.translation-failed");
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
    if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
    throw toChromeAIError(err, "chrome-ai.translation-failed");
  } finally {
    try {
      instance.destroy?.();
    } catch {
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
  if (options.signal?.aborted) {
    throw new ChromeAIError("chrome-ai.aborted", "Object translation was aborted.", {
      fallbackSuggested: false
    });
  }
  if (!sourceLang?.trim() || !targetLang?.trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "sourceLang and targetLang are required.", {
      fallbackSuggested: false,
      messageParams: { detail: "sourceLang and targetLang are required" }
    });
  }
  const total = countTranslatableStrings(jsonObj);
  if (total === 0) {
    onProgress?.({ completed: 0, total: 0, percent: 100, path: "" });
    return structuredCloneSafe(jsonObj);
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  if (!runtime.Translator?.availability || !runtime.Translator?.create) {
    throw new ChromeAIUnsupportedError("Browser does not support the Translator API.", {
      taskType: "translator",
      messageParams: { apiName: "Translator" }
    });
  }
  const avail = normalizeChromeAvailability(
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  );
  if (avail === "unavailable") {
    throw new ChromeAIUnsupportedError(
      `Translation pack ${sourceLang} -> ${targetLang} is unavailable on this device.`,
      {
        code: "chrome-ai.unavailable",
        taskType: "translator",
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  if ((avail === "downloadable" || avail === "downloading") && !options.autoDownload) {
    throw new ChromeAIModelNotReadyError(
      `Translation pack ${sourceLang} -> ${targetLang} must be downloaded (${avail}).`,
      {
        taskType: "translator",
        availability: avail,
        messageParams: { apiName: `Translator (${sourceLang} -> ${targetLang})` }
      }
    );
  }
  const pool = options.sessionPool ?? defaultChromeAISessionPool;
  const translator = await pool.acquireTranslator(sourceLang, targetLang, {
    signal: options.signal,
    runtime
  });
  const patterns = options.placeholderPatterns ?? DEFAULT_PLACEHOLDER_PATTERNS;
  let completed = 0;
  async function walk(node, path) {
    if (options.signal?.aborted) {
      throw new ChromeAIError("chrome-ai.aborted", "Object translation was aborted.", {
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
        if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
        throw toChromeAIError(err, "chrome-ai.translation-failed");
      }
      const restored = restorePlaceholders(translated, tokens);
      completed++;
      onProgress?.({
        completed,
        total,
        percent: Math.round(completed / total * 100),
        path
      });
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
  if (taskOptions.signal?.aborted) {
    throw new ChromeAIError("chrome-ai.aborted", `${apiLabel} request was aborted.`, {
      fallbackSuggested: false
    });
  }
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const avail = normalizeChromeAvailability(await api.availability(createOptions));
  if (avail === "unavailable") {
    throw new ChromeAIUnsupportedError(`${apiLabel} is unavailable on this device.`, {
      code: "chrome-ai.unavailable",
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  if ((avail === "downloadable" || avail === "downloading") && !taskOptions.autoDownload && !taskOptions.onDownloadProgress) {
    throw new ChromeAIModelNotReadyError(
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
    if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
    if (err instanceof ChromeAIError) throw err;
    throw toChromeAIError(err);
  } finally {
    try {
      instance?.destroy?.();
    } catch {
    }
  }
}
async function* streamSmallExpertTask(taskType, api, apiLabel, createOptions, taskOptions, getStream, onChunk) {
  if (taskOptions.signal?.aborted) {
    throw new ChromeAIError("chrome-ai.aborted", `${apiLabel} streaming request was aborted.`, {
      fallbackSuggested: false
    });
  }
  if (!api?.availability || !api?.create) {
    throw new ChromeAIUnsupportedError(`Browser does not support the ${apiLabel} API.`, {
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  const avail = normalizeChromeAvailability(await api.availability(createOptions));
  if (avail === "unavailable") {
    throw new ChromeAIUnsupportedError(`${apiLabel} is unavailable on this device.`, {
      code: "chrome-ai.unavailable",
      taskType,
      messageParams: { apiName: apiLabel }
    });
  }
  if ((avail === "downloadable" || avail === "downloading") && !taskOptions.autoDownload && !taskOptions.onDownloadProgress) {
    throw new ChromeAIModelNotReadyError(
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
        onChunk?.(delta);
        yield delta;
      }
    } else {
      const full = await streamOrPromise;
      if (full) {
        onChunk?.(full);
        yield full;
      }
    }
  } catch (err) {
    if (isAbortError(err)) throw toChromeAIError(err, "chrome-ai.aborted");
    if (err instanceof ChromeAIError) throw err;
    throw toChromeAIError(err);
  } finally {
    try {
      instance?.destroy?.();
    } catch {
    }
  }
}
async function summarizeText(text, options = {}, onProgress) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Text to summarize cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to summarize cannot be empty" }
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "summarizer",
    runtime.Summarizer,
    "Summarizer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => instance.summarize(text, { context, signal })
  );
}
var summarize = summarizeText;
async function* summarizeStreaming(text, options = {}, onChunk, onProgress) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Text to summarize cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to summarize cannot be empty" }
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  yield* streamSmallExpertTask(
    "summarizer",
    runtime.Summarizer,
    "Summarizer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => typeof instance.summarizeStreaming === "function" ? instance.summarizeStreaming(text, { context, signal }) : instance.summarize(text, { context, signal }),
    onChunk
  );
}
async function writeDraft(prompt, options = {}, onProgress) {
  if (!String(prompt ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Writer prompt cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Writer prompt cannot be empty" }
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "writer",
    runtime.Writer,
    "Writer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => instance.write(prompt, { context, signal })
  );
}
var write = writeDraft;
async function* writeStreaming(prompt, options = {}, onChunk, onProgress) {
  if (!String(prompt ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Writer prompt cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Writer prompt cannot be empty" }
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  yield* streamSmallExpertTask(
    "writer",
    runtime.Writer,
    "Writer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => typeof instance.writeStreaming === "function" ? instance.writeStreaming(prompt, { context, signal }) : instance.write(prompt, { context, signal }),
    onChunk
  );
}
async function rewriteText(text, toneOrOptions = {}, onProgress) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Text to rewrite cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to rewrite cannot be empty" }
    });
  }
  const options = typeof toneOrOptions === "string" ? { tone: toneOrOptions } : toneOrOptions;
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "rewriter",
    runtime.Rewriter,
    "Rewriter",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => instance.rewrite(text, { context, signal })
  );
}
var rewrite = rewriteText;
async function* rewriteStreaming(text, toneOrOptions = {}, onChunk, onProgress) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Text to rewrite cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to rewrite cannot be empty" }
    });
  }
  const options = typeof toneOrOptions === "string" ? { tone: toneOrOptions } : toneOrOptions;
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  yield* streamSmallExpertTask(
    "rewriter",
    runtime.Rewriter,
    "Rewriter",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => typeof instance.rewriteStreaming === "function" ? instance.rewriteStreaming(text, { context, signal }) : instance.rewrite(text, { context, signal }),
    onChunk
  );
}
async function proofreadText(text, options = {}, onProgress) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Text to proofread cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text to proofread cannot be empty" }
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options;
  return runSmallExpertTask(
    "proofreader",
    runtime.Proofreader,
    "Proofreader",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => instance.proofread(text, { signal })
  );
}
var proofread = proofreadText;
async function detectLanguage(text, options = {}, onProgress) {
  if (!String(text ?? "").trim()) {
    throw new ChromeAIError("chrome-ai.invalid-input", "Text for language detection cannot be empty.", {
      fallbackSuggested: false,
      messageParams: { detail: "Text for language detection cannot be empty" }
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options;
  return runSmallExpertTask(
    "language-detector",
    runtime.LanguageDetector,
    "LanguageDetector",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress: onProgress ?? onDownloadProgress },
    (instance) => instance.detect(text, { signal })
  );
}

// src/router.ts
function shouldFallbackToLanguageModel(err, allowFallback) {
  if (!allowFallback || isAbortError(err)) return false;
  return err instanceof ChromeAIUnsupportedError;
}
var TaskDispatcher = class {
  runtime;
  sessionPool;
  allowFallback;
  defaultOutputLanguage;
  constructor(options = {}) {
    this.runtime = options.runtime;
    this.sessionPool = options.sessionPool;
    this.allowFallback = options.allowLanguageModelFallback ?? true;
    this.defaultOutputLanguage = options.defaultOutputLanguage ?? "en";
  }
  baseOpts(opts) {
    return {
      ...opts,
      runtime: opts.runtime ?? this.runtime,
      sessionPool: opts.sessionPool ?? this.sessionPool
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
      const outLang = merged.outputLanguage ?? this.defaultOutputLanguage;
      const res = await generateText(
        `Summarize the following text (type: ${merged.type ?? "tldr"}, length: ${merged.length ?? "medium"}, format: ${merged.format ?? "plain-text"}):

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
      const outLang = merged.outputLanguage ?? this.defaultOutputLanguage;
      const res = await generateText(
        `Draft content (tone: ${merged.tone ?? "neutral"}, length: ${merged.length ?? "medium"}, format: ${merged.format ?? "plain-text"}):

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
      const outLang = merged.outputLanguage ?? this.defaultOutputLanguage;
      const res = await generateText(
        `Rewrite the following text (tone: ${merged.tone ?? "as-is"}, length: ${merged.length ?? "as-is"}):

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
      outputLanguage: merged.outputLanguage ?? this.defaultOutputLanguage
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
var ChromeLocalAIAdapter = class {
  id = "chrome-local";
  providerKey = "chrome_local";
  name = "Chrome Built-in AI (Gemini Nano - Local)";
  requiresApiKey = false;
  localClient;
  fallback;
  fallbackModel;
  onFallback;
  constructor(options = {}) {
    this.localClient = new ChromeLocalAIClient(options);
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
      runtime: options?.runtime,
      ...options
    });
  }
  shouldUseFallback(err) {
    return err instanceof ChromeAIError && err.fallbackSuggested && Boolean(this.fallback);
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
        this.onFallback?.(err.message, err);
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
        onChunk?.(chunk);
      }
      return full;
    } catch (err) {
      if (!emittedAny && this.shouldUseFallback(err)) {
        this.onFallback?.(err.message, err);
        for await (const chunk of this.fallback.stream({
          ...request,
          model: this.fallbackModel || request.model
        })) {
          if (chunk.delta) full += chunk.delta;
          onChunk?.(chunk);
        }
        return full;
      }
      throw err;
    }
  }
  dispose() {
    this.localClient.destroy();
  }
};
function createChromeLocalAIAdapter(options = {}) {
  return new ChromeLocalAIAdapter(options);
}
export {
  CHROME_AI_DIRECT_LANGUAGES,
  CHROME_AI_ERROR_CODES,
  CHROME_SYSTEM_RESERVED_MODELS,
  CHROME_TASK_MODEL_CATALOG,
  ChromeAIError,
  ChromeAIModelNotReadyError,
  ChromeAISessionPool,
  ChromeAIUnsupportedError,
  ChromeLocalAIAdapter,
  ChromeLocalAIClient,
  ChromeLocalProvider,
  DEFAULT_FALLBACK_HINT,
  DEFAULT_LANGUAGE_MODEL_OPTIONS,
  TaskDispatcher,
  buildCreateOptions,
  buildSessionPoolKey,
  checkChromeLocalAIStatus,
  checkSystemHealth,
  createAIClientWithChromeLocalFallback,
  createChromeLocalAIAdapter,
  createChromeLocalAIClient,
  createChromeLocalProvider,
  createTaskDispatcher,
  defaultChromeAISessionPool,
  detectLanguage,
  disposeAll,
  downloadChromeLocalModels,
  downloadModelById,
  ensureModelReady,
  extractJSON,
  fitPromptToSessionQuota,
  generateText,
  getAllModelsStatus,
  isAbortError,
  isDirectLanguage,
  isQuotaExceededError,
  looksLikeVietnamese,
  normalizeChromeAvailability,
  proofread,
  proofreadText,
  resolveChromeAIRuntime,
  rewrite,
  rewriteStreaming,
  rewriteText,
  smartRouter,
  streamText,
  summarize,
  summarizeStreaming,
  summarizeText,
  toChromeAIError,
  translateJSON,
  translateObject,
  translateText,
  truncateTextToFitChars,
  write,
  writeDraft,
  writeStreaming
};
//# sourceMappingURL=index.js.map