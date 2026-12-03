import assert from 'node:assert/strict'
import {
  AIClient,
  AIClientError,
  assertSafeRemoteAiEndpoint,
  buildRemoteEndpointHeaders,
  createInMemoryAIManagementService,
  mapUsageHttpError
} from '../dist/index.js'
import { createHubAIManagementAdapter } from '../dist/hub.js'

// 1. Remote endpoint SSRF & tunnel headers
assert.throws(
  () => assertSafeRemoteAiEndpoint('http://169.254.169.254/latest', { trustClass: 'public' }),
  err => err instanceof AIClientError && err.code === 'ai.local-mode-blocked'
)
assert.equal(
  assertSafeRemoteAiEndpoint('http://127.0.0.1:31415/v1', { trustClass: 'local' }).port,
  '31415'
)
const tunnelHeaders = buildRemoteEndpointHeaders({
  apiKey: 'k-1',
  accessClientId: 'cf-id',
  accessClientSecret: 'cf-sec'
})
assert.equal(tunnelHeaders['CF-Access-Client-Id'], 'cf-id')
assert.equal(tunnelHeaders['CF-Access-Client-Secret'], 'cf-sec')
assert.equal(tunnelHeaders.authorization, 'Bearer k-1')

// 2. Management service: connected-only list, multiple connections, testConnection, paginated discovery, cursor pagination
let statusToReturn = 200
const svc = createInMemoryAIManagementService({
  fetchImpl: async (url) => {
    const u = new URL(String(url))
    if (statusToReturn !== 200) {
      return new Response('err', { status: statusToReturn })
    }
    const after = u.searchParams.get('after_id')
    if (!after) {
      return new Response(JSON.stringify({
        data: [{ id: 'm-1' }, { id: 'm-2' }],
        has_more: true,
        last_id: 'm-2'
      }), { status: 200 })
    }
    return new Response(JSON.stringify({
      data: [{ id: 'm-3' }, { id: 'm-4' }],
      has_more: false
    }), { status: 200 })
  }
})

assert.deepEqual(await svc.listConnectedProviders(), [])
const connectable = await svc.listConnectableProviders(undefined, 'openai')
assert.ok(connectable.some(p => p.id === 'openai'))

const c1 = await svc.createConnection({ providerId: 'openai', name: 'Primary', apiKey: 'sk-secret-1' })
const c2 = await svc.createConnection({ providerId: 'openai', name: 'Secondary', apiKey: 'sk-secret-2' })
assert.equal(c1.hasSecret, true)
assert.equal('apiKey' in c1, false, 'apiKey must never leak in AIConnectionView')

const connected = await svc.listConnectedProviders()
assert.equal(connected.length, 1)
assert.equal(connected[0].connections.length, 2)

// Test connection states
const okTest = await svc.testConnection(c1.id)
assert.equal(okTest.status, 'connected')
statusToReturn = 401
assert.equal((await svc.testConnection(c1.id)).status, 'auth_failed')
statusToReturn = 429
assert.equal((await svc.testConnection(c1.id)).status, 'rate_limited')
statusToReturn = 200

// Manual model preserved across rediscovery
await svc.addManualModel(c1.id, { id: 'custom-manual', displayName: 'My Manual Model' })
const summary = await svc.discoverModels(c1.id)
assert.equal(summary.discovered, 4)
assert.equal(summary.inserted, 4)

// Rediscovery skips manual model without overwriting it
const summary2 = await svc.discoverModels(c1.id)
assert.equal(summary2.unchanged, 4)

// Set default model validation
await svc.setDefaultModel(c1.id, 'm-2')
await assert.rejects(() => svc.setDefaultModel(c1.id, 'non-existent'), err => err instanceof AIClientError)
await svc.setModelEnabled('m-2', false)
await assert.rejects(() => svc.setDefaultModel(c1.id, 'm-2'), err => err instanceof AIClientError)

// Cursor pagination (limit 2 across 5 models: custom-manual, m-1, m-2, m-3, m-4)
const page1 = await svc.listModels({ connectionId: c1.id, limit: 2 })
assert.equal(page1.items.length, 2)
assert.equal(page1.hasMore, true)
const page2 = await svc.listModels({ connectionId: c1.id, limit: 2, cursor: page1.nextCursor })
assert.equal(page2.items.length, 2)
assert.equal(page2.hasMore, true)
const page3 = await svc.listModels({ connectionId: c1.id, limit: 2, cursor: page2.nextCursor })
assert.equal(page3.items.length, 1)
assert.equal(page3.hasMore, false)

const allIds = [...page1.items, ...page2.items, ...page3.items].map(m => m.id)
assert.equal(new Set(allIds).size, 5)

// Search & scope isolation (c2 has 0 models)
assert.equal((await svc.listModels({ connectionId: c2.id })).items.length, 0)
assert.equal((await svc.listModels({ connectionId: c1.id, q: 'manual' })).items.length, 1)

// Usage / quota honest unsupported + HTTP error mapping
const usage = await svc.getUsage(c1.id)
assert.equal(usage.status, 'unsupported')
assert.equal(mapUsageHttpError(403, { providerId: 'openai', connectionId: c1.id }).status, 'not_authorized')
assert.equal(mapUsageHttpError(429, { providerId: 'openai', connectionId: c1.id }).status, 'temporarily_unavailable')

// 3. Optional Hub management adapter
const hubSvc = createHubAIManagementAdapter({
  ai: {
    catalog: async () => ({
      providers: [{
        provider: 'openai',
        connections: [{ id: 'hc-1', name: 'Hub OpenAI', defaultModel: 'gpt-4o' }],
        models: [{ id: 'gpt-4o', displayName: 'GPT-4o', enabled: true }]
      }]
    })
  }
})
const hubConns = await hubSvc.listConnectedProviders()
assert.equal(hubConns.length, 1)
assert.equal(hubConns[0].connections[0].mode, 'hub')
assert.equal((await hubSvc.getUsage('hc-1')).status, 'unsupported')

// 4. Local web app -> local FreeLLMAPI (keyless, mode: 'local', http://127.0.0.1:31415/v1)
const freeSvc = createInMemoryAIManagementService({
  fetchImpl: async (url) => {
    assert.ok(String(url).startsWith('http://127.0.0.1:31415/v1/models'))
    return new Response(JSON.stringify({ data: [{ id: 'gemini-2.5-flash' }] }), { status: 200 })
  }
})
const freeConn = await freeSvc.createConnection({ providerId: 'freellmapi', name: 'Local FreeLLMAPI' })
assert.equal(freeConn.mode, 'local')
assert.equal(freeConn.trustClass, 'local')
assert.equal(freeConn.baseUrl, 'http://127.0.0.1:31415/v1')
assert.equal((await freeSvc.testConnection(freeConn.id)).status, 'connected')
assert.equal((await freeSvc.discoverModels(freeConn.id)).discovered, 1)

const localFreeClient = new AIClient({
  endpoint: { provider: 'freellmapi', baseUrl: freeConn.baseUrl, mode: 'local' },
  allowKeyless: true,
  fetchImpl: async () => new Response(JSON.stringify({
    choices: [{ message: { content: 'local ok' } }],
    usage: { prompt_tokens: 1, completion_tokens: 2, total_tokens: 3 }
  }), { status: 200 })
})
const freeReply = await localFreeClient.chat({ model: 'gemini-2.5-flash', messages: [{ role: 'user', content: 'hi' }] })
assert.equal(freeReply.content, 'local ok')

// 5. Browser-local Chrome Built-in AI (`chrome_local`)
const chromeConn = await freeSvc.createConnection({ providerId: 'chrome_local', name: 'Gemini Nano Local' })
assert.equal(chromeConn.mode, 'local')
assert.equal(chromeConn.trustClass, 'local')
assert.equal(chromeConn.baseUrl, 'chrome://ai')
assert.equal((await freeSvc.discoverModels(chromeConn.id)).discovered, 1)
assert.equal((await freeSvc.testConnection(chromeConn.id)).status, 'offline')

const chromeClientNoRunner = new AIClient({
  endpoint: { provider: 'chrome_local', baseUrl: '', mode: 'local' }
})
await assert.rejects(
  () => chromeClientNoRunner.chat({ model: 'gemini-nano', messages: [{ role: 'user', content: 'hi' }] }),
  err => err instanceof AIClientError && err.code === 'ai.local-mode-blocked'
)

const chromeClientWithRunner = new AIClient({
  endpoint: { provider: 'chrome_local', baseUrl: '', mode: 'local' },
  localRunner: {
    async chat(req) {
      return {
        content: `nano:${req.messages[0].content}`,
        model: req.model,
        provider: 'chrome_local',
        usage: null,
        latencyMs: 1
      }
    },
    async *stream() {
      yield { delta: 'nano-stream', done: false }
      yield { delta: '', done: true }
    }
  }
})
const nanoReply = await chromeClientWithRunner.chat({ model: 'gemini-nano', messages: [{ role: 'user', content: 'xin chao' }] })
assert.equal(nanoReply.content, 'nano:xin chao')
assert.equal(nanoReply.provider, 'chrome_local')

console.log('tm-ai-client management: all assertions passed')
