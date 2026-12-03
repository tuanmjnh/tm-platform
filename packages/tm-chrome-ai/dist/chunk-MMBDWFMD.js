import {
  ChromeAIError,
  DEFAULT_LANGUAGE_MODEL_OPTIONS,
  checkChromeLocalAIStatus,
  isAbortError,
  resolveChromeAIRuntime,
  toChromeAIError
} from "./chunk-PO35DZRG.js";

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
      const loaded = clamp01(typeof event?.loaded === "number" ? event.loaded : 0);
      const overallLoaded = clamp01((stageIndex + loaded) / Math.max(1, totalStages));
      onProgress?.({
        stage,
        loaded,
        percent: Math.round(loaded * 100),
        overallLoaded,
        overallPercent: Math.round(overallLoaded * 100),
        label: STAGE_LABELS[stage]
      });
    });
  };
}
function emitStageDone(stage, stageIndex, totalStages, onProgress) {
  const overallLoaded = clamp01((stageIndex + 1) / Math.max(1, totalStages));
  onProgress?.({
    stage,
    loaded: 1,
    percent: 100,
    overallLoaded,
    overallPercent: Math.round(overallLoaded * 100),
    label: STAGE_LABELS[stage]
  });
}
async function downloadChromeLocalModels(options = {}) {
  if (options.signal?.aborted) {
    throw new ChromeAIError("chrome-ai.aborted", "Ti\u1EBFn tr\xECnh t\u1EA3i m\xF4 h\xECnh AI \u0111\xE3 b\u1ECB h\u1EE7y.", {
      fallbackSuggested: false
    });
  }
  const runtime = resolveChromeAIRuntime(options.runtime);
  const includeVi = options.includeVietnameseTranslators !== false;
  const lmOptions = options.languageModelOptions ?? DEFAULT_LANGUAGE_MODEL_OPTIONS;
  const initial = await checkChromeLocalAIStatus({
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  });
  options.onStatusChange?.(initial);
  if (initial.overallStatus === "UNSUPPORTED") {
    throw new ChromeAIError(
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
      if (options.signal?.aborted) {
        throw new ChromeAIError("chrome-ai.aborted", "Ti\u1EBFn tr\xECnh t\u1EA3i m\xF4 h\xECnh AI \u0111\xE3 b\u1ECB h\u1EE7y.", {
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
          translator.destroy?.();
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
          translator.destroy?.();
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
    if (isAbortError(err)) {
      throw toChromeAIError(err, "chrome-ai.aborted");
    }
    throw toChromeAIError(err, "chrome-ai.unknown");
  }
  const finalStatus = await checkChromeLocalAIStatus({
    runtime,
    languageModelOptions: lmOptions,
    requireVietnameseTranslators: includeVi
  });
  options.onStatusChange?.(finalStatus);
  return finalStatus;
}

export {
  downloadChromeLocalModels
};
//# sourceMappingURL=chunk-MMBDWFMD.js.map