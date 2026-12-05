# `@tuanmjnh/tm-chrome-ai`

Framework-agnostic TypeScript library for the full **Chrome Built-in AI** ecosystem — supporting Gemini Nano (`LanguageModel`), `Translator`, `LanguageDetector`, `Summarizer` (`summarizer_small_expert_model`), `Writer` & `Rewriter` (`laya_en_wint8 / laya_ml_wint8`), and `Proofreader` (`proofreader_small_expert_model`).

Built for **Web Apps (React, Vue, Nuxt, Next.js)** and **Chrome Extensions (Manifest V3)** with zero runtime dependencies, SSR-safe imports, English default copy, and structured `CHROME_AI_ERROR_CODES` for custom localization in host apps.

## Installation

```bash
pnpm add @tuanmjnh/tm-chrome-ai
# Optional when integrating with @tuanmjnh/tm-ai-client:
pnpm add @tuanmjnh/tm-ai-client
```

---

## Chrome Built-in AI Model Catalog & Selection Guide

| Chrome Internal Model | Web API | Estimated Size | Purpose & When to Use |
|---|---|---|---|
| `nano_v3_cpu_model` (Gemini Nano) | `LanguageModel` (Prompt API) | `~4 GB` | **General-purpose brain:** Open-ended chat, ideation, post drafting, classification, and structured JSON extraction (`extractJSON`). Heaviest RAM/VRAM footprint. |
| `summarizer_small_expert_model` | `Summarizer` | `~30-80 MB` | **Fast summarization expert:** Summarizes long articles, web pages, emails, or comments into `key-points`, `tldr`, `teaser`, or `headline`. Prefer this over 4 GB `LanguageModel` for summarization. |
| `proofreader_small_expert_model` | `Proofreader` | `~30-80 MB` | **Proofreading expert:** Fixes spelling, grammar, and punctuation in text inputs while preserving the author's original voice. |
| `laya_en_wint8` & `laya_ml_wint8` | `Writer` & `Rewriter` | `~100-300 MB` | **Writing & editing LoRA adapters:** `en` is tuned for English, `ml` (Multilingual) for multiple languages. Use for fast drafting (`writeDraft`) or tone/length editing (`rewriteText`). |
| Translation packs (`TranslateKit`) | `Translator` & `LanguageDetector` | `~30-50 MB / pair` | **Translation & language detection expert:** Bidirectional on-device translation (strong Vietnamese `vi <-> en` support), i18n JSON localization (`translateJSON`), and language identification (`detectLanguage`). |
| `gemma4_cpu_model` | Chrome Internal System | `~4 GB` | **System-reserved next-gen model:** Used internally by Chrome browser features (anti-scam protection, smart history). No public Web or Extension API is exposed yet. |

### Practical Task Mapping
- **News reader / content digest extension:** Use `summarizeText` / `summarizeStreaming` (`Summarizer`, tens of MB).
- **Multilingual app / i18n JSON localization:** Use `detectLanguage`, `translateText`, `translateJSON` (`Translator`).
- **Text editor / email composer:** Use `proofreadText` (`Proofreader`) and `rewriteText` (`Rewriter`).
- **Writing assistant / chatbot / structured parsing:** Use `writeDraft` (`Writer`) + `generateText` / `streamText` / `extractJSON` (`LanguageModel`).
- **Automatic optimal model selection + fallback:** Use `smartRouter` (`TaskDispatcher`).

---

## 1. Check All Models & Selective Download (`getAllModelsStatus`, `downloadModelById`)

```ts
import { getAllModelsStatus, downloadModelById } from '@tuanmjnh/tm-chrome-ai'

const report = await getAllModelsStatus()
console.table(report.models.map(m => ({
  id: m.id,
  model: m.internalModelName,
  size: m.estimatedSize,
  status: m.status,
  purpose: m.purpose
})))

// Download only the lightweight Summarizer (~30-80MB) without downloading 4GB Gemini Nano:
await downloadModelById('summarizer', { type: 'tldr' }, (percent) => {
  console.log(`Summarizer download: ${percent}%`)
})
```

---

## 2. Smart Task Routing (`smartRouter` / `TaskDispatcher`)

Automatically selects the lightest model per task and falls back to `LanguageModel` when a Small Expert Model is unavailable:

```ts
import { smartRouter } from '@tuanmjnh/tm-chrome-ai'

// 1. Translation -> uses Translator directly (never calls Gemini Nano)
const tr = await smartRouter.translate('Hello world', 'en', 'vi')

// 2. Summarization -> prefers Summarizer, falls back to LanguageModel if unavailable
const sum = await smartRouter.summarize(articleBody, { type: 'key-points', length: 'short' })
console.log(sum.apiUsed, sum.modelUsed, sum.fallbackUsed)

// 3. Proofreading -> prefers Proofreader, falls back to LanguageModel
const checked = await smartRouter.proofread('I has a apple.')

// 4. Rewriting -> prefers Rewriter, falls back to LanguageModel
const formal = await smartRouter.rewrite('hey send me that asap', 'more-formal')
```

---

## 3. Chat, Vietnamese `vi <-> en` Pipeline, Streaming & Session Reuse

`LanguageModel` natively optimizes output for `en`, `ja`, `es`, `fr`, and `de`.
When `outputLanguage === 'vi'` (or Vietnamese is auto-detected), `generateText` and `streamText` automatically run `vi -> en -> LanguageModel -> en -> vi`.
Base sessions are pooled in `defaultChromeAISessionPool` and cloned per request (`session.clone()`), so repeated regenerations reuse loaded weights without leaking context quota.

```ts
import { generateText, streamText, disposeAll } from '@tuanmjnh/tm-chrome-ai'

const res = await generateText('Write 3 short headlines about offline AI', {
  outputLanguage: 'vi',
  systemPrompt: 'You are a concise marketing copywriter.'
})

// Stream incremental chunks
await streamText(
  'Explain the benefits of on-device Gemini Nano.',
  { outputLanguage: 'vi', viStreamMode: 'sentence' },
  (delta) => console.log('chunk:', delta)
)

// Release all pooled sessions when leaving the page or closing Side Panel
disposeAll()
```

---

## 4. Translation, Language Detection & i18n JSON (`translateText`, `translateJSON`, `detectLanguage`)

```ts
import { detectLanguage, translateText, translateJSON } from '@tuanmjnh/tm-chrome-ai'

const langs = await detectLanguage('Xin chao Viet Nam')
const enText = await translateText('Xin chao ban moi', 'vi', 'en')

// Recursively translates strings, preserving {name}, {{count}}, %s placeholders and skipping empty strings
const viMessages = await translateJSON(
  {
    welcome: 'Hello {name}, you have {{count}} unread messages.',
    empty: '',
    nav: { home: 'Home', settings: 'Settings' }
  },
  'en',
  'vi',
  (p) => console.log(`${p.percent}% (${p.path})`)
)
```

---

## 5. Summarizer, Writer, Rewriter, Proofreader & JSON Extraction

```ts
import {
  summarizeText,
  summarizeStreaming,
  writeDraft,
  rewriteText,
  proofreadText,
  extractJSON
} from '@tuanmjnh/tm-chrome-ai'

const summary = await summarizeText(longArticle, { type: 'key-points', format: 'markdown', length: 'short' })
for await (const chunk of summarizeStreaming(longArticle, { type: 'tldr' })) {
  process.stdout.write(chunk)
}

const draft = await writeDraft('Launch announcement for offline AI', { tone: 'neutral', length: 'medium' })
const rewritten = await rewriteText('Hey, send that file now!', { tone: 'more-formal' })
const proof = await proofreadText('She dont like coffee.')

interface ContactInfo { name: string; email: string }
const contact = await extractJSON<ContactInfo>(
  'Contact Minh via minh@example.com for pricing.',
  '{ "name": string, "email": string }',
  {
    responseSchema: {
      type: 'object',
      properties: { name: { type: 'string' }, email: { type: 'string' } },
      required: ['name', 'email']
    }
  }
)
```

---

## 6. Multi-Provider Adapter & Error Codes (`CHROME_AI_ERROR_CODES`)

Every `ChromeAIError` exposes a stable `code` from `CHROME_AI_ERROR_CODES` (plus optional `messageParams`) so your app can map error codes to custom UI messages:

```ts
import {
  ChromeLocalAIAdapter,
  ChromeAIError,
  CHROME_AI_ERROR_CODES
} from '@tuanmjnh/tm-chrome-ai'
import { AIClient } from '@tuanmjnh/tm-ai-client'

const cloudFallback = new AIClient({
  endpoint: { provider: 'openai', baseUrl: 'https://api.openai.com/v1', apiKey: '...' }
})

const adapter = new ChromeLocalAIAdapter({
  defaultOutputLanguage: 'vi',
  fallback: cloudFallback,
  fallbackModel: 'gpt-4o-mini'
})

try {
  const reply = await adapter.chat([{ role: 'user', content: 'Summarize WebGPU benefits' }])
  console.log(reply.content)
} catch (err) {
  if (err instanceof ChromeAIError) {
    switch (err.code) {
      case CHROME_AI_ERROR_CODES.UNSUPPORTED:
      case CHROME_AI_ERROR_CODES.UNAVAILABLE:
        // Prompt user to switch to a cloud API-key provider
        break
      case CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD:
        // Prompt user to trigger downloadModelById()
        break
      case CHROME_AI_ERROR_CODES.QUOTA_EXCEEDED:
        // Input exceeded context window
        break
    }
  }
}
```

---

## 7. Web App & Chrome Extension (Manifest V3) Notes

- **Web Apps (React, Vue, Nuxt, Next.js):** Safe to import in SSR (Node/Nitro) — outside Chrome, `checkSystemHealth()` / `getAllModelsStatus()` returns `UNSUPPORTED` without throwing.
- **Chrome Extensions (Manifest V3):**
  - **Never download ~4 GB models or run long generation inside an Extension Popup:** clicking outside closes the Popup immediately, cancelling `monitor` progress and destroying the active session. Run downloads and inference in a **Side Panel**, **Options page**, or **Offscreen Document**.
  - Use `@tuanmjnh/tm-chrome-ai/extension` (`downloadChromeLocalModelsFromExtension`, `assertSafeLongRunningSurface`, `createChromeStorageAIConfigStore`, `registerExtensionLifecycleCleanup`) to enforce safe MV3 surfaces, persist provider configs in `chrome.storage.local`, and destroy pooled sessions on `pagehide` / `onSuspend`.
