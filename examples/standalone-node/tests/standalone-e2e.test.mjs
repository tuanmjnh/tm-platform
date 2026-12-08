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
  formatCurrencyAmount,
  formatSeoTitle,
  grantsCapability,
  resolveLocalized,
  sanitizePublicHref
} from '@tuanmjnh/tm-core'
import {
  ProductDocSchema
} from '@tuanmjnh/tm-data-contracts/catalog'
import {
  getCollectionContract
} from '@tuanmjnh/tm-data-contracts/registry'
import {
  PublicProductSchema,
  assertNoPrivatePublicFields,
  createPublicAdminClient,
  parsePublicContract
} from '@tuanmjnh/tm-admin-contracts/public/v1'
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

// 5. Single-source-of-truth contract round-trip: TM-Admin producer -> TM-Site consumer
const localizedTitle = resolveLocalized({ vi: 'Trà Sen', en: 'Lotus Tea' }, 'en', 'vi')
assert.equal(formatSeoTitle(localizedTitle, '%s | Sen Tuấn'), 'Lotus Tea | Sen Tuấn')
assert.equal(sanitizePublicHref('javascript:alert(1)'), '/')
assert.equal(
  formatCurrencyAmount(250000, { symbol: '₫', decimalPlaces: 0, position: 'suffix', space: true, numberFormat: 'vi-VN' }),
  '250.000 ₫'
)

// Validate persisted MongoDB document via tm-data-contracts, then project safely to public HTTP DTO via tm-admin-contracts
assert.equal(getCollectionContract('products')?.sensitivity, 'sensitive-restricted')
const persistedProduct = ProductDocSchema.parse({
  sku: 'SEN-01',
  name: new Map([['vi', 'Trà Sen'], ['en', 'Lotus Tea']]),
  slug: new Map([['vi', 'tra-sen'], ['en', 'lotus-tea']]),
  price: 250000,
  costPrice: 100000,
  stock: 10,
  status: 'active'
})
assert.equal(persistedProduct.costPrice, 100000)

const adminSerializedProduct = parsePublicContract(PublicProductSchema, {
  id: 'prod-1',
  sku: persistedProduct.sku,
  barcode: '',
  uom: 'box',
  productType: 'simple',
  name: localizedTitle,
  slug: persistedProduct.slug.en,
  description: '<p>Tea</p>',
  categoryId: 'cat-1',
  categoryName: 'Tea',
  price: persistedProduct.price,
  compareAtPrice: 300000,
  inStock: true,
  stock: persistedProduct.stock,
  status: 'active',
  thumbnail: '/tea.jpg',
  gallery: ['/tea.jpg'],
  tags: ['tea'],
  attributes: [],
  options: [],
  variants: [],
  seo: { metaTitle: 'Lotus Tea', metaDescription: 'Desc', keywords: ['tea'] },
  costPrice: persistedProduct.costPrice // Must be stripped before public emission
})
assertNoPrivatePublicFields(adminSerializedProduct)

const siteClient = createPublicAdminClient({
  baseUrl: 'https://admin.example.local',
  fetch: async () =>
    new Response(
      JSON.stringify({ locale: 'en', page: 1, limit: 20, total: 1, items: [adminSerializedProduct] }),
      { status: 200 }
    )
})
const siteCatalog = await siteClient.getProducts({ locale: 'en', page: 1, limit: 20 })
assert.equal(siteCatalog.items[0].name, 'Lotus Tea')
assert.equal('costPrice' in siteCatalog.items[0], false)

console.log('standalone-node e2e: all assertions passed')
