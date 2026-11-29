import assert from 'node:assert/strict'
import { buildRouteTree } from '../dist/index.js'

// Flat `system_routes` rows -> the nested menu. `sort` orders siblings and
// `parentId` that names a row outside this set falls back to a root, so a
// filtered API response never loses a node.
const flat = [
  { id: 'users', parentId: 'admin', sort: 2 },
  { id: 'home', sort: 0 },
  { id: 'roles', parentId: 'admin', sort: 1 },
  { id: 'admin', sort: 5 },
  { id: 'orphan', parentId: 'missing', sort: 6 }
]

const tree = buildRouteTree(flat)
assert.deepEqual(tree.map(n => n.id), ['home', 'admin', 'orphan'], 'roots in sort order')
assert.deepEqual(tree[1].children.map(n => n.id), ['roles', 'users'], 'children are sorted too')
assert.equal(tree.length, 3, 'the orphan row stays a root instead of vanishing')
assert.deepEqual(tree[1].children[0].children, [], 'every node is created with a children array')

// Rows with no `sort` must not reorder unpredictably: they read as 0.
assert.deepEqual(buildRouteTree([{ id: 'b' }, { id: 'a' }]).map(n => n.id), ['b', 'a'])

console.log('buildRouteTree: 5 assertions passed')
