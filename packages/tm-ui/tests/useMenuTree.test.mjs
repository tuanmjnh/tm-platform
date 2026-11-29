import assert from 'node:assert/strict'
import { computed, ref } from 'vue'
import { useMenuTree } from '../dist/index.js'

// The composable must react to the same source an app already tracks
// (`useAuth().permissions`), not only to the tree: a role change has to re-filter
// without the app remembering to recompute.
const tree = [
  { id: 'dashboard', requiredPermission: null },
  { id: 'users', requiredPermission: 'users.read' },
  { id: 'logs', requiredPermission: 'apps.logs.read', children: [
    { id: 'audit', requiredPermission: 'apps.logs.read' }
  ] }
]

const permissions = ref(['users.read'])
const menu = useMenuTree(tree, c => permissions.value.includes(c))

assert.deepEqual(menu.value.map(n => n.id), ['dashboard', 'users'], 'ungranted groups and leaves are dropped')

permissions.value = ['users.read', 'apps.logs.read']
assert.deepEqual(menu.value.map(n => n.id), ['dashboard', 'users', 'logs'], 'a new grant appears without remapping')

permissions.value = []
assert.deepEqual(menu.value.map(n => n.id), ['dashboard'], 'a revoked grant disappears')

// A ComputedRef input is unwrapped too, so an app can pass its own derived tree.
const source = ref(tree)
const viaRef = useMenuTree(computed(() => source.value), () => true)
assert.equal(viaRef.value.length, 3, 'a nested ref/computed tree is unrefed')

console.log('useMenuTree: 4 assertions passed')
