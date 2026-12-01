import assert from 'node:assert/strict'
import {
  AuthorizationError,
  can,
  filterMenuTree,
  hasAll,
  hasAny,
  isSafeMenuUrl,
  requirePermission,
  resolveAccessContext
} from '../dist/index.js'

// 1. Default-deny when principal is missing
assert.equal(resolveAccessContext(null), null)
assert.equal(can(null, 'users.read'), false)
assert.throws(() => requirePermission(null, 'users.read'), err => err instanceof AuthorizationError && err.status === 403)

// 2. Role/permission union & tenant/app/owner scope isolation
const decisions = []
const ctx = resolveAccessContext(
  {
    userId: 'u-1',
    appId: 'app-a',
    tenantId: 'tenant-1',
    roles: ['editor'],
    permissions: ['posts.read']
  },
  { permissions: ['posts.write'] }
)
assert.ok(ctx)
assert.equal(can(ctx, 'posts.write', { appId: 'app-a', tenantId: 'tenant-1' }, { onAuditDecision: d => decisions.push(d) }), true)
assert.equal(can(ctx, 'posts.write', { appId: 'app-b', tenantId: 'tenant-1' }), false, 'cross-app denied')
assert.equal(can(ctx, 'posts.write', { appId: 'app-a', tenantId: 'tenant-2' }), false, 'cross-tenant denied')
assert.equal(can(ctx, 'posts.write', { appId: 'app-a', ownerId: 'u-2' }), false, 'different owner denied')
assert.equal(can(ctx, 'posts.write', { appId: 'app-a', ownerId: 'u-1' }), true, 'matching owner allowed')
assert.equal(hasAny(ctx, ['admin.all', 'posts.read']), true)
assert.equal(hasAll(ctx, ['posts.read', 'posts.write']), true)
assert.equal(hasAll(ctx, ['posts.read', 'posts.delete']), false)
assert.equal(decisions.length, 1)
assert.equal(decisions[0].allowed, true)

// 3. Safe menu URL filtering
assert.equal(isSafeMenuUrl('https://example.com'), true)
assert.equal(isSafeMenuUrl('/dashboard'), true)
assert.equal(isSafeMenuUrl('javascript:alert(1)'), false)
assert.equal(isSafeMenuUrl('data:text/html,<script>'), false)

const menu = filterMenuTree(
  [
    { label: 'Safe', href: '/safe' },
    { label: 'Evil', href: 'javascript:alert(1)' }
  ],
  () => true
)
assert.equal(menu.length, 1)
assert.equal(menu[0].label, 'Safe')

console.log('authorize: all assertions passed')
