import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  COLLECTION_REGISTRY,
  DATA_CONTRACT_SCHEMA_VERSION,
  getCollectionContract
} from '../dist/registry.js'
import {
  CategoryDocSchema,
  PRODUCT_PRIVATE_FIELDS,
  ProductDocSchema,
  ProductModel3DDocSchema
} from '../dist/catalog.js'
import {
  CompanyAddressDocSchema,
  CompanyAddressMapEmbedSchema,
  CompanyDocSchema,
  LanguageDocSchema,
  SystemConfigDocSchema
} from '../dist/config.js'
import {
  MediaAssetDocSchema
} from '../dist/media.js'
import {
  MenuGroupDocSchema,
  MenuItemDocSchema,
  SiteMenuDocSchema
} from '../dist/navigation.js'
import {
  ContentRedirectDocSchema,
  PostDocSchema,
  StaticPageDocSchema
} from '../dist/content.js'
import {
  InquiryDocSchema,
  OrderAdminDocSchema,
  OrderSiteCompatDocSchema,
  PromotionDocSchema
} from '../dist/commerce.js'
import * as typesRuntime from '../dist/types.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

assert.equal(DATA_CONTRACT_SCHEMA_VERSION, '1.2.0')
assert.deepEqual(Object.keys(typesRuntime), [])

// 1. Registry completeness & alias lookup
assert.equal(COLLECTION_REGISTRY.length, 15)
assert.equal(getCollectionContract('products')?.contractSchema, 'ProductDocSchema')
assert.equal(getCollectionContract('staticpages')?.collectionName, 'static_pages')
assert.equal(getCollectionContract('articles')?.collectionName, 'posts')
assert.equal(getCollectionContract('settings')?.collectionName, 'system_configs')
assert.equal(getCollectionContract('companyinfos')?.collectionName, 'companies')

for (const meta of COLLECTION_REGISTRY) {
  assert.ok(meta.collectionName.length > 0)
  assert.ok(meta.readers.length > 0)
  assert.ok(meta.writers.length > 0)
}

// 2. P0 Config schemas + Map & legacy compat normalization
const cfg = SystemConfigDocSchema.parse({
  _id: { toString: () => '675400000000000000000001' },
  key: 'primary'
})
assert.equal(cfg._id, '675400000000000000000001')
assert.equal(cfg.localization.defaultSiteLocale, 'vi')
assert.equal(cfg.finance.baseCurrency, 'VND')

const compCanonical = CompanyDocSchema.parse({
  companyName: new Map([['vi', 'Sen Tuấn'], ['en', 'Sen Tuan']]),
  brandName: 'Sen Tuấn',
  address: 'Hà Nội',
  about: new Map([['vi', 'Giới thiệu']])
})
assert.deepEqual(compCanonical.companyName, { vi: 'Sen Tuấn', en: 'Sen Tuan' })

const compLegacy = CompanyDocSchema.parse({
  key: 'legacy',
  name: { vi: 'Legacy Co' },
  address: [{ address: { vi: '123 Đường Láng' }, isDefault: true, sort: 0 }]
})
assert.ok(Array.isArray(compLegacy.address))

const lang = LanguageDocSchema.parse({
  code: 'VI',
  name: 'Vietnamese',
  nativeName: 'Tiếng Việt'
})
assert.equal(lang.code, 'vi')
assert.equal(lang.enabled, true)

// 3. P0 Navigation (`menus`, `menu_items`, `site_menus`)
const menuGroup = MenuGroupDocSchema.parse({
  title: { vi: 'Header', en: 'Header' },
  position: 'header',
  createdAt: Date.now()
})
assert.equal(typeof menuGroup.createdAt, 'string')

const menuItem = MenuItemDocSchema.parse({
  location: 'header',
  label: new Map([['vi', 'Sản phẩm']]),
  href: new Map([['vi', '/san-pham']])
})
assert.equal(menuItem.label.vi, 'Sản phẩm')

const siteMenu = SiteMenuDocSchema.parse({
  key: 'header',
  items: [
    {
      id: 'n1',
      label: { vi: 'Trang chủ' },
      link: { type: 'url', target: '/' },
      children: [{ id: 'n2', label: { vi: 'Con' }, href: '/con' }]
    }
  ]
})
assert.equal(siteMenu.items[0].children.length, 1)

// 4. P0 Catalog (`categories`, `products`) + private field invariants
const cat = CategoryDocSchema.parse({
  name: { vi: 'Trà Sen' },
  slug: { vi: 'tra-sen' },
  type: 'product'
})
assert.equal(cat.active, true)

const product = ProductDocSchema.parse({
  sku: 'tra-001',
  name: new Map([['vi', 'Trà Sen Tuyết']]),
  slug: new Map([['vi', 'tra-sen-tuyet']]),
  price: 250000,
  costPrice: 120000,
  stock: 15,
  variants: [{ sku: 'tra-001-a', price: 260000, costPrice: 130000 }]
})
assert.equal(product.sku, 'TRA-001')
assert.equal(product.variants[0].sku, 'TRA-001-A')
assert.ok(PRODUCT_PRIVATE_FIELDS.includes('costPrice'))
assert.ok(PRODUCT_PRIVATE_FIELDS.includes('lowStockThreshold'))

// Prototype-pollution keys stripped in PersistedLocalizedRecordSchema
const safeLoc = ProductDocSchema.parse({
  sku: 'safe-1',
  name: JSON.parse('{"vi":"OK","__proto__":"evil","constructor":"bad"}')
})
assert.equal(Object.prototype.hasOwnProperty.call(safeLoc.name, '__proto__'), false)
assert.equal(Object.prototype.hasOwnProperty.call(safeLoc.name, 'constructor'), false)

// 5. P1 Content & Commerce (`posts`, `static_pages`, `content_redirects`, `inquiries`, `promotions`, `orders`)
assert.equal(PostDocSchema.parse({ title: { vi: 'Bài 1' } }).status, 'draft')
assert.equal(StaticPageDocSchema.parse({ title: { vi: 'About' } }).showInSitemap, true)
assert.equal(
  ContentRedirectDocSchema.parse({ fromPath: '/old', toPath: '/new', statusCode: 301 }).matchType,
  'exact'
)
assert.equal(
  InquiryDocSchema.parse({
    ticketCode: 'YC-2612-0001',
    customerName: 'Synthetic User',
    subject: 'Test',
    message: 'Hello'
  }).priority,
  'normal'
)
assert.equal(
  PromotionDocSchema.parse({ code: 'summer10', name: 'Summer 10%' }).code,
  'SUMMER10'
)

const adminOrder = OrderAdminDocSchema.parse({
  orderCode: 'dh-2612-001',
  customerName: 'Synthetic Customer',
  channel: 'website',
  items: [{ productId: 'p1', sku: 'TRA-001', productName: 'Trà Sen', quantity: 2, unitPrice: 100000, lineTotal: 200000 }],
  subtotal: 200000,
  total: 200000
})
assert.equal(adminOrder.orderCode, 'DH-2612-001')
assert.equal(adminOrder.orderType, 'retail')

const tenderOrder = OrderAdminDocSchema.parse({
  orderCode: 'dh-2612-002',
  customerName: 'Synthetic Customer',
  items: [{ productId: 'p1', sku: 'TRA-001', productName: 'Trà Sen', quantity: 2, unitPrice: 100000, lineTotal: 200000 }],
  subtotal: 200000,
  total: 200000,
  orderType: 'project_tender',
  packageCode: 'PKG-001',
  investorName: 'Investor',
  receivingUnit: 'Unit',
  dueDate: '2026-12-31',
  vatRate: 10,
  linkedPurchaseOrderIds: ['po-1', 'po-2']
})
assert.equal(tenderOrder.orderType, 'project_tender')
assert.equal(tenderOrder.vatRate, 10)
assert.deepEqual(tenderOrder.linkedPurchaseOrderIds, ['po-1', 'po-2'])

const siteOrder = OrderSiteCompatDocSchema.parse({
  orderCode: 'TM-2612-AAA111',
  status: 'pending',
  paymentStatus: 'unpaid',
  paymentMethod: 'cod',
  customerName: 'Synthetic Customer',
  customerPhone: '0900000000',
  shippingAddress: { fullName: 'Synthetic', phone: '0900000000', address: '123 Demo St', city: 'Ha Noi' },
  shippingCity: 'Ha Noi',
  subtotal: 200000,
  shippingFee: 45000,
  discountAmount: 0,
  total: 245000,
  itemCount: 2,
  items: [{ productId: 'p1', name: 'Trà Sen', sku: 'TRA-001', quantity: 2, unitPrice: 100000 }]
})
assert.equal(siteOrder.shippingFee, 45000)

// 5b. New address/model/media contracts (additive, backward compatible)
const addr = CompanyAddressMapEmbedSchema.parse(
  'https://www.google.com/maps/embed?pb=!1s0x0:0x0'
)
assert.equal(
  addr,
  'https://www.google.com/maps/embed?pb=!1s0x0:0x0'
)

const compAddresses = CompanyDocSchema.parse({
  address: 'Ha Noi',
  addresses: [
    {
      label: { vi: 'Trụ sở' },
      address: '123 Demo',
      mapEmbed: 'https://www.google.com/maps/embed?pb=!1s0x0:0x0',
      isDefault: true
    }
  ]
})
assert.equal(compAddresses.addresses.length, 1)
assert.equal(compAddresses.addresses[0].isDefault, true)
assert.equal(
  compAddresses.addresses[0].mapEmbed,
  'https://www.google.com/maps/embed?pb=!1s0x0:0x0'
)

const compNoMap = CompanyDocSchema.parse({
  address: 'Ha Noi',
  addresses: [{ address: '456 Demo', mapEmbed: null }]
})
assert.equal(compNoMap.addresses[0].mapEmbed, null)

const prodModel = ProductDocSchema.parse({
  sku: 'model-1',
  model3d: {
    url: '/models/demo.glb',
    posterUrl: '/images/poster.jpg'
  }
})
assert.equal(prodModel.model3d.format, 'glb')
assert.equal(prodModel.model3d.autoRotate, false)
assert.equal(prodModel.model3d.cameraControls, true)

const mediaAsset = MediaAssetDocSchema.parse({
  name: 'demo.glb',
  url: '/models/demo.glb',
  resourceType: 'model3d',
  provider: 's3'
})
assert.equal(mediaAsset.resourceType, 'model3d')
assert.equal(mediaAsset.status, undefined)
assert.equal(mediaAsset.isFavorite, false)

// invalid URL rejected
assert.throws(() => CompanyAddressMapEmbedSchema.parse('not-a-url'))
assert.throws(() => CompanyAddressMapEmbedSchema.parse(''))

// 6. Purity & boundary verification: zero mongoose/mongodb/node:* imports
const distJs = readFileSync(join(__dirname, '../dist/catalog.js'), 'utf8')
assert.equal(/\bmongoose\b|\bmongodb\b/.test(distJs), false)
assert.equal(/\bnode:(?:fs|crypto|path)\b/.test(distJs), false)

// 7. CJS require verification
const require = createRequire(import.meta.url)
const cjsIndex = require('../dist/index.cjs')
const cjsRegistry = require('../dist/registry.cjs')
assert.equal(typeof cjsIndex.ProductDocSchema, 'object')
assert.equal(cjsRegistry.COLLECTION_REGISTRY.length, 15)

console.log('tm-data-contracts tests passed (15 collections + compatibility + purity verified)')
