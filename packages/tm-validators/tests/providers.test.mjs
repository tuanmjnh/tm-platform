import assert from 'node:assert/strict'
import { ProviderDescriptorSchema, ProviderDiagnosticsSchema } from '../dist/index.js'

const valid = ProviderDescriptorSchema.safeParse({
  id: 'cloudflare-r2',
  category: 'storage',
  name: 'Cloudflare R2',
  protocol: 's3',
  maturity: 'stable',
  capabilities: { upload: true, multipartUpload: true },
  configSchema: [
    { key: 'endpoint', label: 'Endpoint', type: 'url', required: true },
    { key: 'secretAccessKey', label: 'Secret Key', type: 'secret', required: true, secret: true }
  ]
})
assert.equal(valid.success, true)

const invalidId = ProviderDescriptorSchema.safeParse({
  id: 'Invalid Space',
  category: 'storage',
  name: 'Bad',
  protocol: 's3',
  maturity: 'stable',
  capabilities: {},
  configSchema: []
})
assert.equal(invalidId.success, false)

const diag = ProviderDiagnosticsSchema.safeParse({
  status: 'healthy',
  ok: true,
  checkedAt: '2026-12-01T10:00:00.000Z',
  latencyMs: 12
})
assert.equal(diag.success, true)

console.log('tm-validators providers tests passed')
