import assert from 'node:assert/strict'
import {
  AIClient,
  AIClientError,
  assertSafeRemoteAiEndpoint,
  buildRemoteEndpointHeaders,
  createInMemoryAIManagementService
} from '@tuanmjnh/tm-ai-client'
import { createHmacJwtVerifier } from '@tuanmjnh/tm-auth'
import {
  createMapSecretResolver,
  createPlatform,
  filterMenuTree,
  grantsCapability
} from '@tuanmjnh/tm-core'
import { createServerAuthGuard } from '@tuanmjnh/tm-nuxt/server'
import { createMemoryStorageAdapter } from '@tuanmjnh/tm-storage'

// 1. Custom provider registration without editing platform source
const platform = createPlatform()
platform.ai.registerProvider(
  {
    id: 'my-custom-llm',
    category: 'ai',
    name: 'My Custom LLM',
    protocol: 'openai-compatible',
    maturity: 'stable',
    capabilities: { chat: true },
    configSchema: [{ key: 'apiKey', label: 'API Key', type: 'secret', required: true, secret: true }]
  },
  () => ({ getCapabilities: () => ({ chat: true }) })
)
assert.equal(platform.ai.providers.hasAdapter('my-custom-llm'), true)

// 2. Standalone JWT Auth + Server RBAC + App-owned Navigation
const secret = 'standalone-e2e-secret-key-at-least-32-bytes'
const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
const p = Buffer.from(JSON.stringify({
  sub: 'user-42',
  iss: 'https://standalone.test',
  aud: 'app',
  exp: 2_000_000_000
})).toString('base64url')
const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
const sig = Buffer.from(await globalThis.crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${h}.${p}`))).toString('base64url')
const jwt = `${h}.${p}.${sig}`

const guard = createServerAuthGuard({
  verifyToken: createHmacJwtVerifier({ secret, issuer: 'https://standalone.test', audience: 'app', nowSeconds: () => 1_700_000_000 }),
  resolvePermissions: () => ['ai.models.use', 'storage.files.write']
})
const { access } = await guard.require({ headers: { authorization: `Bearer ${jwt}` } }, 'ai.models.use')
const visibleMenu = filterMenuTree(
  [
    { label: 'AI Chat', requiredPermission: 'ai.models.use' },
    { label: 'Admin', requiredPermission: 'admin.manage' }
  ],
  cap => grantsCapability(access.permissions, cap)
)
assert.equal(visibleMenu.length, 1)
assert.equal(visibleMenu[0].label, 'AI Chat')

// 3. Standalone Storage upload/download
const storage = createMemoryStorageAdapter({ prefix: 'apps/standalone' })
await storage.upload({ key: 'apps/standalone/hello.txt', body: 'ok' })
assert.equal(new TextDecoder().decode((await storage.download('apps/standalone/hello.txt')).body), 'ok')

// 4. Standalone AI Management + Vercel Remote Tunnel Proxy simulation
const secretResolver = createMapSecretResolver({
  TUNNEL_ID: 'cf-client-id',
  TUNNEL_SECRET: 'cf-client-secret',
  AI_KEY: 'provider-secret'
})
const remoteUrl = assertSafeRemoteAiEndpoint('https://ai-tunnel.example.net/v1', { trustClass: 'public' })
const headers = buildRemoteEndpointHeaders({
  apiKey: await secretResolver.resolve('AI_KEY'),
  accessClientId: await secretResolver.resolve('TUNNEL_ID'),
  accessClientSecret: await secretResolver.resolve('TUNNEL_SECRET')
})
assert.equal(headers['CF-Access-Client-Id'], 'cf-client-id')

const client = new AIClient({
  endpoint: { provider: 'openai', baseUrl: remoteUrl.toString(), apiKey: 'provider-secret', mode: 'app' },
  fetchImpl: async () => new Response(JSON.stringify({
    choices: [{ message: { content: 'hello from remote tunnel' } }],
    usage: { prompt_tokens: 3, completion_tokens: 4, total_tokens: 7 }
  }), { status: 200 })
})
const chatRes = await client.chat({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: 'hi' }] })
assert.equal(chatRes.content, 'hello from remote tunnel')

// Tunnel offline error mapping
const offlineClient = new AIClient({
  endpoint: { provider: 'openai', baseUrl: remoteUrl.toString(), apiKey: 'provider-secret', mode: 'app' },
  fetchImpl: async () => { throw new Error('ECONNREFUSED') }
})
await assert.rejects(
  () => offlineClient.chat({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: 'hi' }] }),
  err => err instanceof AIClientError && err.code === 'ai.network'
)

const mgmt = createInMemoryAIManagementService()
const conn = await mgmt.createConnection({ providerId: 'openai', name: 'Main', apiKey: 'sk-test' })
assert.equal((await mgmt.getUsage(conn.id)).status, 'unsupported')

console.log('standalone-node e2e: all assertions passed')
