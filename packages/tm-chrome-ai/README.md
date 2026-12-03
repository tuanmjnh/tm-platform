# `@tuanmjnh/tm-chrome-ai`

Framework-agnostic TypeScript library for **Chrome Built-in AI** — supporting Gemini Nano (`LanguageModel`), `Translator`, `LanguageDetector`, `Summarizer` (`summarizer_small_expert_model`), `Writer`, `Rewriter`, and `Proofreader` (`proofreader_small_expert_model`).

Works across **Web Apps (React, Vue, Nuxt, Next.js)** and **Chrome Extensions (Manifest V3)** with zero runtime dependencies and SSR-safe imports.

## Installation

```bash
pnpm add @tuanmjnh/tm-chrome-ai
# Optional when integrating with @tuanmjnh/tm-ai-client:
pnpm add @tuanmjnh/tm-ai-client
```

## Entrypoints

| Subpath | Contents |
|---|---|
| `@tuanmjnh/tm-chrome-ai` | `checkSystemHealth`, `ensureModelReady`, `checkChromeLocalAIStatus`, `downloadChromeLocalModels`, `ChromeAISessionPool`, `disposeAll`, `generateText`, `streamText`, `extractJSON`, `translateObject`, `summarize`, `write`, `rewrite`, `proofread`, `detectLanguage`, `ChromeLocalProvider`, `ChromeLocalAIAdapter`, custom error classes, Web API TypeScript definitions |
| `@tuanmjnh/tm-chrome-ai/ai-client` | `ChromeLocalAIClient`, `createChromeLocalAIClient`, `createAIClientWithChromeLocalFallback` (compatible with `@tuanmjnh/tm-ai-client`) |
| `@tuanmjnh/tm-chrome-ai/extension` | `detectExtensionSurface`, `assertSafeLongRunningSurface`, `downloadChromeLocalModelsFromExtension`, `createChromeStorageAIConfigStore`, `registerExtensionLifecycleCleanup` |

---

## 1. Pre-flight Check & Downloading Models (Foundation + Small Expert Models)

Chrome manages both the ~4GB foundation model (Gemini Nano / `nano_v3` / `gemma4`) and lightweight **Small Expert Models** (`summarizer_small_expert_model`, `proofreader_small_expert_model`, `Translator`, `LanguageDetector`, `Writer`, `Rewriter`).

```ts
import { checkSystemHealth, ensureModelReady } from '@tuanmjnh/tm-chrome-ai'

const health = await checkSystemHealth()
console.log(health.overallStatus) // 'READY' | 'NEEDS_DOWNLOAD' | 'DOWNLOADING' | 'UNSUPPORTED'
console.log(health.tasks.summarizer) // { availability, modelCategory: 'small-expert', modelHint: 'summarizer_small_expert_model', ... }

// Trigger inside a user click event (User Activation requirement):
await ensureModelReady('language-model', {}, (percent) => {
  console.log(`Downloading Gemini Nano: ${percent}%`)
})

await ensureModelReady('summarizer', { type: 'tldr', length: 'short' }, (percent) => {
  console.log(`Downloading Summarizer: ${percent}%`)
})
```

---

## 2. Chat / Content Generation in Vietnamese (`vi <-> en` Pipeline)

`LanguageModel` natively optimizes output for `en`, `ja`, `es`, `fr`, and `de`.
When `outputLanguage === 'vi'` (or Vietnamese is auto-detected), `generateText` and `streamText` automatically translate `vi -> en`, run `LanguageModel` in English, and translate `en -> vi` back to Vietnamese.

```ts
import { generateText, streamText, disposeAll } from '@tuanmjnh/tm-chrome-ai'

const res = await generateText('Viết 3 tiêu đề hấp dẫn cho bài viết về AI chạy offline', {
  outputLanguage: 'vi',
  systemPrompt: 'You are a concise marketing copywriter.'
})
console.log(res.content)

// Streaming with sentence-level Vietnamese translation
await streamText(
  'Giải thích ngắn gọn lợi ích của Gemini Nano trên trình duyệt.',
  { outputLanguage: 'vi', viStreamMode: 'sentence' },
  (delta) => console.log('chunk:', delta)
)

// Clean up all pooled sessions when leaving the page / closing Side Panel
disposeAll()
```

---

## 3. Structured JSON Extraction (`extractJSON`)

```ts
import { extractJSON } from '@tuanmjnh/tm-chrome-ai'

interface ContactInfo {
  name: string
  email: string
}

const info = await extractJSON<ContactInfo>(
  'Liên hệ Minh qua email minh@example.com để nhận báo giá.',
  '{ "name": string, "email": string }',
  {
    responseSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' }
      },
      required: ['name', 'email']
    }
  }
)
```

---

## 4. Recursive i18n JSON Translation (`translateObject`)

Preserves interpolation placeholders (`{name}`, `{{count}}`, `${val}`, `%s`) and skips empty strings / non-string primitives:

```ts
import { translateObject } from '@tuanmjnh/tm-chrome-ai'

const enMessages = {
  welcome: 'Hello {name}, you have {{count}} unread items.',
  nav: { home: 'Home', settings: 'Settings' }
}

const viMessages = await translateObject(enMessages, 'en', 'vi', (p) => {
  console.log(`${p.percent}% (${p.path})`)
})
```

---

## 5. Summarizer, Proofreader, Writer, Rewriter & LanguageDetector

```ts
import {
  summarize,
  proofread,
  write,
  rewrite,
  detectLanguage
} from '@tuanmjnh/tm-chrome-ai'

const tldr = await summarize(longArticle, { type: 'tldr', length: 'short' })
const checked = await proofread('I has a apple.')
const draft = await write('Announcement about offline AI support', { tone: 'neutral' })
const formal = await rewrite('Hey, send me that file ASAP!', 'more-formal')
const detected = await detectLanguage('Xin chào Việt Nam')
```

---

## 6. Multi-Provider Adapter & Fallback (`ChromeLocalAIAdapter`)

```ts
import { ChromeLocalAIAdapter } from '@tuanmjnh/tm-chrome-ai'
import { AIClient } from '@tuanmjnh/tm-ai-client'

const cloudFallback = new AIClient({
  endpoint: { provider: 'openai', baseUrl: 'https://api.openai.com/v1', apiKey: '...' }
})

const adapter = new ChromeLocalAIAdapter({
  defaultOutputLanguage: 'vi',
  fallback: cloudFallback,
  fallbackModel: 'gpt-4o-mini'
})

const reply = await adapter.chat([{ role: 'user', content: 'Tóm tắt 3 ý về WebGPU' }])
```

---

## 7. Chrome Extension (Manifest V3) Notes

- **Never download ~4GB models or run long generation inside an Extension Popup**: clicking outside closes the Popup, cancelling `monitor` progress and destroying the active session. Run downloads and inference in a **Side Panel**, **Options page**, or **Offscreen Document**.
- Use `@tuanmjnh/tm-chrome-ai/extension` helpers (`downloadChromeLocalModelsFromExtension`, `assertSafeLongRunningSurface`, `createChromeStorageAIConfigStore`, `registerExtensionLifecycleCleanup`) to enforce safe MV3 surfaces, persist provider configs in `chrome.storage.local`, and destroy VRAM sessions on `pagehide` / `onSuspend`.
