import assert from 'node:assert/strict'
import { filterMenuTree } from '../dist/index.js'

// A leaf passes through its own gate; `null`/absent means "any signed-in user".
const tree = [
  { id: 'dashboard', requiredPermission: null },
  { id: 'users', requiredPermission: 'users.read' },
  { id: 'billing', requiredPermission: 'billing.read' }
]

const granted = new Set(['users.read'])
const one = filterMenuTree(tree, c => granted.has(c))
assert.deepEqual(one.map(n => n.id), ['dashboard', 'users'], 'only the granted leaf survives')

// A group is kept through its children, and loses them like the leaves do.
const nested = [
  {
    id: 'admin',
    requiredPermission: 'admin.read',
    children: [
      { id: 'users', requiredPermission: 'users.read' },
      { id: 'roles', requiredPermission: 'roles.read' }
    ]
  },
  {
    id: 'empty',
    children: [{ id: 'secrets', requiredPermission: 'secrets.read' }]
  }
]

const two = filterMenuTree(nested, c => granted.has(c))
assert.deepEqual(two.map(n => n.id), ['admin'], 'a group with no surviving child is dropped')
assert.deepEqual(two[0].children.map(n => n.id), ['users'], 'the surviving child list is filtered too')
assert.notEqual(two[0], nested[0], 'the result is a copy — the catalog is never mutated')

// Deep nesting: a group is only as visible as its deepest surviving leaf.
const deep = [{ id: 'a', children: [{ id: 'b', children: [{ id: 'c', requiredPermission: 'c.read' }] }] }]
assert.deepEqual(filterMenuTree(deep, () => false), [], 'three empty levels collapse to nothing')
assert.equal(filterMenuTree(deep, () => true)[0].children[0].children[0].id, 'c', 'a granted leaf survives to its parent')

console.log('filterMenuTree: 6 assertions passed')
