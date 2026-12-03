import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ChromeAIError,
  ChromeAISessionPool
} from '../dist/index.js'
import {
  assertSafeLongRunningSurface,
  createChromeStorageAIConfigStore,
  detectExtensionSurface,
  downloadChromeLocalModelsFromExtension,
  registerExtensionLifecycleCleanup
} from '../dist/extension.js'
import {
  createAIClientWithChromeLocalFallback,
  createChromeLocalAIClient
} from '../dist/ai-client.js'

test('detectExtensionSurface and assertSafeLongRunningSurface block Popup and Service Worker', async () => {
  assert.equal(
    detectExtensionSurface({ href: 'chrome-extension://abc/popup.html', hasWindow: true }),
    'popup'
  )
  assert.equal(
    detectExtensionSurface({ href: 'chrome-extension://abc/sidepanel.html', hasWindow: true }),
    'side-panel'
  )
  assert.equal(
    detectExtensionSurface({ href: 'chrome-extension://abc/options.html', hasWindow: true }),
    'options'
  )
  assert.equal(
    detectExtensionSurface({ href: 'chrome-extension://abc/offscreen.html', hasWindow: true }),
    'offscreen'
  )
  assert.equal(
    detectExtensionSurface({ isServiceWorker: true }),
    'service-worker'
  )
  assert.equal(
    detectExtensionSurface({ href: 'https://app.example.com/ai', hasWindow: true }),
    'web-tab'
  )

  assert.throws(
    () => assertSafeLongRunningSurface('download', { surface: 'popup' }),
    err => err instanceof ChromeAIError && err.code === 'chrome-ai.extension-popup-blocked'
  )
  assert.throws(
    () => assertSafeLongRunningSurface('generate', { surface: 'service-worker' }),
    err => err instanceof ChromeAIError && err.code === 'chrome-ai.extension-popup-blocked'
  )

  assert.equal(assertSafeLongRunningSurface('download', { surface: 'side-panel' }), 'side-panel')
  assert.equal(assertSafeLongRunningSurface('download', { surface: 'options' }), 'options')

  await assert.rejects(
    () => downloadChromeLocalModelsFromExtension({ surface: 'popup', runtime: {} }),
    err => err instanceof ChromeAIError && err.code === 'chrome-ai.extension-popup-blocked'
  )
})

test('createChromeStorageAIConfigStore persists connections over chrome.storage-like area', async () => {
  const backing = new Map()
  const storageArea = {
    async get(key) {
      if (typeof key === 'string') return { [key]: backing.get(key) }
      return {}
    },
    async set(items) {
      for (const [k, v] of Object.entries(items)) backing.set(k, v)
    }
  }

  const store = createChromeStorageAIConfigStore(storageArea, 'ext-user-1')
  assert.deepEqual(await store.listConnections(), [])

  const saved = await store.upsertConnection({
    connectionId: 'local-nano',
    providerKey: 'chrome_local',
    baseUrl: 'chrome://ai',
    apiKeyCipher: '',
    enabled: true,
    models: [{ modelId: 'gemini-nano', displayName: 'Gemini Nano' }]
  })

  assert.equal(saved.ownerId, 'ext-user-1')
  assert.equal((await store.listConnections()).length, 1)

  await store.replaceModels('local-nano', [
    { modelId: 'gemini-nano', displayName: 'Gemini Nano v2', enabled: true, isPrimary: true }
  ])
  const afterReplace = await store.listConnections()
  assert.equal(afterReplace[0].models[0].displayName, 'Gemini Nano v2')

  await store.removeConnection('local-nano')
  assert.deepEqual(await store.listConnections(), [])
})

test('registerExtensionLifecycleCleanup destroys pooled sessions on pagehide / onSuspend', async () => {
  let destroyed = 0
  const pool = new ChromeAISessionPool({
    runtime: {
      LanguageModel: {
        availability: async () => 'available',
        create: async () => ({
          inputUsage: 0,
          inputQuota: 4096,
          prompt: async () => 'ok',
          promptStreaming: async function* () {},
          clone: async function () { return this },
          destroy: () => { destroyed++ }
        })
      }
    }
  })

  await pool.acquireBaseSession({ systemPrompt: 'hi' })
  assert.equal(pool.getStats().languageModelSessions, 1)

  const listeners = new Map()
  const target = {
    addEventListener: (ev, fn) => listeners.set(ev, fn),
    removeEventListener: (ev) => listeners.delete(ev)
  }

  const unregister = registerExtensionLifecycleCleanup({ pool, target })
  listeners.get('pagehide')()
  assert.equal(destroyed, 1)
  assert.equal(pool.getStats().languageModelSessions, 0)

  unregister()
  assert.equal(listeners.size, 0)
})

test('ChromeLocalAIClient & createAIClientWithChromeLocalFallback integrate with AIClient contract', async () => {
  const localClient = createChromeLocalAIClient({
    runtime: {} // Unsupported -> triggers fallbackSuggested
  })

  let fallbackNotified = false
  const fallbackClient = {
    async chat(req) {
      return {
        content: `Cloud:${req.model}:${req.messages[req.messages.length - 1].content}`,
        model: req.model,
        provider: 'openai',
        usage: { totalTokens: 10 },
        latencyMs: 5
      }
    },
    async *stream(req) {
      yield { delta: `Stream:${req.model}`, done: false }
      yield { delta: '', done: true }
    },
    async listModels() {
      return { models: [{ id: 'gpt-4o-mini', label: 'GPT-4o mini' }], provider: 'openai', baseUrl: 'https://api.openai.com/v1', count: 1 }
    }
  }

  const client = createAIClientWithChromeLocalFallback({
    localClient,
    fallbackClient,
    fallbackModel: 'gpt-4o-mini',
    onFallback: () => { fallbackNotified = true }
  })

  const res = await client.chat({
    model: 'gemini-nano',
    messages: [{ role: 'user', content: 'Hello' }]
  })

  assert.equal(fallbackNotified, true)
  assert.equal(res.provider, 'openai')
  assert.equal(res.content, 'Cloud:gpt-4o-mini:Hello')

  const streamed = []
  for await (const chunk of client.stream({
    model: 'gemini-nano',
    messages: [{ role: 'user', content: 'Hello' }]
  })) {
    streamed.push(chunk.delta)
  }
  assert.deepEqual(streamed, ['Stream:gpt-4o-mini', ''])
})
