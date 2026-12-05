# @tuanmjnh/tm-chrome-ai


## 0.3.0

### Minor Changes

- Rebuild for the next pinned release.

## 0.3.0

### Minor Changes

- Standardize all library copy and error messages to English and export `CHROME_AI_ERROR_CODES` constant object (plus `messageParams`) for host-app error mapping.
- Add `getAllModelsStatus()` and `downloadModelById()` covering all 7 public Chrome Built-in AI Web APIs (`nano_v3_cpu_model`, `summarizer_small_expert_model`, `proofreader_small_expert_model`, `laya_en_wint8 / laya_ml_wint8`, `TranslateKit`) plus system-reserved `gemma4_cpu_model`.
- Add `translateText()`, `translateJSON()`, `summarizeStreaming()`, `writeStreaming()`, `rewriteStreaming()`, `TaskDispatcher` / `smartRouter`, and full English `README.md` model selection guide.

## 0.2.0

### Minor Changes

- Add Web API TypeScript definitions for `LanguageDetector`, `Summarizer`, `Writer`, `Rewriter`, and `Proofreader`.
- Add `checkSystemHealth()`, `ensureModelReady()`, `ChromeAIUnsupportedError`, `ChromeAIModelNotReadyError`, `generateText()`, `streamText()`, `extractJSON<T>()`, `translateObject<T>()`, `summarize()`, `write()`, `rewrite()`, `proofread()`, `detectLanguage()`, and `ChromeLocalAIAdapter`.

## 0.1.0

### Minor Changes

- Initial release of `@tuanmjnh/tm-chrome-ai` providing `LanguageModel` + `Translator` TypeScript types, `checkChromeLocalAIStatus()`, `downloadChromeLocalModels()`, `vi <-> en` 2-API pipeline, session pooling (`clone`/`destroy`), `QuotaExceededError` auto-truncation recovery, `@tuanmjnh/tm-ai-client` compatibility + fallback (`./ai-client`), and Chrome Extension MV3 helpers (`./extension`).
