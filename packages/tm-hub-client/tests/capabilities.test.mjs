import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { createHubClient } from '../dist/index.js'

function clientWith(permissions) {
  const client = createHubClient({ baseUrl: 'http://hub.test', appId: 'app_test' })
  client.setPermissions(permissions)
  return client
}

describe('capabilities.has', () => {
  test('returns false before permissions are loaded', () => {
    const client = createHubClient({ baseUrl: 'http://hub.test', appId: 'app_test' })
    assert.equal(client.capabilities.has('apps.read'), false)
  })

  test('wildcard and exact code pass', () => {
    assert.equal(clientWith(['*']).capabilities.has('apps.delete'), true)
    assert.equal(clientWith(['apps.read']).capabilities.has('apps.read'), true)
    assert.equal(clientWith(['apps.read']).capabilities.has('apps.delete'), false)
  })

  test('legacy grants satisfy their renamed capability', () => {
    const cases = [
      ['media.write', 'media.upload'],
      ['users.manage', 'users.create'],
      ['users.manage', 'users.update'],
      ['users.manage', 'users.delete'],
      ['logs.read', 'apps.logs.read'],
      ['content:read', 'content.read'],
      ['content.create', 'content.write'],
      ['content:create', 'content.write'],
      ['content.update', 'content.write'],
      ['content:update', 'content.write'],
      ['content.delete', 'content.write'],
      ['content:delete', 'content.write'],
      ['content.publish', 'content.write'],
      ['content:publish', 'content.write']
    ]
    for (const [grant, capability] of cases) {
      assert.equal(clientWith([grant]).capabilities.has(capability), true, `${grant} -> ${capability}`)
    }
  })

  test('aliases are one-way: a new capability never grants the legacy code', () => {
    assert.equal(clientWith(['media.upload']).capabilities.has('media.write'), false)
    assert.equal(clientWith(['apps.logs.read']).capabilities.has('logs.read'), false)
    assert.equal(clientWith(['users.create']).capabilities.has('users.manage'), false)
    assert.equal(clientWith(['content.read']).capabilities.has('content:read'), false)
  })
})
