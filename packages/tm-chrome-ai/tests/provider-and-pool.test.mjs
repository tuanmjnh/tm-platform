import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ChromeAIError,
  ChromeAISessionPool,
  createChromeLocalProvider
} from '../dist/index.js'

function createMockRuntime(overrides = {}) {
  let lmCreates = 0
  let lmClones = 0
  let lmDestroys = 0
  let translatorCreates = 0
  let translatorDestroys = 0
  const calls = []

  const runtime = {
    Translator: {
      availability: async () => overrides.translatorAvailability ?? 'available',
      create: async ({ sourceLanguage, targetLanguage }) => {
        translatorCreates++
        return {
          translate: async (text) => {
            calls.push({ api: 'translate', sourceLanguage, targetLanguage, text })
            if (sourceLanguage === 'vi' && targetLanguage === 'en') {
              return `[EN:${text}]`
            }
            if (sourceLanguage === 'en' && targetLanguage === 'vi') {
              return `[VI:${text}]`
            }
            return text
          },
          destroy: () => { translatorDestroys++ }
        }
      }
    },
    LanguageModel: {
      availability: async (opts) => {
        calls.push({ api: 'lm.availability', opts })
        return overrides.lmAvailability ?? 'available'
      },
      params: async () => ({
        defaultTopK: 3,
        maxTopK: 128,
        defaultTemperature: 1,
        maxTemperature: 2
      }),
      create: async (createOpts) => {
        lmCreates++
        calls.push({ api: 'lm.create', createOpts })
        const makeSession = (isClone) => ({
          inputUsage: overrides.inputUsage ?? 100,
          inputQuota: overrides.inputQuota ?? 2000,
          measureInputUsage: overrides.measureInputUsage,
          prompt: async (text, promptOpts) => {
            calls.push({ api: 'lm.prompt', isClone, text, promptOpts })
            if (overrides.onPrompt) return overrides.onPrompt(text, promptOpts)
            return `Answer(${text})`
          },
          promptStreaming: async function* (text) {
            calls.push({ api: 'lm.promptStreaming', isClone, text })
            if (overrides.streamChunks) {
              for (const chunk of overrides.streamChunks) yield chunk
              return
            }
            yield 'Hello '
            yield 'Nano'
          },
          clone: async () => {
            lmClones++
            return makeSession(true)
          },
          destroy: () => { lmDestroys++ }
        })
        return makeSession(false)
      }
    }
  }

  return {
    runtime,
    calls,
    counters: () => ({ lmCreates, lmClones, lmDestroys, translatorCreates, translatorDestroys })
  }
}

test('Vietnamese 2-API pipeline translates vi -> en -> LanguageModel(en) -> vi', async () => {
  const mock = createMockRuntime()
  const pool = new ChromeAISessionPool({ runtime: mock.runtime })
  const provider = createChromeLocalProvider({
    runtime: mock.runtime,
    sessionPool: pool,
    defaultSystemPrompt: 'Bạn là trợ lý viết bài'
  })

  const phases = []
  const result = await provider.prompt('Viết tiêu đề quảng cáo ngắn', {
    outputLanguage: 'vi',
    onPhase: p => phases.push(p)
  })

  assert.equal(result.usedTranslationPipeline, true)
  assert.equal(result.outputLanguage, 'vi')
  assert.equal(result.content, '[VI:Answer([EN:Viết tiêu đề quảng cáo ngắn])]')
  assert.deepEqual(phases, ['checking', 'translating-input', 'generating', 'translating-output'])

  const lmCreate = mock.calls.find(c => c.api === 'lm.create')
  assert.deepEqual(lmCreate.createOpts.expectedOutputs, [{ type: 'text', languages: ['en'] }])
  assert.equal(lmCreate.createOpts.initialPrompts[0].content, '[EN:Bạn là trợ lý viết bài]')
  assert.equal(mock.counters().lmClones, 1)
  assert.equal(mock.counters().lmDestroys, 1) // clone destroyed immediately, base kept in pool

  provider.destroy()
  assert.equal(mock.counters().lmDestroys, 2)
  assert.equal(mock.counters().translatorDestroys, 2)
})

test('Direct languages (en, ja, es, fr, de) bypass Translator and stream deltas directly', async () => {
  const mock = createMockRuntime()
  const pool = new ChromeAISessionPool({ runtime: mock.runtime })
  const provider = createChromeLocalProvider({ runtime: mock.runtime, sessionPool: pool })

  const chunks = []
  for await (const chunk of provider.promptStreaming('Write a haiku', { outputLanguage: 'ja' })) {
    chunks.push(chunk)
  }

  assert.equal(mock.counters().translatorCreates, 0)
  assert.deepEqual(
    chunks.map(c => c.delta),
    ['Hello ', 'Nano', '']
  )
  assert.equal(chunks[2].done, true)
  assert.equal(chunks[2].usedTranslationPipeline, false)

  provider.destroy()
})

test('Session pooling reuses base session and clones for variants without reloading weights', async () => {
  const mock = createMockRuntime()
  const pool = new ChromeAISessionPool({ runtime: mock.runtime })
  const provider = createChromeLocalProvider({
    runtime: mock.runtime,
    sessionPool: pool,
    defaultSystemPrompt: 'You are a concise copywriter'
  })

  const variants = await provider.generateVariants(['Variant A', 'Variant B', 'Variant C'], {
    outputLanguage: 'en'
  })

  assert.equal(variants.length, 3)
  assert.equal(mock.counters().lmCreates, 1)
  assert.equal(mock.counters().lmClones, 3)
  assert.equal(mock.counters().lmDestroys, 3)

  provider.destroy()
  assert.equal(mock.counters().lmDestroys, 4)
})

test('AbortSignal stops streaming mid-way', async () => {
  const mock = createMockRuntime({ streamChunks: ['Part 1', 'Part 2', 'Part 3'] })
  const pool = new ChromeAISessionPool({ runtime: mock.runtime })
  const provider = createChromeLocalProvider({ runtime: mock.runtime, sessionPool: pool })
  const controller = new AbortController()

  const received = []
  await assert.rejects(
    async () => {
      for await (const chunk of provider.promptStreaming('Stream this', {
        outputLanguage: 'en',
        signal: controller.signal
      })) {
        received.push(chunk.delta)
        controller.abort()
      }
    },
    err => err instanceof ChromeAIError && err.code === 'chrome-ai.aborted'
  )

  assert.deepEqual(received, ['Part 1'])
  provider.destroy()
})

test('QuotaExceededError triggers clean session recreate, prompt truncation, and retry', async () => {
  let attempt = 0
  const mock = createMockRuntime({
    onPrompt: (text) => {
      attempt++
      if (attempt === 1) {
        const err = new Error('QuotaExceededError: input too large')
        err.name = 'QuotaExceededError'
        throw err
      }
      return `Recovered(${text.length})`
    }
  })
  const pool = new ChromeAISessionPool({ runtime: mock.runtime })
  const provider = createChromeLocalProvider({ runtime: mock.runtime, sessionPool: pool })

  const longPrompt = 'A'.repeat(1000)
  const result = await provider.prompt(longPrompt, { outputLanguage: 'en' })

  assert.equal(attempt, 2)
  assert.equal(result.truncatedInput, true)
  assert.match(result.content, /^Recovered\(/)
  assert.equal(mock.counters().lmCreates, 2)

  provider.destroy()
})

test('Unavailable model throws ChromeAIError with fallbackSuggested = true', async () => {
  const mock = createMockRuntime({ lmAvailability: 'unavailable' })
  const pool = new ChromeAISessionPool({ runtime: mock.runtime })
  const provider = createChromeLocalProvider({ runtime: mock.runtime, sessionPool: pool })

  await assert.rejects(
    () => provider.prompt('Hello', { outputLanguage: 'en' }),
    err => err instanceof ChromeAIError && err.code === 'chrome-ai.unavailable' && err.fallbackSuggested === true
  )
})
