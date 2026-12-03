# `@tuanmjnh/tm-chrome-ai`

Chrome Built-in AI (`LanguageModel` / Gemini Nano + `Translator`) management, pre-flight health check, downloader, session pooling, multilingual `vi <-> en` pipeline, and Chrome Extension MV3 helpers for TM Platform apps and extensions.

- Zero runtime dependencies; safe to import in Node/Nitro SSR (returns `UNSUPPORTED` outside Chrome).
- Built-in global TypeScript declarations for `LanguageModel`, `Translator`, `DownloadProgressEvent`, `inputUsage`, and `inputQuota`.

## Installation

```bash
pnpm add @tuanmjnh/tm-chrome-ai
# Optional when integrating with AIClient:
pnpm add @tuanmjnh/tm-ai-client
```

## Entrypoints

| Subpath | Purpose |
|---|---|
| `@tuanmjnh/tm-chrome-ai` | `checkChromeLocalAIStatus`, `downloadChromeLocalModels`, `ChromeLocalProvider`, `ChromeAISessionPool`, `ChromeAIError`, TypeScript definitions |
| `@tuanmjnh/tm-chrome-ai/ai-client` | `ChromeLocalAIClient`, `createChromeLocalAIClient`, `createAIClientWithChromeLocalFallback` (compatible with `@tuanmjnh/tm-ai-client`) |
| `@tuanmjnh/tm-chrome-ai/extension` | `detectExtensionSurface`, `assertSafeLongRunningSurface`, `downloadChromeLocalModelsFromExtension`, `createChromeStorageAIConfigStore`, `registerExtensionLifecycleCleanup` |

## 1. Pre-flight Status Check & Model Downloader

```ts
import {
  checkChromeLocalAIStatus,
  downloadChromeLocalModels
} from '@tuanmjnh/tm-chrome-ai'

const status = await checkChromeLocalAIStatus()
// status.overallStatus: 'READY' | 'NEEDS_DOWNLOAD' | 'DOWNLOADING' | 'UNSUPPORTED'
// status.components: { languageModel, translatorViToEn, translatorEnToVi }
// status.params: { defaultTopK, maxTopK, defaultTemperature, maxTemperature } | null

if (status.overallStatus === 'NEEDS_DOWNLOAD') {
  // Call inside a user click handler to satisfy Chrome's User Activation rule.
  // Downloads vi->en, en->vi Translator packs and Gemini Nano (~4GB), then
  // immediately calls .destroy() on temporary sessions to free RAM/VRAM.
  const updated = await downloadChromeLocalModels({
    onProgress: (p) => {
      console.log(p.stage, `${p.percent}%`, `overall: ${p.overallPercent}%`)
    }
  })
  console.log(updated.overallStatus) // 'READY'
}
```

## 2. Inference, Multilingual Pipeline (`vi <-> en`) & Streaming

`LanguageModel` natively optimizes output for `en`, `ja`, `es`, `fr`, and `de`.
When `outputLanguage: 'vi'` (or Vietnamese text is detected with `autoDetectVietnamese: true`), `ChromeLocalProvider` automatically executes a 2-API pipeline:

1. Translate input `vi -> en` using `Translator`.
2. Generate in `LanguageModel` with `expectedOutputs: [{ type: 'text', languages: ['en'] }]`.
3. Translate completed output `en -> vi` using `Translator`.

For `en | ja | es | fr | de`, `LanguageModel` is called directly without `Translator`.

```ts
import { createChromeLocalProvider } from '@tuanmjnh/tm-chrome-ai'

const provider = createChromeLocalProvider({
  defaultSystemPrompt: 'You are a concise assistant.',
  defaultOutputLanguage: 'vi'
})

// Single-shot
const res = await provider.prompt('Viết 3 tiêu đề ngắn cho bài viết về AI offline')
console.log(res.content)

// Streaming + AbortSignal
const controller = new AbortController()
for await (const chunk of provider.promptStreaming('Write a short haiku', {
  outputLanguage: 'en',
  signal: controller.signal
})) {
  if (!chunk.done) process.stdout.write(chunk.delta)
}

// Multi-variant generation reusing pooled weights via session.clone()
const variants = await provider.generateVariants(['Angle 1', 'Angle 2', 'Angle 3'], {
  outputLanguage: 'en'
})

// Free pooled sessions and translators when changing provider or unmounting
provider.destroy()
```

### Session Lifecycle & Context Window Guard

- Base sessions are cached in `ChromeAISessionPool` keyed by `systemPrompt`, `initialPrompts`, `temperature`, `topK`, and I/O languages.
- Each prompt clones the base session (`await base.clone()`), runs against the clone, and destroys the clone in `finally`.
- `fitPromptToSessionQuota()` checks `inputUsage` / `inputQuota` (and `measureInputUsage` when available) before prompting. On `QuotaExceededError`, the provider recreates a clean session, truncates input, and retries once.

## 3. Integrating with `@tuanmjnh/tm-ai-client` & Fallback

```ts
import { AIClient } from '@tuanmjnh/tm-ai-client'
import {
  createChromeLocalAIClient,
  createAIClientWithChromeLocalFallback
} from '@tuanmjnh/tm-chrome-ai/ai-client'

const localClient = createChromeLocalAIClient({ defaultOutputLanguage: 'vi' })
const cloudClient = new AIClient({
  endpoint: { provider: 'openai', baseUrl: 'https://api.openai.com/v1', apiKey: '...' }
})

// Option A: Pass as localRunner inside AIClient
const unified = new AIClient({
  endpoint: { provider: 'chrome_local', baseUrl: '', mode: 'local' },
  localRunner: localClient
})

// Option B: Automatic fallback to API-key provider when unsupported/unavailable
const withFallback = createAIClientWithChromeLocalFallback({
  localClient,
  fallbackClient: cloudClient,
  fallbackModel: 'gpt-4o-mini',
  onFallback: (reason) => console.warn('Falling back to cloud AI:', reason)
})
```

## 4. Chrome Extension (Manifest V3) Helpers

```ts
import {
  assertSafeLongRunningSurface,
  createChromeStorageAIConfigStore,
  downloadChromeLocalModelsFromExtension,
  registerExtensionLifecycleCleanup
} from '@tuanmjnh/tm-chrome-ai/extension'

// Auto-destroy pooled sessions on pagehide / beforeunload / chrome.runtime.onSuspend
const stopLifecycle = registerExtensionLifecycleCleanup()

// Blocks 4GB download or long generation inside Popup / Service Worker,
// guiding the user to Side Panel, Options, or Offscreen Document.
assertSafeLongRunningSurface('generate')
await downloadChromeLocalModelsFromExtension({
  onProgress: p => console.log(p.stage, p.overallPercent)
})

// AIConfigStore-compatible persistence on chrome.storage.local / sync
const store = createChromeStorageAIConfigStore(chrome.storage.local, 'ext-user-1')
```
