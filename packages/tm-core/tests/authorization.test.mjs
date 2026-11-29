import assert from 'node:assert/strict'
import {
  canAccessApp,
  grantsCapability,
  hasAllCapabilities,
  hasAnyCapability,
  hasCapability,
  isRootClaims
} from '../dist/index.js'

// Root has two spellings in the wild: a hub token says roles, a legacy token
// says role. Reading only one silently drops the other's root sessions.
assert.equal(isRootClaims({ role: 'root' }), true, 'legacy role spelling')
assert.equal(isRootClaims({ roles: ['root'] }), true, 'hub roles spelling')
assert.equal(isRootClaims({ permissions: ['*'] }), true, 'wildcard is root')
assert.equal(isRootClaims({ roles: ['admin'], permissions: [] }), false, 'admin is not root')
assert.equal(isRootClaims(null), false, 'no claims is not root')
assert.equal(isRootClaims(undefined), false, 'undefined claims is not root')

assert.equal(hasCapability({ roles: ['root'] }, 'anything.at.all'), true, 'root short-circuits the grant list')
assert.equal(hasCapability({ permissions: ['users.read'] }, 'users.read'), true, 'exact grant')
assert.equal(hasCapability({ permissions: ['users.read'] }, 'users.delete'), false, 'a different action is denied')
assert.equal(hasCapability({ permissions: [] }, 'users.read'), false, 'empty grants deny')
assert.equal(hasCapability(null, 'users.read'), false, 'no claims deny')
assert.equal(hasCapability({ permissions: ['media.write'] }, 'media.upload'), true, 'legacy alias still grants')

assert.equal(hasAnyCapability({ permissions: ['users.read'] }, ['users.delete', 'users.read']), true, 'any: one is enough')
assert.equal(hasAnyCapability({ permissions: ['users.read'] }, ['users.delete']), false, 'any: none granted')
assert.equal(hasAllCapabilities({ permissions: ['users.read'] }, ['users.read', 'users.delete']), false, 'all: one missing')
assert.equal(hasAllCapabilities({ permissions: ['users.read', 'users.delete'] }, ['users.read']), true, 'all: subset granted')

// Cross-app: own app is fine, another app is not, root is not scoped.
assert.equal(canAccessApp({ permissions: ['users.read'] }, 'tm-tools_x', 'tm-tools_x'), true, 'own app')
assert.equal(canAccessApp({ permissions: ['users.read'] }, 'tm-hub_y', 'tm-tools_x'), false, 'another app')
assert.equal(canAccessApp({ roles: ['root'] }, 'anything', 'tm-tools_x'), true, 'root crosses apps')
assert.equal(canAccessApp(null, 'anything'), false, 'no claims cannot access')
// The cross-app capability is NOT read here. `tm-hub-client`'s client-side helper
// honours it, so the asymmetry has to stay explicit: a caller that needs it uses
// hasCapability, not canAccessApp.
assert.equal(
  canAccessApp({ appId: 'tm-tools_x', permissions: ['platform.crossapp.read'] }, 'tm-hub_y', 'tm-tools_x'),
  false,
  'canAccessApp ignores platform.crossapp.* by design'
)
assert.equal(
  hasCapability({ permissions: ['platform.crossapp.read'] }, 'platform.crossapp.read'),
  true,
  'the code itself is grantable'
)

// A caller-supplied alias table must win over the built-in one.
assert.equal(grantsCapability(['old.code'], 'new.code', { 'old.code': ['new.code'] }), true, 'custom alias table')
assert.equal(grantsCapability(['media.write'], 'media.upload', {}), false, 'an empty table drops the default aliases')

console.log('authorization: 24 assertions passed')
