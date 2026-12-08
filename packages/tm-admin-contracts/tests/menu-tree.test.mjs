import assert from 'node:assert/strict'
import { buildPublicMenuTree } from '../dist/public/v1.js'

// 1. Empty group returns empty array
assert.deepEqual(buildPublicMenuTree([]), [])

// 2. Nested multi-level items + ordering preserved (children never lost)
const nested = buildPublicMenuTree([
  { id: 'c2', menuId: 'm1', location: 'header', label: 'Child 2', href: '/c2', linkType: 'internal', parentId: 'p1', openInNewTab: false, sortOrder: 20 },
  { id: 'c1', menuId: 'm1', location: 'header', label: 'Child 1', href: '/c1', linkType: 'internal', parentId: 'p1', openInNewTab: false, sortOrder: 5 },
  { id: 'gc1', menuId: 'm1', location: 'header', label: 'Grandchild', href: '/gc1', linkType: 'internal', parentId: 'c1', openInNewTab: false, sortOrder: 1 },
  { id: 'p2', menuId: 'm1', location: 'header', label: 'Root 2', href: '/r2', linkType: 'internal', parentId: null, openInNewTab: false, sortOrder: 2 },
  { id: 'p1', menuId: 'm1', location: 'header', label: 'Root 1', href: '/r1', linkType: 'internal', parentId: null, openInNewTab: false, sortOrder: 1 }
])
assert.equal(nested.length, 2)
assert.equal(nested[0].id, 'p1')
assert.equal(nested[1].id, 'p2')
assert.deepEqual(nested[0].children.map((c) => c.id), ['c1', 'c2'])
assert.equal(nested[0].children[0].children[0].id, 'gc1')

// 3. Orphan parent safely promoted to root
const orphan = buildPublicMenuTree([
  { id: 'o1', menuId: 'm1', location: 'header', label: 'Orphan', href: 'products', linkType: 'internal', parentId: 'nonexistent', openInNewTab: false, sortOrder: 1 }
])
assert.equal(orphan.length, 1)
assert.equal(orphan[0].id, 'o1')
assert.equal(orphan[0].href, '/products')

// 4. Disabled parent drops disabled parent AND its subtree cleanly
const withDisabled = buildPublicMenuTree([
  { id: 'r1', menuId: 'm1', location: 'header', label: 'Visible', href: '/v', linkType: 'internal', parentId: null, openInNewTab: false, sortOrder: 1, active: true },
  { id: 'r2', menuId: 'm1', location: 'header', label: 'Hidden', href: '/h', linkType: 'internal', parentId: null, openInNewTab: false, sortOrder: 2, active: false },
  { id: 'c2', menuId: 'm1', location: 'header', label: 'Hidden Child', href: '/hc', linkType: 'internal', parentId: 'r2', openInNewTab: false, sortOrder: 1, active: true },
  { id: 'c1', menuId: 'm1', location: 'header', label: 'Disabled Child', href: '/dc', linkType: 'internal', parentId: 'r1', openInNewTab: false, sortOrder: 1, isVisible: false }
])
assert.equal(withDisabled.length, 1)
assert.equal(withDisabled[0].id, 'r1')
assert.equal(withDisabled[0].children.length, 0)

// includeDisabled: true keeps all
const allIncluded = buildPublicMenuTree(
  [
    { id: 'r2', menuId: 'm1', location: 'header', label: 'Hidden', href: '/h', linkType: 'internal', parentId: null, openInNewTab: false, sortOrder: 2, active: false },
    { id: 'c2', menuId: 'm1', location: 'header', label: 'Child', href: '/c', linkType: 'internal', parentId: 'r2', openInNewTab: false, sortOrder: 1, active: true }
  ],
  { includeDisabled: true }
)
assert.equal(allIncluded.length, 1)
assert.equal(allIncluded[0].children[0].id, 'c2')

// 5. Href safety (javascript:, data:, // blocked)
const unsafe = buildPublicMenuTree([
  { id: 'u1', menuId: 'm1', location: 'header', label: 'XSS', href: 'javascript:alert(1)', linkType: 'external', parentId: null, openInNewTab: true, sortOrder: 1 },
  { id: 'u2', menuId: 'm1', location: 'header', label: 'Proto', href: '//evil.com/phish', linkType: 'external', parentId: null, openInNewTab: true, sortOrder: 2 },
  { id: 'u3', menuId: 'm1', location: 'header', label: 'Safe', href: 'https://example.com', linkType: 'external', parentId: null, openInNewTab: true, sortOrder: 3 }
])
assert.deepEqual(unsafe.map((n) => n.href), ['/', '/', 'https://example.com'])

// 6. Cycle safety: circular parentId references must not drop nodes or cause infinite JSON recursion
const cyclic = buildPublicMenuTree([
  { id: 'a', menuId: 'm1', location: 'header', label: 'A', href: '/a', linkType: 'internal', parentId: 'b', openInNewTab: false, sortOrder: 1 },
  { id: 'b', menuId: 'm1', location: 'header', label: 'B', href: '/b', linkType: 'internal', parentId: 'a', openInNewTab: false, sortOrder: 2 }
])
assert.equal(cyclic.length, 2)
assert.equal(typeof JSON.stringify(cyclic), 'string')

console.log('tm-admin-contracts menu-tree tests passed')
