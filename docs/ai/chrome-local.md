# Chrome Built-in AI (`@tuanmjnh/tm-chrome-ai`)

Guide for integrating on-device Gemini Nano (`LanguageModel`) and `Translator` across TM Platform sub-apps (Nuxt 4 / Web) and Chrome Extensions (Manifest V3).

## 1. Architecture & Boundaries

- **`@tuanmjnh/tm-chrome-ai`** has zero runtime dependencies and is safe to import in Node/Nitro SSR (`checkChromeLocalAIStatus()` returns `UNSUPPORTED` when outside Chrome).
- **`@tuanmjnh/tm-ai-client`** registers the keyless `chrome_local` preset (`family: 'chrome-local'`) in `AI_PROVIDERS` and routes `AIClient` requests through an injected `localRunner` from `@tuanmjnh/tm-chrome-ai/ai-client`.
- **Browser-only execution**: `LanguageModel` and `Translator` only exist in Chrome browser contexts (Web tab, Chrome Extension Side Panel, Options tab, or Offscreen Document). Never call `localRunner` from server-side Nitro routes.

## 2. Pre-flight Check & Downloader Flow

1. Call `checkChromeLocalAIStatus()` to inspect `overallStatus` (`READY | NEEDS_DOWNLOAD | DOWNLOADING | UNSUPPORTED`), component states (`languageModel`, `translatorViToEn`, `translatorEnToVi`), and `LanguageModel.params()`.
2. When `overallStatus === 'NEEDS_DOWNLOAD'`, trigger `downloadChromeLocalModels({ onProgress })` directly from a user click event (Chrome User Activation requirement).
3. In Chrome Extensions (MV3), use `downloadChromeLocalModelsFromExtension()` from `@tuanmjnh/tm-chrome-ai/extension` so ~4GB downloads are blocked in ephemeral Popups and directed to Side Panel / Options / Offscreen Document.

## 3. Multilingual Pipeline & Memory Lifecycle

- **Vietnamese (`vi`)**: Translates input `vi -> en` (`Translator`), prompts `LanguageModel` in English (`expectedOutputs: [{ type: 'text', languages: ['en'] }]`), then translates the complete English result `en -> vi` (`Translator`).
- **Direct languages (`en`, `ja`, `es`, `fr`, `de`)**: Calls `LanguageModel` directly without `Translator`, including chunk-by-chunk streaming (`promptStreaming()`).
- **Session pooling & cleanup**: Base sessions are pooled in `ChromeAISessionPool`, cloned per request via `session.clone()`, guarded against `QuotaExceededError` (auto-truncate + clean recreate), and destroyed on provider switch or `registerExtensionLifecycleCleanup()`.

## 4. Fallback to API-Key Providers

Use `createAIClientWithChromeLocalFallback({ localClient, fallbackClient, fallbackModel })` from `@tuanmjnh/tm-chrome-ai/ai-client` so requests automatically fall back to a configured cloud/API-key `AIClient` when `ChromeAIError.fallbackSuggested === true` (`unsupported`, `unavailable`, `needs-download`, `downloading`).
