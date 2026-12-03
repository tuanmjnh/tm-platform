"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }






var _chunk4QB3X3AEcjs = require('./chunk-4QB3X3AE.cjs');

// src/downloader.ts
var STAGE_LABELS = {
  "translator-vi-en": "\u0110ang t\u1EA3i g\xF3i d\u1ECBch thu\u1EADt Vi\u1EC7t -> Anh...",
  "translator-en-vi": "\u0110ang t\u1EA3i g\xF3i d\u1ECBch thu\u1EADt Anh -> Vi\u1EC7t...",
  "language-model": "\u0110ang t\u1EA3i m\xF4 h\xECnh Gemini Nano (~4GB)..."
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
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "Ti\u1EBFn tr\xECnh t\u1EA3i m\xF4 h\xECnh AI \u0111\xE3 b\u1ECB h\u1EE7y.", {
      fallbackSuggested: false
    });
  }
  const runtime = _chunk4QB3X3AEcjs.resolveChromeAIRuntime.call(void 0, options.runtime);
  const includeVi = options.includeVietnameseTranslators !== false;
  const lmOptions = _nullishCoalesce(options.languageModelOptions, () => ( _chunk4QB3X3AEcjs.DEFAULT_LANGUAGE_MODEL_OPTIONS));
  const initial = await _chunk4QB3X3AEcjs.checkChromeLocalAIStatus.call(void 0, {
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  });
  _optionalChain([options, 'access', _6 => _6.onStatusChange, 'optionalCall', _7 => _7(initial)]);
  if (initial.overallStatus === "UNSUPPORTED") {
    throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)(
      initial.browserSupported ? "chrome-ai.unavailable" : "chrome-ai.unsupported",
      initial.reason || "Thi\u1EBFt b\u1ECB ho\u1EB7c tr\xECnh duy\u1EC7t kh\xF4ng h\u1ED7 tr\u1EE3 Chrome Built-in AI.",
      { status: initial, fallbackSuggested: true }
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
        throw new (0, _chunk4QB3X3AEcjs.ChromeAIError)("chrome-ai.aborted", "Ti\u1EBFn tr\xECnh t\u1EA3i m\xF4 h\xECnh AI \u0111\xE3 b\u1ECB h\u1EE7y.", {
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
    if (_chunk4QB3X3AEcjs.isAbortError.call(void 0, err)) {
      throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.aborted");
    }
    throw _chunk4QB3X3AEcjs.toChromeAIError.call(void 0, err, "chrome-ai.unknown");
  }
  const finalStatus = await _chunk4QB3X3AEcjs.checkChromeLocalAIStatus.call(void 0, {
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  });
  _optionalChain([options, 'access', _14 => _14.onStatusChange, 'optionalCall', _15 => _15(finalStatus)]);
  return finalStatus;
}



exports.downloadChromeLocalModels = downloadChromeLocalModels;
//# sourceMappingURL=chunk-WWV7ZUJO.cjs.map