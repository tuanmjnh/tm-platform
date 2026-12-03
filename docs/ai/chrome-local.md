# Chrome Built-in AI (`@tuanmjnh/tm-chrome-ai`)

Guide for integrating Chrome Built-in AI — Gemini Nano (`LanguageModel`), `Translator`, `LanguageDetector`, `Summarizer`, `Writer`, `Rewriter`, and `Proofreader` — across TM Platform sub-apps (Nuxt 4 / Web) and Chrome Extensions (Manifest V3).

## 1. Supported Models & Web APIs

| API | Model Category | Underlying Chrome Model / Purpose |
|---|---|---|
| `LanguageModel` | Foundation | Gemini Nano (~4GB, e.g. `nano_v3` / `gemma4`) for chat, reasoning, and `extractJSON` |
| `Translator` | Small Expert | On-device translation packs (e.g. `vi <-> en`), powering Vietnamese pipeline & `translateObject` |
| `Summarizer` | Small Expert | `summarizer_small_expert_model` — lightweight, fast text summarization |
| `Proofreader` | Small Expert | `proofreader_small_expert_model` — grammar and spelling correction |
| `Writer` / `Rewriter` | Small Expert | Task-specialized drafting & tone/length rewriting |
| `LanguageDetector` | Small Expert | Lightweight language identification |

## 2. Architecture & Boundaries

- **`@tuanmjnh/tm-chrome-ai`** has zero runtime dependencies and is safe to import in Node/Nitro SSR (`checkSystemHealth()` and `checkChromeLocalAIStatus()` return `UNSUPPORTED` when outside Chrome).
- **`@tuanmjnh/tm-ai-client`** registers the keyless `chrome_local` preset (`family: 'chrome-local'`) in `AI_PROVIDERS` and routes `AIClient` requests through an injected `localRunner` from `@tuanmjnh/tm-chrome-ai/ai-client`.
- **Browser-only execution**: Built-in AI globals only exist in Chrome browser contexts (Web tab, Chrome Extension Side Panel, Options tab, or Offscreen Document). Never call `localRunner` from server-side Nitro routes.

## 3. Pre-flight Check & Downloader Flow

1. Call `checkSystemHealth()` to inspect all 7 APIs (`tasks`), `LanguageModel.params()`, and `Translator` pairs (`vi <-> en`), or `checkChromeLocalAIStatus()` for prompt + `vi <-> en` readiness.
2. Call `ensureModelReady(taskType, options, onProgress)` (for individual foundation or Small Expert models) or `downloadChromeLocalModels({ onProgress })` directly from a user click handler (Chrome User Activation requirement). Temporary sessions are `.destroy()`-ed immediately after download.
3. In Chrome Extensions (MV3), use `downloadChromeLocalModelsFromExtension()` from `@tuanmjnh/tm-chrome-ai/extension` so ~4GB downloads are blocked in ephemeral Popups and directed to Side Panel / Options / Offscreen Document.

## 4. High-Level Pipelines & Memory Lifecycle

- **Vietnamese (`vi`)**: `generateText` / `streamText` translate input `vi -> en` (`Translator`), prompt `LanguageModel` in English (`expectedOutputs: [{ type: 'text', languages: ['en'] }]`), then translate output `en -> vi` (full output or incremental `viStreamMode: 'sentence'`).
- **Direct languages (`en`, `ja`, `es`, `fr`, `de`)**: Calls `LanguageModel` directly without `Translator`, including chunk-by-chunk streaming.
- **Structured JSON & i18n**: `extractJSON<T>()` uses `responseConstraint` (with safe fallback) + fence stripping; `translateObject<T>()` recursively translates nested objects/arrays while preserving `{name}`, `{{count}}`, `${var}`, `%s` placeholders.
- **Session pooling & cleanup**: Base sessions are pooled in `ChromeAISessionPool`, cloned per request via `session.clone()`, guarded against `QuotaExceededError` (auto-truncate + clean recreate), and destroyed on provider switch (`disposeAll()`) or `registerExtensionLifecycleCleanup()`.

## 5. Fallback to API-Key Providers

Use `ChromeLocalAIAdapter` (root export) or `createAIClientWithChromeLocalFallback()` (`./ai-client`) so requests automatically fall back to a configured cloud/API-key `AIClient` when Chrome Built-in AI is unsupported, unavailable, or not downloaded (`ChromeAIError.fallbackSuggested === true`).
