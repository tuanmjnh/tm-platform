import assert from 'node:assert/strict'
import {
  assertNoSecretsInPublicConfig,
  createEnvSecretResolver,
  createMapSecretResolver,
  createPlatform,
  ProviderError,
  ProviderRegistry,
  redactHeaders,
  redactSecrets,
  resolveConfigLayers,
  UnsupportedCapabilityError
} from '../dist/index.js'

const categories = ['ai', 'storage', 'auth', 'database', 'notification']

// 1. Register, resolve, test, health-check, and dispose one provider per category
const platform = createPlatform()
for (const category of categories) {
  let disposed = false
  platform[category].registerProvider(
    {
      id: `test-${category}`,
      category,
      name: `Test ${category}`,
      protocol: 'mock',
      adapterVersion: '1.0.0',
      maturity: 'stable',
      capabilities: { basic: true, advanced: false },
      configSchema: [
        { key: 'endpoint', label: 'Endpoint', type: 'url', required: true },
        { key: 'apiKey', label: 'API Key', type: 'secret', required: true, secret: true }
      ]
    },
    async (config) => ({
      getCapabilities: () => ({ basic: true, advanced: false }),
      testConnection: async () => ({
        status: 'healthy',
        ok: true,
        checkedAt: new Date().toISOString(),
        latencyMs: 5,
        details: { endpoint: config.endpoint }
      }),
      healthCheck: async () => ({
        status: 'reachable',
        ok: true,
        checkedAt: new Date().toISOString()
      }),
      dispose: async () => {
        disposed = true
      }
    })
  )

  assert.equal(platform[category].providers.list().length, 1)
  assert.equal(platform[category].providers.hasAdapter(`test-${category}`), true)

  const secretResolver = createMapSecretResolver({ [`${category}_SECRET`]: 'super-secret-value' })
  const instance = await platform[category].providers.resolve(
    `test-${category}`,
    { endpoint: 'https://example.test/api', apiKeyRef: `${category}_SECRET` },
    { secretResolver }
  )

  const diag = await instance.testConnection()
  assert.equal(diag.ok, true)
  assert.equal(diag.status, 'healthy')
  const health = await instance.healthCheck()
  assert.equal(health.status, 'reachable')
  await instance.dispose()
  assert.equal(disposed, true)
}

// 2. Duplicate IDs rejected unless replace: true
assert.throws(
  () => platform.ai.registerProvider({
    id: 'test-ai',
    category: 'ai',
    name: 'Duplicate',
    protocol: 'mock',
    maturity: 'stable',
    capabilities: {},
    configSchema: []
  }),
  err => err instanceof ProviderError && err.code === 'provider.duplicate'
)

// 3. Aliases and deprecation warnings
const warnings = []
const registry = new ProviderRegistry({
  onDeprecationWarning: (msg, info) => warnings.push({ msg, info })
})
registry.register(
  {
    id: 's3-compatible',
    category: 'storage',
    name: 'S3 Compatible',
    protocol: 's3',
    maturity: 'stable',
    capabilities: { upload: true },
    configSchema: [],
    aliases: ['legacy-s3']
  },
  () => ({ getCapabilities: () => ({ upload: true }) })
)
const desc = registry.getDescriptor('legacy-s3')
assert.equal(desc?.id, 's3-compatible')
assert.equal(warnings.length, 1)

// 4. Config precedence & trust boundary enforcement
const resolved = resolveConfigLayers({
  layers: {
    defaults: { timeoutMs: 30_000, model: 'gpt-4o-mini', baseUrl: 'https://trusted.example/v1' },
    env: { apiKey: 'env-secret' },
    app: { timeoutMs: 60_000 },
    user: { model: 'gpt-4o', apiKey: 'evil-override', baseUrl: 'http://127.0.0.1:9999' },
    request: { temperature: 0.2, secretToken: 'leak' }
  },
  secretFields: ['apiKey', 'secretToken'],
  policyFields: ['baseUrl'],
  allowUserFields: ['model'],
  allowRequestFields: ['temperature']
})
assert.equal(resolved.config.timeoutMs, 60_000)
assert.equal(resolved.config.model, 'gpt-4o')
assert.equal(resolved.config.temperature, 0.2)
assert.equal(resolved.config.apiKey, 'env-secret')
assert.equal(resolved.config.baseUrl, 'https://trusted.example/v1')
assert.equal(resolved.blockedOverrides.length, 3)

// 5. Secret redaction & public config assertion
const redacted = redactSecrets({
  endpoint: 'https://api.example.com',
  apiKey: 'sk-1234567890',
  nested: { authorization: 'Bearer abcdef123456', note: 'Bearer xyz987654321' }
})
assert.equal(redacted.apiKey, '[REDACTED]')
assert.equal(redacted.nested.authorization, '[REDACTED]')
assert.equal(redacted.nested.note, 'Bearer [REDACTED]')

const headers = redactHeaders({ 'content-type': 'application/json', 'x-api-key': 'secret', 'cf-access-client-secret': 'tok' })
assert.equal(headers['content-type'], 'application/json')
assert.equal(headers['x-api-key'], '[REDACTED]')
assert.equal(headers['cf-access-client-secret'], '[REDACTED]')

assert.throws(
  () => assertNoSecretsInPublicConfig({ apiKey: 'secret' }, [{ key: 'apiKey', label: 'Key', type: 'secret', secret: true }]),
  err => err instanceof ProviderError && err.code === 'provider.policy_violation'
)

const envResolver = createEnvSecretResolver({ MY_KEY: 'val' })
assert.equal(envResolver.resolve('MY_KEY'), 'val')
assert.equal(envResolver.resolve('MISSING'), undefined)

const capErr = new UnsupportedCapabilityError('multipartUpload', { providerId: 'supabase' })
assert.equal(capErr.code, 'provider.unsupported_capability')
assert.equal(capErr.capability, 'multipartUpload')

console.log('providers: all assertions passed')
