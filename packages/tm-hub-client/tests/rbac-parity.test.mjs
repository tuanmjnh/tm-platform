import assert from 'node:assert/strict'
import { LEGACY_PERMISSION_ALIASES } from '../../tm-core/dist/index.js'
import { HubClient } from '../dist/index.js'

const client = new HubClient({ baseUrl: 'https://hub.example.test', appId: 'app-1' })

for (const [legacy, targets] of Object.entries(LEGACY_PERMISSION_ALIASES)) {
  client.setPermissions([legacy])
  for (const target of targets) {
    assert.equal(
      client.capabilities.has(target),
      true,
      `tm-hub-client must match tm-core alias "${legacy}" -> "${target}"`
    )
  }
}

console.log('rbac-parity: tm-hub-client matches tm-core LEGACY_PERMISSION_ALIASES')
