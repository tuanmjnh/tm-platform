# @tuanmjnh/tm-chrome-ai

## 0.2.0

### Minor Changes

- Add Web API TypeScript definitions for `LanguageDetector`, `Summarizer`, `Writer`, `Rewriter`, and `Proofreader`.
- Add `checkSystemHealth()` diagnostics across all 7 Chrome Built-in AI APIs (with foundation vs Small Expert Model catalog metadata such as `summarizer_small_expert_model` and `proofreader_small_expert_model`) and `ensureModelReady(taskType, options, onProgress)` downloader with `.destroy()` cleanup.
- Add `ChromeAIUnsupportedError` and `ChromeAIModelNotReadyError` custom error classes and `disposeAll()` pool helper.
- Add high-level helpers: `generateText()`, `streamText()` (including `viStreamMode: 'sentence'`), `extractJSON<T>()` (with `responseConstraint` + safe fallback), `translateObject<T>()` (recursive i18n JSON translation preserving `{name}` / `{{count}}` / `${var}` / `%s` placeholders), `summarize()`, `write()`, `rewrite()`, `proofread()`, and `detectLanguage()`.
- Add standardized `ChromeLocalAIAdapter` (`id: 'chrome-local'`, `requiresApiKey: false`) with multi-provider fallback support.

## 0.1.0

### Minor Changes

- Initial release of `@tuanmjnh/tm-chrome-ai` providing `LanguageModel` + `Translator` TypeScript types, `checkChromeLocalAIStatus()`, `downloadChromeLocalModels()`, `vi <-> en` 2-API pipeline, session pooling (`clone`/`destroy`), `QuotaExceededError` auto-truncation recovery, `@tuanmjnh/tm-ai-client` compatibility + fallback (`./ai-client`), and Chrome Extension MV3 helpers (`./extension`).
