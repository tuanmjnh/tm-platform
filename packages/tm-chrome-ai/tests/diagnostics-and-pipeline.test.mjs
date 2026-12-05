import assert from 'node:assert/strict'
import test from 'node:test'
import {
  CHROME_AI_ERROR_CODES,
  CHROME_SYSTEM_RESERVED_MODELS,
  CHROME_TASK_MODEL_CATALOG,
  ChromeAIModelNotReadyError,
  ChromeAIUnsupportedError,
  ChromeAISessionPool,
  ChromeLocalAIAdapter,
  TaskDispatcher,
  checkSystemHealth,
  detectLanguage,
  downloadModelById,
  ensureModelReady,
  extractJSON,
  generateText,
  getAllModelsStatus,
  proofreadText,
  rewriteStreaming,
  rewriteText,
  streamText,
  summarizeStreaming,
  summarizeText,
  translateJSON,
  translateText,
  writeDraft,
  writeStreaming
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
          promptStreaming: async function* () {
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
          summarizeStreaming: async function* (text) {
            yield `SUM_STREAM_1:${text.slice(0, 5)}|`
            yield 'SUM_STREAM_2'
          },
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
          writeStreaming: async function* (prompt) {
            yield `WRITE_1:${prompt}|`
            yield 'WRITE_2'
          },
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
          rewriteStreaming: async function* (text) {
            yield `REWRITE_1:${text}|`
            yield 'REWRITE_2'
          },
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

test('CHROME_AI_ERROR_CODES exposes stable constants and English error messages', () => {
  assert.equal(CHROME_AI_ERROR_CODES.UNSUPPORTED, 'chrome-ai.unsupported')
  assert.equal(CHROME_AI_ERROR_CODES.UNAVAILABLE, 'chrome-ai.unavailable')
  assert.equal(CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD, 'chrome-ai.needs-download')
  assert.equal(CHROME_AI_ERROR_CODES.QUOTA_EXCEEDED, 'chrome-ai.quota-exceeded')

  const err = new ChromeAIUnsupportedError('Browser missing API', { taskType: 'summarizer' })
  assert.equal(err.code, CHROME_AI_ERROR_CODES.UNSUPPORTED)
  assert.equal(err.toJSON().code, 'chrome-ai.unsupported')
})

test('checkSystemHealth and getAllModelsStatus inspect all 7 APIs plus gemma4_cpu_model', async () => {
  const { runtime } = createFullMockRuntime({
    summarizerAvailability: 'downloadable',
    proofreaderAvailability: 'unavailable'
  })

  const health = await checkSystemHealth({ runtime })
  assert.equal(health.overallStatus, 'READY')
  assert.equal(health.tasks['language-model'].internalModelName, 'nano_v3_cpu_model')
  assert.equal(health.tasks.summarizer.internalModelName, 'summarizer_small_expert_model')
  assert.equal(health.tasks.proofreader.internalModelName, 'proofreader_small_expert_model')
  assert.equal(CHROME_TASK_MODEL_CATALOG.writer.internalModelName, 'laya_en_wint8 / laya_ml_wint8')
  assert.equal(CHROME_SYSTEM_RESERVED_MODELS[0].id, 'gemma4_cpu_model')

  const all = await getAllModelsStatus({ runtime })
  assert.equal(all.models.length, 7)
  assert.equal(all.byId.summarizer.needsDownload, true)
  assert.equal(all.byId.proofreader.status, 'unavailable')
  assert.equal(all.systemModels[0].publicApiAvailable, false)
})

test('downloadModelById and ensureModelReady download single lightweight models and destroy temp instances', async () => {
  let sumStatus = 'downloadable'
  const { runtime, destroyed } = createFullMockRuntime({
    lmAvailability: 'downloadable',
    proofreaderAvailability: 'downloadable'
  })
  runtime.Summarizer.availability = async () => sumStatus
  const origCreate = runtime.Summarizer.create
  runtime.Summarizer.create = async (opts) => {
    sumStatus = 'available'
    return origCreate(opts)
  }

  const percents = []
  const entry = await downloadModelById('summarizer', { runtime, type: 'tldr' }, p => percents.push(p))
  assert.deepEqual(percents, [30, 100, 100])
  assert.equal(entry.status, 'available')
  assert.equal(destroyed.summarizer, 1)
  assert.equal(destroyed.lm, 0) // did NOT touch 4GB LanguageModel

  await assert.rejects(
    () => ensureModelReady('writer', { runtime: {} }),
    err => err instanceof ChromeAIUnsupportedError && err.code === CHROME_AI_ERROR_CODES.UNSUPPORTED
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
    'Viết đoạn văn ngắn nhất',
    { runtime, sessionPool: pool, outputLanguage: 'vi', viStreamMode: 'sentence' },
    (delta) => { if (delta) chunks.push(delta) }
  )

  assert.equal(chunks.length, 2)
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

test('translateText and translateJSON preserve placeholders and skip empty strings', async () => {
  const { runtime, destroyed } = createFullMockRuntime()
  const pool = new ChromeAISessionPool({ runtime })

  const direct = await translateText('Hello', 'en', 'vi', { runtime })
  assert.equal(direct, '[en->vi:Hello]')
  assert.equal(destroyed.translator, 1)

  const translated = await translateJSON(
    {
      greeting: 'Hello {name}, you have {{count}} messages (%s)!',
      empty: '   ',
      nested: { items: ['Home', 42, false] }
    },
    'en',
    'vi',
    undefined,
    { runtime, sessionPool: pool }
  )

  assert.equal(translated.empty, '   ')
  assert.equal(translated.nested.items[1], 42)
  assert.ok(translated.greeting.includes('{name}'))
  assert.ok(translated.greeting.includes('{{count}}'))
  assert.ok(translated.greeting.includes('%s'))
  pool.destroyAll()
})

test('All specialized Small Expert wrappers (single-shot + streaming) work and destroy instances', async () => {
  const { runtime, destroyed } = createFullMockRuntime()

  assert.equal(await summarizeText('Long article body', { runtime, context: 'blog' }), 'SUM(blog):Long article body')
  const sumChunks = []
  for await (const c of summarizeStreaming('Article', { runtime })) sumChunks.push(c)
  assert.deepEqual(sumChunks, ['SUM_STREAM_1:Artic|', 'SUM_STREAM_2'])
  assert.equal(destroyed.summarizer, 2)

  assert.equal(await writeDraft('Draft intro', { runtime }), 'WRITTEN:Draft intro')
  const writeChunks = []
  for await (const c of writeStreaming('Draft', { runtime })) writeChunks.push(c)
  assert.deepEqual(writeChunks, ['WRITE_1:Draft|', 'WRITE_2'])
  assert.equal(destroyed.writer, 2)

  assert.equal(await rewriteText('Hey there', { runtime, tone: 'more-formal' }), 'REWRITTEN:Hey there')
  const rewriteChunks = []
  for await (const c of rewriteStreaming('Hi', { runtime })) rewriteChunks.push(c)
  assert.deepEqual(rewriteChunks, ['REWRITE_1:Hi|', 'REWRITE_2'])
  assert.equal(destroyed.rewriter, 2)

  const proof = await proofreadText('teh quick fox', { runtime })
  assert.equal(proof.correctedInput, 'the quick fox')
  assert.equal(destroyed.proofreader, 1)

  const langs = await detectLanguage('Xin chao', { runtime })
  assert.equal(langs[0].detectedLanguage, 'vi')
  assert.equal(destroyed.detector, 1)

  const notReady = createFullMockRuntime({ summarizerAvailability: 'downloadable' })
  await assert.rejects(
    () => summarizeText('Test', { runtime: notReady.runtime }),
    err => err instanceof ChromeAIModelNotReadyError && err.code === CHROME_AI_ERROR_CODES.NEEDS_DOWNLOAD
  )
})

test('TaskDispatcher (smartRouter) selects optimal Small Expert Model and falls back to LanguageModel', async () => {
  const { runtime } = createFullMockRuntime()
  const pool = new ChromeAISessionPool({ runtime })
  const router = new TaskDispatcher({ runtime, sessionPool: pool })

  const tr = await router.translate('Hello', 'en', 'vi')
  assert.equal(tr.apiUsed, 'Translator')
  assert.equal(tr.fallbackUsed, false)

  const sumOk = await router.summarize('Long text')
  assert.equal(sumOk.apiUsed, 'Summarizer')
  assert.equal(sumOk.modelUsed, 'summarizer_small_expert_model')
  assert.equal(sumOk.fallbackUsed, false)

  // Unavailable Summarizer / Proofreader / Rewriter fall back to LanguageModel
  const fallbackMock = createFullMockRuntime({
    summarizerAvailability: 'unavailable',
    proofreaderAvailability: 'unavailable',
    rewriterAvailability: 'unavailable'
  })
  const fallbackPool = new ChromeAISessionPool({ runtime: fallbackMock.runtime })
  const fallbackRouter = new TaskDispatcher({ runtime: fallbackMock.runtime, sessionPool: fallbackPool })

  const sumFb = await fallbackRouter.summarize('Long text')
  assert.equal(sumFb.apiUsed, 'LanguageModel')
  assert.equal(sumFb.modelUsed, 'nano_v3_cpu_model')
  assert.equal(sumFb.fallbackUsed, true)

  const rwFb = await fallbackRouter.rewrite('hey there', 'more-formal')
  assert.equal(rwFb.apiUsed, 'LanguageModel')
  assert.equal(rwFb.fallbackUsed, true)

  const prFb = await fallbackRouter.proofread('teh fox')
  assert.equal(prFb.apiUsed, 'LanguageModel')
  assert.equal(prFb.fallbackUsed, true)
  assert.ok(prFb.result.correctedInput.startsWith('LM:'))

  pool.destroyAll()
  fallbackPool.destroyAll()
})

test('ChromeLocalAIAdapter exposes standard multi-provider interface with fallback', async () => {
  const { runtime } = createFullMockRuntime()
  const adapter = new ChromeLocalAIAdapter({ runtime })

  assert.equal(adapter.id, 'chrome-local')
  assert.equal(adapter.requiresApiKey, false)
  assert.equal(await adapter.isAvailable(), true)

  const reply = await adapter.chat([{ role: 'user', content: 'Hello' }], { outputLanguage: 'en' })
  assert.equal(reply.provider, 'chrome_local')
  assert.equal(reply.content, 'LM:Hello')
  adapter.dispose()
})
