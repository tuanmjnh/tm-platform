import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import {
  ServiceCatalogResponseSchema,
  ServiceOrdersResponseSchema,
  ServiceSummaryResponseSchema,
  createServiceAdminClient
} from '../dist/service/v1.js'
import {
  buildLocalizedPath,
  buildPublicCategoryTree,
  buildPublicMenuTree,
  PublicAdminClientError
} from '../dist/public/v1.js'

const catalogFixture = {
  version: 'v1',
  page: 1,
  limit: 50,
  total: 1,
  items: [
    {
      id: 'p1',
      sku: 'SEN-001',
      name: { vi: 'Trà Sen', en: 'Lotus Tea' },
      slug: { vi: 'tra-sen', en: 'lotus-tea' },
      description: { vi: 'Mô tả', en: 'Desc' },
      categoryId: 'c1',
      categoryName: 'Trà',
      price: 250000,
      compareAtPrice: 300000,
      stock: 10,
      lowStockThreshold: 5,
      status: 'active',
      updatedAt: '2026-12-06T08:00:00.000Z'
    }
  ]
}

const summaryFixture = {
  version: 'v1',
  authMode: 'service_key',
  timestamp: '2026-12-06T08:00:00.000Z',
  company: { brandName: 'Sen Tuấn', taxCode: '0100000000', email: 'info@example.com' },
  config: {
    publishToWebsite: true,
    siteShortName: 'SenTuan',
    timezone: 'Asia/Ho_Chi_Minh',
    baseCurrency: 'VND',
    defaultSiteLocale: 'vi'
  },
  counts: {
    activeProducts: 12,
    totalProducts: 15,
    publishedPosts: 4,
    publishedPages: 3,
    openOrders: 2,
    unreadInquiries: 1,
    activeWarehouses: 1
  }
}

const ordersFixture = {
  version: 'v1',
  page: 1,
  limit: 30,
  total: 1,
  items: [
    {
      id: 'o1',
      orderCode: 'DH-2612-0001',
      customerName: 'Nguyen Van A',
      channel: 'website',
      status: 'confirmed',
      paymentStatus: 'unpaid',
      subtotal: 250000,
      discount: 0,
      total: 250000,
      itemCount: 1,
      createdAt: '2026-12-06T08:00:00.000Z'
    }
  ]
}

assert.equal(ServiceCatalogResponseSchema.parse(catalogFixture).items[0].sku, 'SEN-001')
assert.equal(ServiceSummaryResponseSchema.parse(summaryFixture).counts.activeProducts, 12)
assert.equal(ServiceOrdersResponseSchema.parse(ordersFixture).items[0].orderCode, 'DH-2612-0001')

// Service client enforces credentials + passes X-Service-Key
assert.throws(
  () => createServiceAdminClient({ baseUrl: 'https://admin.example.com' }),
  (err) => err instanceof PublicAdminClientError && err.code === 'invalid_request_input'
)

let capturedHeaders = null
const svc = createServiceAdminClient({
  baseUrl: 'https://admin.example.com/',
  serviceKey: 'srv-secret-key',
  fetch: async (url, init) => {
    capturedHeaders = init?.headers
    const u = String(url)
    if (u.includes('/service/catalog')) return new Response(JSON.stringify(catalogFixture), { status: 200 })
    if (u.includes('/service/summary')) return new Response(JSON.stringify(summaryFixture), { status: 200 })
    if (u.includes('/service/orders')) return new Response(JSON.stringify(ordersFixture), { status: 200 })
    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
  }
})

const catRes = await svc.getCatalog({ status: 'active', sort: 'price_asc', limit: 20 })
assert.equal(catRes.total, 1)
assert.equal(capturedHeaders['X-Service-Key'], 'srv-secret-key')
assert.equal((await svc.getSummary()).authMode, 'service_key')
assert.equal((await svc.getOrders({ channel: 'website' })).items[0].channel, 'website')

// Tree & localized path helpers
const menuTree = buildPublicMenuTree([
  { id: 'c1', menuId: null, location: 'header', label: 'Sub', href: '/sub', linkType: 'internal', parentId: 'r1', openInNewTab: false, sortOrder: 2 },
  { id: 'r1', menuId: null, location: 'header', label: 'Root', href: '/root', linkType: 'internal', parentId: null, openInNewTab: false, sortOrder: 1 },
  { id: 'o1', menuId: null, location: 'header', label: 'Orphan', href: '/orphan', linkType: 'internal', parentId: 'missing', openInNewTab: false, sortOrder: 3 }
])
assert.equal(menuTree.length, 2)
assert.equal(menuTree[0].id, 'r1')
assert.equal(menuTree[0].children[0].id, 'c1')
assert.equal(menuTree[1].id, 'o1')

const catTree = buildPublicCategoryTree([
  { id: 'p1', type: 'product', parentId: null, name: 'Trà', slug: 'tra' },
  { id: 'p2', type: 'product', parentId: 'p1', name: 'Trà Sen', slug: 'tra-sen' },
  { id: 'b1', type: 'post', parentId: null, name: 'Tin', slug: 'tin' }
], 'product')
assert.equal(catTree.length, 1)
assert.equal(catTree[0].children[0].id, 'p2')

assert.equal(buildLocalizedPath('tra-sen', 'vi', 'vi', 'prefix_except_default'), '/tra-sen')
assert.equal(buildLocalizedPath('lotus-tea', 'en', 'vi', 'prefix_except_default'), '/en/lotus-tea')
assert.equal(buildLocalizedPath('tra-sen', 'vi', 'vi', 'prefix_all'), '/vi/tra-sen')
assert.equal(buildLocalizedPath('/lotus-tea', 'en', 'vi', 'query'), '/lotus-tea?locale=en')

const require = createRequire(import.meta.url)
const cjsService = require('../dist/service/v1.cjs')
assert.equal(typeof cjsService.createServiceAdminClient, 'function')

console.log('tm-admin-contracts service/v1 & helper tests passed')
