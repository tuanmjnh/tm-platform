# Chrome Built-in AI (`@tuanmjnh/tm-chrome-ai`)

Guide for integrating Chrome Built-in AI — Gemini Nano (`LanguageModel`), `Translator`, `LanguageDetector`, `Summarizer`, `Writer`, `Rewriter`, and `Proofreader` — across TM Platform sub-apps (Nuxt 4 / Web) and Chrome Extensions (Manifest V3).

## 1. Supported Models & Web APIs

| Internal Model | Web API | Footprint | Purpose |
|---|---|---|---|
| `nano_v3_cpu_model` (Gemini Nano) | `LanguageModel` | `~4 GB` | General-purpose chat, reasoning, `extractJSON`, and fallback |
| `summarizer_small_expert_model` | `Summarizer` | `~30-80 MB` | Fast text summarization (`key-points`, `tldr`, `teaser`, `headline`) |
| `proofreader_small_expert_model` | `Proofreader` | `~30-80 MB` | Spelling, grammar, and punctuation correction |
| `laya_en_wint8` / `laya_ml_wint8` | `Writer` & `Rewriter` | `~100-300 MB` | Fast drafting and tone/length rewriting |
| `TranslateKit` | `Translator` & `LanguageDetector` | `~30-50 MB / pair` | Bidirectional translation (`vi <-> en`), `translateJSON`, and language detection |
| `gemma4_cpu_model` | Chrome Internal System | `~4 GB` | System-reserved internal browser model (no public Web/Extension API yet) |

## 2. Architecture & Boundaries

- **`@tuanmjnh/tm-chrome-ai`** has zero runtime dependencies and is safe to import in Node/Nitro SSR (`getAllModelsStatus()` / `checkSystemHealth()` return `UNSUPPORTED` when outside Chrome).
- **`@tuanmjnh/tm-ai-client`** registers the keyless `chrome_local` preset (`family: 'chrome-local'`) in `AI_PROVIDERS` and routes `AIClient` requests through an injected `localRunner` from `@tuanmjnh/tm-chrome-ai/ai-client`.
- **Browser-only execution**: Built-in AI globals only exist in Chrome browser contexts (Web tab, Chrome Extension Side Panel, Options tab, or Offscreen Document). Never call `localRunner` from server-side Nitro routes.

## 3. Diagnostics, Selective Downloads & Smart Routing

1. Call `getAllModelsStatus()` to inspect all 7 Web APIs (`models`, `byId`) plus `systemModels` (`gemma4_cpu_model`), or `checkSystemHealth()` for aggregated task lists.
2. Call `downloadModelById(modelId, options, onProgress)` directly from a user click handler to download lightweight models (`summarizer`, `translator`, `proofreader`, etc.) without forcing a 4 GB Gemini Nano download.
3. Use `smartRouter` (`TaskDispatcher`) to route tasks to the lightest Small Expert Model (`Summarizer`, `Writer`, `Rewriter`, `Proofreader`, `Translator`) and automatically fall back to `LanguageModel` when an expert model is unavailable.

## 4. Error Codes & Custom Localization

All errors extend `ChromeAIError` with `code` from `CHROME_AI_ERROR_CODES` (`chrome-ai.unsupported`, `chrome-ai.unavailable`, `chrome-ai.needs-download`, `chrome-ai.downloading`, `chrome-ai.aborted`, `chrome-ai.quota-exceeded`, `chrome-ai.translation-failed`, `chrome-ai.json-parse-failed`, `chrome-ai.extension-popup-blocked`, `chrome-ai.invalid-input`, `chrome-ai.unknown`) and English default messages. Consumer apps can map `err.code` and `err.messageParams` to any UI copy.
