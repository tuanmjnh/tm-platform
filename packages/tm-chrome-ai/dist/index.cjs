"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; } var _class;

var _chunkWWV7ZUJOcjs = require('./chunk-WWV7ZUJO.cjs');









var _chunkA4U775MEcjs = require('./chunk-A4U775ME.cjs');



















var _chunk4QB3X3AEcjs = require('./chunk-4QB3X3AE.cjs');

// src/diagnostics.ts
var CHROME_TASK_MODEL_CATALOG = {
  "language-model": {
    taskType: "language-model",
    apiName: "LanguageModel",
    modelCategory: "foundation",
    modelHint: "Gemini Nano foundation model (~4GB, e.g. nano_v3 / gemma4)"
  },
  translator: {
    taskType: "translator",
    apiName: "Translator",
    modelCategory: "small-expert",
    modelHint: "On-device translation language packs (e.g. vi <-> en)"
  },
  "language-detector": {
    taskType: "language-detector",
    apiName: "LanguageDetector",
    modelCategory: "small-expert",
    modelHint: "Lightweight language identification model"
  },
  summarizer: {
    taskType: "summarizer",
    apiName: "Summarizer",
    modelCategory: "small-expert",
    modelHint: "summarizer_small_expert_model"
  },
  writer: {
    taskType: "writer",
    apiName: "Writer",
    modelCategory: "small-expert",
    modelHint: "Chrome Writer task-specialized model / Nano adapter"
  },
  rewriter: {
    taskType: "rewriter",
    apiName: "Rewriter",
    modelCategory: "small-expert",
    modelHint: "Chrome Rewriter task-specialized model / Nano adapter"
  },
  proofreader: {
    taskType: "proofreader",
    apiName: "Proofreader",
    modelCategory: "small-expert",
    modelHint: "proofreader_small_expert_model"
  }
};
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
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const lmOpts = _nullishCoalesce(options.languageModelOptions, () => ( _chunk4QB3X3AEcjs.DEFAULT_LANGUAGE_MODEL_OPTIONS));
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
  const lmAvail = _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, lmRaw);
  const viToEn = _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, viToEnRaw);
  const enToVi = _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, enToViRaw);
  const translatorAvail = hasTranslator ? combineAvailabilities([viToEn, enToVi]) : "unavailable";
  const tasks = {
    "language-model": buildTaskStatus("language-model", hasLM, lmAvail),
    translator: buildTaskStatus("translator", hasTranslator, translatorAvail),
    "language-detector": buildTaskStatus("language-detector", hasDetector, _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, detectorRaw)),
    summarizer: buildTaskStatus("summarizer", hasSummarizer, _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, summarizerRaw)),
    writer: buildTaskStatus("writer", hasWriter, _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, writerRaw)),
    rewriter: buildTaskStatus("rewriter", hasRewriter, _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, rewriterRaw)),
    proofreader: buildTaskStatus("proofreader", hasProofreader, _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, proofreaderRaw))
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
      reason = hasLM ? "Thi\u1EBFt b\u1ECB ch\u01B0a \u0111\xE1p \u1EE9ng ph\u1EA7n c\u1EE9ng/dung l\u01B0\u1EE3ng tr\u1ED1ng (~22GB) cho Chrome Built-in AI." : "Tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 Chrome Built-in AI APIs.";
    }
  } else if (lmAvail === "downloading" || hasTranslator && translatorAvail === "downloading") {
    overallStatus = "DOWNLOADING";
    reason = "M\xF4 h\xECnh AI ho\u1EB7c g\xF3i ng\xF4n ng\u1EEF \u0111ang \u0111\u01B0\u1EE3c t\u1EA3i xu\u1ED1ng ng\u1EA7m.";
  } else if (lmAvail === "downloadable" || hasTranslator && translatorAvail === "downloadable") {
    overallStatus = "NEEDS_DOWNLOAD";
    reason = "C\u1EA7n t\u1EA3i m\xF4 h\xECnh Gemini Nano ho\u1EB7c g\xF3i d\u1ECBch Vi\u1EC7t-Anh tr\u01B0\u1EDBc khi ch\u1EA1y.";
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
    ...overallStatus === "UNSUPPORTED" ? { fallbackHint: _chunk4QB3X3AEcjs.DEFAULT_FALLBACK_HINT } : {}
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
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIUnsupportedError)(`Tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 ${apiLabel} API.`, { taskType });
  }
  const avail = _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, await api.availability(opts));
  if (avail === "available") {
    _optionalChain([onProgress, 'optionalCall', _34 => _34(100, { loaded: 1 })]);
    return "available";
  }
  if (avail === "unavailable") {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIUnsupportedError)(`${apiLabel} kh\xF4ng kh\u1EA3 d\u1EE5ng tr\xEAn thi\u1EBFt b\u1ECB n\xE0y.`, {
      code: "chrome-ai.unavailable",
      taskType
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
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "Y\xEAu c\u1EA7u t\u1EA3i m\xF4 h\xECnh \u0111\xE3 b\u1ECB h\u1EE7y.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const monitor = makePercentMonitor(onProgress);
  const { runtime: _r, signal: _s, ...apiOptions } = options;
  try {
    if (taskType === "language-model") {
      const opts = {
        ..._chunk4QB3X3AEcjs.DEFAULT_LANGUAGE_MODEL_OPTIONS,
        ...apiOptions
      };
      return await ensureSimpleTaskReady(
        taskType,
        runtime.LanguageModel,
        "LanguageModel (Gemini Nano)",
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
        `Translator (${pair.sourceLanguage} -> ${pair.targetLanguage})`,
        pair,
        options.signal,
        monitor,
        onProgress
      );
    }
    const simpleMap = {
      "language-detector": { api: runtime.LanguageDetector, label: "LanguageDetector" },
      summarizer: { api: runtime.Summarizer, label: "Summarizer (Small Expert Model)" },
      writer: { api: runtime.Writer, label: "Writer" },
      rewriter: { api: runtime.Rewriter, label: "Rewriter" },
      proofreader: { api: runtime.Proofreader, label: "Proofreader (Small Expert Model)" }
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
    if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    if (err instanceof _chunk4QB3X3AEcjs.ChromeAIError) throw err;
    throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err);
  }
}

// src/pipeline.ts
async function generateText(prompt, options = {}) {
  const provider = new (0, _chunkA4U775MEcjs.ChromeLocalProvider)({
    runtime: options.runtime,
    sessionPool: _nullishCoalesce(options.sessionPool, () => ( _chunk4QB3X3AEcjs.defaultChromeAISessionPool))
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
  const pool = _nullishCoalesce(options.sessionPool, () => ( _chunk4QB3X3AEcjs.defaultChromeAISessionPool));
  const provider = new (0, _chunkA4U775MEcjs.ChromeLocalProvider)({
    runtime: options.runtime,
    sessionPool: pool
  });
  const isSentenceViMode = options.viStreamMode === "sentence" && (options.outputLanguage === "vi" || !options.outputLanguage && _chunkA4U775MEcjs.looksLikeVietnamese.call(void 0, prompt));
  if (!isSentenceViMode) {
    let full = "";
    for await (const chunk of provider.promptStreaming(prompt, options)) {
      if (chunk.delta) {
        full += chunk.delta;
      }
      _optionalChain([onChunk, 'optionalCall', _40 => _40(chunk.delta, chunk)]);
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
          _optionalChain([onChunk, 'optionalCall', _41 => _41(delta, {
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
    _optionalChain([onChunk, 'optionalCall', _42 => _42(delta, {
      delta,
      done: false,
      phase: "translating-output",
      usedTranslationPipeline: true
    })]);
  }
  _optionalChain([onChunk, 'optionalCall', _43 => _43("", {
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
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)(
      "chrome-ai.json-parse-failed",
      `Kh\xF4ng th\u1EC3 parse JSON h\u1EE3p l\u1EC7 t\u1EEB ph\u1EA3n h\u1ED3i c\u1EE7a Gemini Nano: ${cleaned.slice(0, 160)}`,
      { fallbackSuggested: false }
    );
  }
}
async function extractJSON(text, schemaDescription, options = {}) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "Input text for extractJSON cannot be empty.", {
      fallbackSuggested: false
    });
  }
  const provider = new (0, _chunkA4U775MEcjs.ChromeLocalProvider)({
    runtime: options.runtime,
    sessionPool: _nullishCoalesce(options.sessionPool, () => ( _chunk4QB3X3AEcjs.defaultChromeAISessionPool))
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
    if (options.responseSchema && !_chunk4QB3X3AEcjs.isAbortError.call(void 0, err) && !(err instanceof _chunk4QB3X3AEcjs.ChromeAIUnsupportedError) && !(err instanceof _chunk4QB3X3AEcjs.ChromeAIModelNotReadyError)) {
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
  if (options.validate) {
    return options.validate(parsed);
  }
  return parsed;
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
async function translateObject(jsonObj, sourceLang, targetLang, onProgress, options = {}) {
  if (_optionalChain([options, 'access', _44 => _44.signal, 'optionalAccess', _45 => _45.aborted])) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "Qu\xE1 tr\xECnh d\u1ECBch object \u0111\xE3 b\u1ECB h\u1EE7y.", {
      fallbackSuggested: false
    });
  }
  if (!_optionalChain([sourceLang, 'optionalAccess', _46 => _46.trim, 'call', _47 => _47()]) || !_optionalChain([targetLang, 'optionalAccess', _48 => _48.trim, 'call', _49 => _49()])) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "sourceLang v\xE0 targetLang l\xE0 b\u1EAFt bu\u1ED9c.", {
      fallbackSuggested: false
    });
  }
  const total = countTranslatableStrings(jsonObj);
  if (total === 0) {
    _optionalChain([onProgress, 'optionalCall', _50 => _50({ completed: 0, total: 0, percent: 100, path: "" })]);
    return structuredCloneSafe(jsonObj);
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  if (!_optionalChain([runtime, 'access', _51 => _51.Translator, 'optionalAccess', _52 => _52.availability]) || !_optionalChain([runtime, 'access', _53 => _53.Translator, 'optionalAccess', _54 => _54.create])) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIUnsupportedError)("Tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 Translator API.", {
      taskType: "translator"
    });
  }
  const avail = _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, 
    await runtime.Translator.availability({ sourceLanguage: sourceLang, targetLanguage: targetLang })
  );
  if (avail === "unavailable") {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIUnsupportedError)(
      `G\xF3i d\u1ECBch ${sourceLang} -> ${targetLang} kh\xF4ng kh\u1EA3 d\u1EE5ng tr\xEAn thi\u1EBFt b\u1ECB n\xE0y.`,
      { code: "chrome-ai.unavailable", taskType: "translator" }
    );
  }
  if ((avail === "downloadable" || avail === "downloading") && !options.autoDownload) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIModelNotReadyError)(
      `G\xF3i d\u1ECBch ${sourceLang} -> ${targetLang} c\u1EA7n \u0111\u01B0\u1EE3c t\u1EA3i v\u1EC1 (${avail}).`,
      { taskType: "translator", availability: avail }
    );
  }
  const pool = _nullishCoalesce(options.sessionPool, () => ( _chunk4QB3X3AEcjs.defaultChromeAISessionPool));
  const translator = await pool.acquireTranslator(sourceLang, targetLang, {
    signal: options.signal,
    runtime
  });
  const patterns = _nullishCoalesce(options.placeholderPatterns, () => ( DEFAULT_PLACEHOLDER_PATTERNS));
  let completed = 0;
  async function walk(node, path) {
    if (_optionalChain([options, 'access', _55 => _55.signal, 'optionalAccess', _56 => _56.aborted])) {
      throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "Qu\xE1 tr\xECnh d\u1ECBch object \u0111\xE3 b\u1ECB h\u1EE7y.", {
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
        if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
        throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.translation-failed");
      }
      const restored = restorePlaceholders(translated, tokens);
      completed++;
      _optionalChain([onProgress, 'optionalCall', _57 => _57({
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
function structuredCloneSafe(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}
async function runSmallExpertTask(taskType, api, apiLabel, createOptions, taskOptions, execute) {
  if (_optionalChain([taskOptions, 'access', _58 => _58.signal, 'optionalAccess', _59 => _59.aborted])) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", `T\xE1c v\u1EE5 ${apiLabel} \u0111\xE3 b\u1ECB h\u1EE7y.`, {
      fallbackSuggested: false
    });
  }
  if (!_optionalChain([api, 'optionalAccess', _60 => _60.availability]) || !_optionalChain([api, 'optionalAccess', _61 => _61.create])) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIUnsupportedError)(`Tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 ${apiLabel} API.`, { taskType });
  }
  const avail = _chunk4QB3X3AEcjs.normalizeChromeAvailability.call(void 0, await api.availability(createOptions));
  if (avail === "unavailable") {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIUnsupportedError)(`${apiLabel} kh\xF4ng kh\u1EA3 d\u1EE5ng tr\xEAn thi\u1EBFt b\u1ECB n\xE0y.`, {
      code: "chrome-ai.unavailable",
      taskType
    });
  }
  if ((avail === "downloadable" || avail === "downloading") && !taskOptions.autoDownload) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIModelNotReadyError)(
      `${apiLabel} c\u1EA7n \u0111\u01B0\u1EE3c t\u1EA3i v\u1EC1 tr\u01B0\u1EDBc khi s\u1EED d\u1EE5ng (${avail}).`,
      { taskType, availability: avail }
    );
  }
  const monitor = (m) => {
    _optionalChain([m, 'optionalAccess', _62 => _62.addEventListener, 'optionalCall', _63 => _63("downloadprogress", (event) => {
      const loaded = typeof _optionalChain([event, 'optionalAccess', _64 => _64.loaded]) === "number" ? Math.max(0, Math.min(1, event.loaded)) : 0;
      _optionalChain([taskOptions, 'access', _65 => _65.onDownloadProgress, 'optionalCall', _66 => _66(Math.round(loaded * 100), { loaded, total: _optionalChain([event, 'optionalAccess', _67 => _67.total]) })]);
    })]);
  };
  let instance = null;
  try {
    instance = await api.create({
      ...createOptions,
      signal: taskOptions.signal,
      monitor
    });
    return await execute(instance);
  } catch (err) {
    if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    if (err instanceof _chunk4QB3X3AEcjs.ChromeAIError) throw err;
    throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err);
  } finally {
    try {
      _optionalChain([instance, 'optionalAccess', _68 => _68.destroy, 'optionalCall', _69 => _69()]);
    } catch (e3) {
    }
  }
}
async function summarize(text, options = {}) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "V\u0103n b\u1EA3n c\u1EA7n t\xF3m t\u1EAFt kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "summarizer",
    runtime.Summarizer,
    "Summarizer (summarizer_small_expert_model)",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    (instance) => instance.summarize(text, { context, signal })
  );
}
async function write(prompt, options = {}) {
  if (!String(_nullishCoalesce(prompt, () => ( ""))).trim()) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "Prompt cho Writer kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "writer",
    runtime.Writer,
    "Writer",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    (instance) => instance.write(prompt, { context, signal })
  );
}
async function rewrite(text, toneOrOptions = {}) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "V\u0103n b\u1EA3n c\u1EA7n vi\u1EBFt l\u1EA1i kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
      fallbackSuggested: false
    });
  }
  const options = typeof toneOrOptions === "string" ? { tone: toneOrOptions } : toneOrOptions;
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, context, ...createOpts } = options;
  return runSmallExpertTask(
    "rewriter",
    runtime.Rewriter,
    "Rewriter",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    (instance) => instance.rewrite(text, { context, signal })
  );
}
async function proofread(text, options = {}) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "V\u0103n b\u1EA3n c\u1EA7n so\xE1t l\u1ED7i kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options;
  return runSmallExpertTask(
    "proofreader",
    runtime.Proofreader,
    "Proofreader (proofreader_small_expert_model)",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    (instance) => instance.proofread(text, { signal })
  );
}
async function detectLanguage(text, options = {}) {
  if (!String(_nullishCoalesce(text, () => ( ""))).trim()) {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.invalid-input", "V\u0103n b\u1EA3n c\u1EA7n nh\u1EADn di\u1EC7n ng\xF4n ng\u1EEF kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1EC3 tr\u1ED1ng.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const { runtime: _r, sessionPool: _p, signal, autoDownload, onDownloadProgress, ...createOpts } = options;
  return runSmallExpertTask(
    "language-detector",
    runtime.LanguageDetector,
    "LanguageDetector",
    createOpts,
    { runtime, signal, autoDownload, onDownloadProgress },
    (instance) => instance.detect(text, { signal })
  );
}

// src/adapter.ts
var ChromeLocalAIAdapter = (_class = class {
  __init() {this.id = "chrome-local"}
  __init2() {this.providerKey = "chrome_local"}
  __init3() {this.name = "Chrome Built-in AI (Gemini Nano - Local)"}
  __init4() {this.requiresApiKey = false}
  
  
  
  
  constructor(options = {}) {;_class.prototype.__init.call(this);_class.prototype.__init2.call(this);_class.prototype.__init3.call(this);_class.prototype.__init4.call(this);
    this.localClient = new (0, _chunkA4U775MEcjs.ChromeLocalAIClient)(options);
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
      runtime: _optionalChain([options, 'optionalAccess', _70 => _70.runtime]),
      ...options
    });
  }
  shouldUseFallback(err) {
    return err instanceof _chunk4QB3X3AEcjs.ChromeAIError && err.fallbackSuggested && Boolean(this.fallback);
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
        _optionalChain([this, 'access', _71 => _71.onFallback, 'optionalCall', _72 => _72(err.message, err)]);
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
        _optionalChain([onChunk, 'optionalCall', _73 => _73(chunk)]);
      }
      return full;
    } catch (err) {
      if (!emittedAny && this.shouldUseFallback(err)) {
        _optionalChain([this, 'access', _74 => _74.onFallback, 'optionalCall', _75 => _75(err.message, err)]);
        for await (const chunk of this.fallback.stream({
          ...request,
          model: this.fallbackModel || request.model
        })) {
          if (chunk.delta) full += chunk.delta;
          _optionalChain([onChunk, 'optionalCall', _76 => _76(chunk)]);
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










































exports.CHROME_AI_DIRECT_LANGUAGES = _chunkA4U775MEcjs.CHROME_AI_DIRECT_LANGUAGES; exports.CHROME_TASK_MODEL_CATALOG = CHROME_TASK_MODEL_CATALOG; exports.ChromeAIError = _chunk4QB3X3AEcjs.ChromeAIError; exports.ChromeAIModelNotReadyError = _chunk4QB3X3AEcjs.ChromeAIModelNotReadyError; exports.ChromeAISessionPool = _chunk4QB3X3AEcjs.ChromeAISessionPool; exports.ChromeAIUnsupportedError = _chunk4QB3X3AEcjs.ChromeAIUnsupportedError; exports.ChromeLocalAIAdapter = ChromeLocalAIAdapter; exports.ChromeLocalAIClient = _chunkA4U775MEcjs.ChromeLocalAIClient; exports.ChromeLocalProvider = _chunkA4U775MEcjs.ChromeLocalProvider; exports.DEFAULT_FALLBACK_HINT = _chunk4QB3X3AEcjs.DEFAULT_FALLBACK_HINT; exports.DEFAULT_LANGUAGE_MODEL_OPTIONS = _chunk4QB3X3AEcjs.DEFAULT_LANGUAGE_MODEL_OPTIONS; exports.buildCreateOptions = _chunk4QB3X3AEcjs.buildCreateOptions; exports.buildSessionPoolKey = _chunk4QB3X3AEcjs.buildSessionPoolKey; exports.checkChromeLocalAIStatus = _chunk4QB3X3AEcjs.checkChromeLocalAIStatus; exports.checkSystemHealth = checkSystemHealth; exports.createAIClientWithChromeLocalFallback = _chunkA4U775MEcjs.createAIClientWithChromeLocalFallback; exports.createChromeLocalAIAdapter = createChromeLocalAIAdapter; exports.createChromeLocalAIClient = _chunkA4U775MEcjs.createChromeLocalAIClient; exports.createChromeLocalProvider = _chunkA4U775MEcjs.createChromeLocalProvider; exports.defaultChromeAISessionPool = _chunk4QB3X3AEcjs.defaultChromeAISessionPool; exports.detectLanguage = detectLanguage; exports.disposeAll = _chunk4QB3X3AEcjs.disposeAll; exports.downloadChromeLocalModels = _chunkWWV7ZUJOcjs.downloadChromeLocalModels; exports.ensureModelReady = ensureModelReady; exports.extractJSON = extractJSON; exports.fitPromptToSessionQuota = _chunk4QB3X3AEcjs.fitPromptToSessionQuota; exports.generateText = generateText; exports.isAbortError = _chunk4QB3X3AEcjs.isAbortError; exports.isDirectLanguage = _chunkA4U775MEcjs.isDirectLanguage; exports.isQuotaExceededError = _chunk4QB3X3AEcjs.isQuotaExceededError; exports.looksLikeVietnamese = _chunkA4U775MEcjs.looksLikeVietnamese; exports.normalizeChromeAvailability = _chunk4QB3X3AEcjs.normalizeChromeAvailability; exports.proofread = proofread; exports.resolveChromeAIRuntime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime; exports.rewrite = rewrite; exports.streamText = streamText; exports.summarize = summarize; exports.toChromeAIError = _chunk4QB3X3AEcjs.toChromeAIError; exports.translateObject = translateObject; exports.truncateTextToFitChars = _chunk4QB3X3AEcjs.truncateTextToFitChars; exports.write = write;
//# sourceMappingURL=index.cjs.map