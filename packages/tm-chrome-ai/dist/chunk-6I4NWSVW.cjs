"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }






var _chunkARVJQZ7Acjs = require('./chunk-ARVJQZ7A.cjs');

// src/downloader.ts
var STAGE_LABELS = {
  "translator-vi-en": "Downloading Vietnamese -> English translation pack...",
  "translator-en-vi": "Downloading English -> Vietnamese translation pack...",
  "language-model": "Downloading Gemini Nano foundation model (~4GB)..."
};
function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}
function attachMonitor(stage, stageIndex, totalStages, onProgress) {
  return (monitor) => {
    if (!monitor || typeof monitor.addEventListener !== "function") return;
    monitor.addEventListener("downloadprogress", (event) => {
      const loaded = clamp01(typeof _optionalChain([event, 'optionalAccess', _ => _.loaded]) === "number" ? event.loaded : 0);
      const overallLoaded = clamp01((stageIndex + loaded) / Math.max(1, totalStages));
      _optionalChain([onProgress, 'optionalCall', _2 => _2({
        stage,
        loaded,
        percent: Math.round(loaded * 100),
        overallLoaded,
        overallPercent: Math.round(overallLoaded * 100),
        label: STAGE_LABELS[stage]
      })]);
    });
  };
}
function emitStageDone(stage, stageIndex, totalStages, onProgress) {
  const overallLoaded = clamp01((stageIndex + 1) / Math.max(1, totalStages));
  _optionalChain([onProgress, 'optionalCall', _3 => _3({
    stage,
    loaded: 1,
    percent: 100,
    overallLoaded,
    overallPercent: Math.round(overallLoaded * 100),
    label: STAGE_LABELS[stage]
  })]);
}
async function downloadChromeLocalModels(options = {}) {
  if (_optionalChain([options, 'access', _4 => _4.signal, 'optionalAccess', _5 => _5.aborted])) {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "AI model download was aborted.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunkARVJQZ7Acjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const includeVi = options.includeVietnameseTranslators !== false;
  const lmOptions = _nullishCoalesce(options.languageModelOptions, () => ( _chunkARVJQZ7Acjs.DEFAULT_LANGUAGE_MODEL_OPTIONS));
  const initial = await _chunkARVJQZ7Acjs.checkChromeLocalAIStatus.call(void 0, {
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  });
  _optionalChain([options, 'access', _6 => _6.onStatusChange, 'optionalCall', _7 => _7(initial)]);
  if (initial.overallStatus === "UNSUPPORTED") {
    throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)(
      initial.browserSupported ? "chrome-ai.unavailable" : "chrome-ai.unsupported",
      initial.reason || "Browser or device does not support Chrome Built-in AI.",
      { status: initial, fallbackSuggested: true, messageParams: { apiName: "LanguageModel" } }
    );
  }
  if (initial.overallStatus === "READY") {
    return initial;
  }
  const pendingStages = [];
  if (includeVi && initial.components.translatorViToEn !== "available") {
    pendingStages.push("translator-vi-en");
  }
  if (includeVi && initial.components.translatorEnToVi !== "available") {
    pendingStages.push("translator-en-vi");
  }
  if (initial.components.languageModel !== "available") {
    pendingStages.push("language-model");
  }
  const totalStages = pendingStages.length;
  try {
    for (let i = 0; i < pendingStages.length; i++) {
      if (_optionalChain([options, 'access', _8 => _8.signal, 'optionalAccess', _9 => _9.aborted])) {
        throw new (0, _chunkARVJQZ7Acjs.ChromeAIError)("chrome-ai.aborted", "AI model download was aborted.", {
          fallbackSuggested: false
        });
      }
      const stage = pendingStages[i];
      const monitor = attachMonitor(stage, i, totalStages, options.onProgress);
      if (stage === "translator-vi-en") {
        const translator = await runtime.Translator.create({
          sourceLanguage: "vi",
          targetLanguage: "en",
          signal: options.signal,
          monitor
        });
        try {
          emitStageDone(stage, i, totalStages, options.onProgress);
        } finally {
          _optionalChain([translator, 'access', _10 => _10.destroy, 'optionalCall', _11 => _11()]);
        }
      } else if (stage === "translator-en-vi") {
        const translator = await runtime.Translator.create({
          sourceLanguage: "en",
          targetLanguage: "vi",
          signal: options.signal,
          monitor
        });
        try {
          emitStageDone(stage, i, totalStages, options.onProgress);
        } finally {
          _optionalChain([translator, 'access', _12 => _12.destroy, 'optionalCall', _13 => _13()]);
        }
      } else {
        const session = await runtime.LanguageModel.create({
          ...lmOptions,
          signal: options.signal,
          monitor
        });
        try {
          emitStageDone(stage, i, totalStages, options.onProgress);
        } finally {
          session.destroy();
        }
      }
    }
  } catch (err) {
    if (_chunkARVJQZ7Acjs.isAbortError.call(void 0, err)) {
      throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    }
    throw _chunkARVJQZ7Acjs.toChromeAIError.call(void 0, err, "chrome-ai.unknown");
  }
  const finalStatus = await _chunkARVJQZ7Acjs.checkChromeLocalAIStatus.call(void 0, {
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  });
  _optionalChain([options, 'access', _14 => _14.onStatusChange, 'optionalCall', _15 => _15(finalStatus)]);
  return finalStatus;
}



exports.downloadChromeLocalModels = downloadChromeLocalModels;
//# sourceMappingURL=chunk-6I4NWSVW.cjs.map