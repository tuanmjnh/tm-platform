import assert from 'node:assert/strict'
import test from 'node:test'
import {
  CHROME_TASK_MODEL_CATALOG,
  ChromeAIModelNotReadyError,
  ChromeAIUnsupportedError,
  ChromeLocalAIAdapter,
  ChromeAISessionPool,
  checkSystemHealth,
  detectLanguage,
  ensureModelReady,
  extractJSON,
  generateText,
  proofread,
  rewrite,
  streamText,
  summarize,
  translateObject,
  write
} from '../dist/index.js'

function createFullMockRuntime(overrides = {}) {
  const destroyed = {
    lm: 0,
    translator: 0,
    detector: 0,
    summarizer: 0,
    writer: 0,
    rewriter: 0,
    proofreader: 0
  }

  const makeProgressMonitor = (values) => ({
    emit(monitor) {
      const listeners = []
      monitor?.({
        addEventListener(type, fn) {
          if (type === 'downloadprogress') listeners.push(fn)
        }
      })
      for (const loaded of values) {
        for (const fn of listeners) fn({ loaded })
      }
    }
  })

  const runtime = {
    LanguageModel: {
      availability: async () => overrides.lmAvailability ?? 'available',
      params: async () => ({ defaultTopK: 3, maxTopK: 128, defaultTemperature: 1, maxTemperature: 2 }),
      create: async ({ monitor } = {}) => {
        makeProgressMonitor([0.5, 1]).emit(monitor)
        const makeSession = () => ({
          inputUsage: 10,
          inputQuota: 4096,
          prompt: async (text, opts) => {
            if (overrides.onLmPrompt) return overrides.onLmPrompt(text, opts)
            return `LM:${text}`
          },
          promptStreaming: async function* (text) {
            if (overrides.lmStreamChunks) {
              for (const c of overrides.lmStreamChunks) yield c
              return
            }
            yield 'First sentence. '
            yield 'Second sentence.'
          },
          clone: async () => makeSession(),
          destroy: () => { destroyed.lm++ }
        })
        return makeSession()
      }
    },
    Translator: {
      availability: async () => overrides.translatorAvailability ?? 'available',
      create: async ({ sourceLanguage, targetLanguage, monitor }) => {
        makeProgressMonitor([0.4, 1]).emit(monitor)
        return {
          translate: async text => `[${sourceLanguage}->${targetLanguage}:${text}]`,
          destroy: () => { destroyed.translator++ }
        }
      }
    },
    LanguageDetector: {
      availability: async () => overrides.detectorAvailability ?? 'available',
      create: async ({ monitor } = {}) => {
        makeProgressMonitor([1]).emit(monitor)
        return {
          detect: async () => [{ detectedLanguage: 'vi', confidence: 0.99 }],
          destroy: () => { destroyed.detector++ }
        }
      }
    },
    Summarizer: {
      availability: async () => overrides.summarizerAvailability ?? 'available',
      create: async ({ monitor } = {}) => {
        makeProgressMonitor([0.3, 1]).emit(monitor)
        return {
          summarize: async (text, opts) => `SUM(${opts?.context || 'none'}):${text.slice(0, 20)}`,
          destroy: () => { destroyed.summarizer++ }
        }
      }
    },
    Writer: {
      availability: async () => overrides.writerAvailability ?? 'available',
      create: async ({ monitor } = {}) => {
        makeProgressMonitor([1]).emit(monitor)
        return {
          write: async (prompt) => `WRITTEN:${prompt}`,
          destroy: () => { destroyed.writer++ }
        }
      }
    },
    Rewriter: {
      availability: async () => overrides.rewriterAvailability ?? 'available',
      create: async ({ monitor } = {}) => {
        makeProgressMonitor([1]).emit(monitor)
        return {
          rewrite: async (text) => `REWRITTEN:${text}`,
          destroy: () => { destroyed.rewriter++ }
        }
      }
    },
    Proofreader: {
      availability: async () => overrides.proofreaderAvailability ?? 'available',
      create: async ({ monitor } = {}) => {
        makeProgressMonitor([0.6, 1]).emit(monitor)
        return {
          proofread: async (text) => ({
            correctedInput: text.replace('teh', 'the'),
            corrections: [{ startIndex: 0, endIndex: 3, correction: 'the' }]
          }),
          destroy: () => { destroyed.proofreader++ }
        }
      }
    }
  }

  return { runtime, destroyed }
}

test('checkSystemHealth inspects all 7 Chrome Built-in AI APIs and model catalog hints', async () => {
  const { runtime } = createFullMockRuntime({
    summarizerAvailability: 'downloadable',
    proofreaderAvailability: 'unavailable'
  })

  const report = await checkSystemHealth({ runtime })
  assert.equal(report.overallStatus, 'READY')
  assert.equal(report.canRunPromptOffline, true)
  assert.equal(report.supportsVietnamesePipeline, true)
  assert.equal(report.languageModelParams?.maxTopK, 128)

  assert.equal(report.tasks['language-model'].modelCategory, 'foundation')
  assert.equal(report.tasks.summarizer.modelCategory, 'small-expert')
  assert.equal(report.tasks.summarizer.needsDownload, true)
  assert.equal(CHROME_TASK_MODEL_CATALOG.summarizer.modelHint, 'summarizer_small_expert_model')
  assert.equal(CHROME_TASK_MODEL_CATALOG.proofreader.modelHint, 'proofreader_small_expert_model')
  assert.ok(report.readyTasks.includes('language-model'))
  assert.ok(report.downloadableTasks.includes('summarizer'))
  assert.ok(report.unavailableTasks.includes('proofreader'))
})

test('ensureModelReady downloads Small Expert Models with 0..100 progress and destroys temp instances', async () => {
  const { runtime, destroyed } = createFullMockRuntime({
    summarizerAvailability: 'downloadable',
    proofreaderAvailability: 'downloadable'
  })

  const sumPercents = []
  await ensureModelReady('summarizer', { runtime, type: 'tldr' }, p => sumPercents.push(p))
  assert.deepEqual(sumPercents, [30, 100, 100])
  assert.equal(destroyed.summarizer, 1)

  const prPercents = []
  await ensureModelReady('proofreader', { runtime }, p => prPercents.push(p))
  assert.deepEqual(prPercents, [60, 100, 100])
  assert.equal(destroyed.proofreader, 1)

  await assert.rejects(
    () => ensureModelReady('writer', { runtime: {} }),
    err => err instanceof ChromeAIUnsupportedError && err.taskType === 'writer'
  )
})

test('generateText and streamText (sentence mode) work for Vietnamese pipeline', async () => {
  const { runtime } = createFullMockRuntime()
  const pool = new ChromeAISessionPool({ runtime })

  const generated = await generateText('Xin chào thế giới', {
    runtime,
    sessionPool: pool,
    outputLanguage: 'vi'
  })
  assert.equal(generated.usedTranslationPipeline, true)
  assert.match(generated.content, /^\[en->vi:LM:\[vi->en:Xin chào thế giới\]\]$/)

  const chunks = []
  const streamed = await streamText(
    'Viết đoạn văn ngắn',
    { runtime, sessionPool: pool, outputLanguage: 'vi', viStreamMode: 'sentence' },
    (delta) => { if (delta) chunks.push(delta) }
  )

  assert.equal(chunks.length, 2)
  assert.match(chunks[0], /\[en->vi:First sentence\.\]/)
  assert.match(chunks[1], /\[en->vi:Second sentence\.\]/)
  assert.ok(streamed.includes('First sentence.'))

  pool.destroyAll()
})

test('extractJSON uses responseConstraint and falls back safely if rejected', async () => {
  let calls = 0
  const { runtime } = createFullMockRuntime({
    onLmPrompt: (_text, opts) => {
      calls++
      if (calls === 1 && opts?.responseConstraint) {
        throw new Error('responseConstraint not supported')
      }
      return '```json\n{"name":"Gemini Nano","offline":true}\n```'
    }
  })
  const pool = new ChromeAISessionPool({ runtime })

  const data = await extractJSON(
    'Gemini Nano runs offline on Chrome.',
    '{ "name": string, "offline": boolean }',
    {
      runtime,
      sessionPool: pool,
      responseSchema: { type: 'object', properties: { name: { type: 'string' } } }
    }
  )

  assert.equal(calls, 2)
  assert.deepEqual(data, { name: 'Gemini Nano', offline: true })
  pool.destroyAll()
})

test('translateObject recursively translates i18n JSON while preserving placeholders and empty strings', async () => {
  const { runtime } = createFullMockRuntime()
  const pool = new ChromeAISessionPool({ runtime })

  const source = {
    greeting: 'Xin chào {name}, bạn có {{count}} tin nhắn (%s)!',
    empty: '   ',
    nested: {
      items: ['Trang chủ', 42, false]
    }
  }

  const progressUpdates = []
  const translated = await translateObject(source, 'vi', 'en', p => progressUpdates.push(p), {
    runtime,
    sessionPool: pool
  })

  assert.equal(translated.empty, '   ')
  assert.equal(translated.nested.items[1], 42)
  assert.equal(translated.nested.items[2], false)
  assert.ok(translated.greeting.includes('{name}'))
  assert.ok(translated.greeting.includes('{{count}}'))
  assert.ok(translated.greeting.includes('%s'))
  assert.equal(progressUpdates.length, 2)
  assert.equal(progressUpdates[1].percent, 100)

  pool.destroyAll()
})

test('Small Expert task wrappers check availability, run tasks, and clean up instances', async () => {
  const { runtime, destroyed } = createFullMockRuntime()

  assert.equal(await summarize('Long article body', { runtime, context: 'blog' }), 'SUM(blog):Long article body')
  assert.equal(destroyed.summarizer, 1)

  assert.equal(await write('Draft an intro', { runtime }), 'WRITTEN:Draft an intro')
  assert.equal(destroyed.writer, 1)

  assert.equal(await rewrite('Hey there', { runtime, tone: 'more-formal' }), 'REWRITTEN:Hey there')
  assert.equal(destroyed.rewriter, 1)

  const proof = await proofread('teh quick fox', { runtime })
  assert.equal(proof.correctedInput, 'the quick fox')
  assert.equal(destroyed.proofreader, 1)

  const langs = await detectLanguage('Xin chào', { runtime })
  assert.equal(langs[0].detectedLanguage, 'vi')
  assert.equal(destroyed.detector, 1)

  const notReady = createFullMockRuntime({ summarizerAvailability: 'downloadable' })
  await assert.rejects(
    () => summarize('Test', { runtime: notReady.runtime }),
    err => err instanceof ChromeAIModelNotReadyError && err.taskType === 'summarizer'
  )
})

test('ChromeLocalAIAdapter exposes standard multi-provider interface with fallback', async () => {
  const { runtime } = createFullMockRuntime()
  const adapter = new ChromeLocalAIAdapter({ runtime })

  assert.equal(adapter.id, 'chrome-local')
  assert.equal(adapter.requiresApiKey, false)
  assert.equal(await adapter.isAvailable(), true)

  const health = await adapter.checkHealth({ runtime })
  assert.equal(health.overallStatus, 'READY')

  const reply = await adapter.chat([{ role: 'user', content: 'Hello' }], { outputLanguage: 'en' })
  assert.equal(reply.provider, 'chrome_local')
  assert.equal(reply.content, 'LM:Hello')

  const deltas = []
  const full = await adapter.streamChat(
    [{ role: 'user', content: 'Hello' }],
    { outputLanguage: 'en' },
    c => deltas.push(c.delta)
  )
  assert.equal(full, 'First sentence. Second sentence.')
  assert.deepEqual(deltas, ['First sentence. ', 'Second sentence.', ''])
  adapter.dispose()

  const unavailableAdapter = new ChromeLocalAIAdapter({
    runtime: {},
    fallback: {
      async chat() {
        return { content: 'cloud-ok', model: 'gpt-4o-mini', provider: 'openai', usage: null, latencyMs: 1 }
      },
      async *stream() {
        yield { delta: 'cloud', done: false }
        yield { delta: '', done: true }
      }
    }
  })
  const fb = await unavailableAdapter.chat([{ role: 'user', content: 'Hi' }])
  assert.equal(fb.content, 'cloud-ok')
  assert.equal(fb.provider, 'openai')
})
