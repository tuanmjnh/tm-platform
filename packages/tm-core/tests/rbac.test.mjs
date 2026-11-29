import assert from 'node:assert/strict'
import {
  computeAccessibleRouteIds,
  flattenPermissions,
  grantsCapability,
  groupFlatPermissions,
  hasAllRoutes,
  isFullAccessRole
} from '../dist/index.js'

// One gate for menu, route guard and API: wildcard, exact, then legacy alias.
assert.equal(grantsCapability(['*'], 'users.read'), true, 'wildcard grants everything')
assert.equal(grantsCapability(['users.read'], 'users.read'), true, 'exact capability')
assert.equal(grantsCapability(['users.read'], 'users.delete'), false, 'a different action is not implied')
assert.equal(grantsCapability([], 'users.read'), false, 'no grants means no access')
assert.equal(grantsCapability(null, 'users.read'), false, 'a null grant list is not a grant')
assert.equal(grantsCapability(undefined, 'users.read'), false, 'undefined is not a grant')

// Legacy aliases are one-way: old code satisfies the new one, never the reverse.
assert.equal(grantsCapability(['media.write'], 'media.upload'), true, 'legacy code satisfies its successor')
assert.equal(grantsCapability(['media.upload'], 'media.write'), false, 'a new code never resurrects a legacy one')
assert.equal(grantsCapability(['content:publish'], 'content.write'), true, 'dotted legacy alias resolves')

// Flat <-> module round trip; the action keeps its own dots.
assert.deepEqual(flattenPermissions([{ module: 'apps', actions: ['read', 'logs.read'] }]), ['apps.read', 'apps.logs.read'])
assert.deepEqual(flattenPermissions([{ module: '*', actions: ['*'] }]), [], 'the wildcard module flattens to nothing')
assert.deepEqual(groupFlatPermissions(['apps.logs.read']), [{ module: 'apps', actions: ['logs.read'] }], 'split at the first dot only')
assert.deepEqual(groupFlatPermissions(['apps.read', 'apps.read']), [{ module: 'apps', actions: ['read'] }], 'duplicates collapse')

assert.equal(isFullAccessRole([{ module: '*', actions: ['*'] }]), true, 'root role is full access')
assert.equal(isFullAccessRole([{ module: '*', actions: [] }]), true, 'an empty action list is still full access')
assert.equal(isFullAccessRole([{ module: 'apps', actions: ['read'] }]), false, 'a normal role is not')
assert.equal(isFullAccessRole(null), false, 'no permissions is not full access')
assert.equal(hasAllRoutes(['*']), true, 'route wildcard')
assert.equal(hasAllRoutes(['home']), false, 'a named route is not the wildcard')

// Route ids: public routes pass, gated routes need the grant, and a legacy grant
// must keep its route instead of vanishing when the role rows are re-seeded.
const routes = [
  { id: 'home', requiredPermission: null },
  { id: 'media', requiredPermission: 'media.upload' },
  { id: 'users', requiredPermission: 'users.read' }
]
assert.deepEqual(computeAccessibleRouteIds(routes, [{ module: 'users', actions: ['read'] }]), ['home', 'users'])
assert.deepEqual(
  computeAccessibleRouteIds(routes, [{ module: 'media', actions: ['write'] }]),
  ['home', 'media'],
  'a legacy media.write grant still opens the media route'
)
assert.deepEqual(computeAccessibleRouteIds(routes, [{ module: '*', actions: ['*'] }]), ['*'], 'full access short-circuits')
assert.deepEqual(computeAccessibleRouteIds(routes, null), ['home'], 'ungated routes stay reachable without grants')

console.log('rbac: 20 assertions passed')
