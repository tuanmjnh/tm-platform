import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  FORBIDDEN_PUBLIC_FIELDS,
  PUBLIC_API_CONTRACT_VERSION,
  PublicAdminClientError,
  PublicBootstrapResponseSchema,
  PublicBrandingResponseSchema,
  PublicCreateInquiryRequestSchema,
  PublicCreateInquiryResponseSchema,
  PublicPagesResponseSchema,
  PublicPostsResponseSchema,
  PublicProductSchema,
  PublicProductsResponseSchema,
  PublicPushConfigResponseSchema,
  PublicRedirectListResponseSchema,
  PublicRedirectLookupResponseSchema,
  assertNoPrivatePublicFields,
  createPublicAdminClient,
  findForbiddenPublicFields,
  parsePublicContract
} from '../dist/public/v1.js'
import * as commonOnly from '../dist/common.js'
import * as typesRuntime from '../dist/types.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

assert.equal(PUBLIC_API_CONTRACT_VERSION, 'v1')
assert.equal(typeof commonOnly.LocaleCodeSchema, 'object')
// Pure ./types export must emit zero runtime exports or zod dependencies
assert.deepEqual(Object.keys(typesRuntime), [])

const brandingFixture = {
  version: 'v1',
  tenantCode: 'default',
  brand: {
    name: 'TM-Admin',
    shortName: 'TM-Admin',
    tagline: 'Unified commerce & content',
    description: 'Platform',
    primaryColor: '#4f46e5',
    accentColor: '#06b6d4',
    backgroundColor: '#0f172a',
    themeColor: '#0f172a',
    gradientFrom: '#1e1b4b',
    gradientTo: '#4f46e5',
    monogram: 'TM'
  },
  assets: {
    logo: '/tenants/default/logo.svg',
    appleTouchIcon: '/tenants/default/apple-touch-icon.png',
    pwa192: '/tenants/default/pwa-192.png',
    pwa384: '/tenants/default/pwa-384.png',
    pwa512: '/tenants/default/pwa-512.png',
    pwaMaskable192: '/tenants/default/pwa-maskable-192.png',
    pwaMaskable512: '/tenants/default/pwa-maskable-512.png'
  }
}

const pushFixture = {
  enabled: true,
  vapidPublicKey: 'BExamplePublicKey123',
  requestId: 'req-1'
}

const bootstrapFixture = {
  locale: 'vi',
  defaultLocale: 'vi',
  languages: [
    { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', isDefault: true },
    { code: 'en', name: 'English', nativeName: 'English', isDefault: false }
  ],
  company: {
    companyName: 'Sen Tuấn',
    brandName: 'Sen Tuấn',
    email: 'hello@example.com',
    phone: '0900000000',
    address: 'Hà Nội',
    about: 'Synthetic demo company',
    website: 'https://example.com'
  },
  seo: { titleTemplate: '%s | Sen Tuấn', siteShortName: 'SenTuan' },
  localization: {
    fallbackLocale: 'vi',
    autoDetectLocale: true,
    urlStrategy: 'prefix_except_default',
    country: 'VN',
    measurementUnit: 'metric'
  },
  dateTime: {
    timezone: 'Asia/Ho_Chi_Minh',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    firstDayOfWeek: 'monday',
    numberFormat: 'vi-VN'
  },
  currency: {
    baseCurrency: 'VND',
    currencyPosition: 'suffix',
    currencySpace: true,
    decimalPlaces: 0,
    taxEnabled: true,
    taxRate: 8,
    taxInclusive: true,
    currencies: [
      { code: 'VND', name: 'Việt Nam Đồng', symbol: '₫', exchangeRate: 1, decimalPlaces: 0 }
    ]
  },
  menus: {
    header: [
      {
        id: 'm1',
        menuId: null,
        location: 'header',
        label: 'Sản phẩm',
        href: '/san-pham',
        linkType: 'internal',
        parentId: null,
        openInNewTab: false,
        sortOrder: 1
      }
    ],
    footer: [],
    quick: []
  },
  categories: [
    { id: 'c1', type: 'product', parentId: null, name: 'Trà Sen', slug: 'tra-sen' }
  ]
}

const productFixture = {
  id: 'p1',
  sku: 'TRA-001',
  barcode: '893000000001',
  uom: 'hộp',
  productType: 'variable',
  name: 'Trà Sen Tuyết',
  slug: 'tra-sen-tuyet',
  description: '<p>Trà sen</p>',
  categoryId: 'c1',
  categoryName: 'Trà Sen',
  price: 250000,
  compareAtPrice: 300000,
  inStock: true,
  stock: 25,
  status: 'active',
  thumbnail: '/media/tra.jpg',
  gallery: ['/media/tra.jpg'],
  tags: ['tea'],
  attributes: [{ k: 'Xuất xứ', v: 'Tây Hồ', g: 'Chung' }],
  options: [{ title: 'Trọng lượng', code: 'weight', values: ['100g'] }],
  variants: [
    {
      sku: 'TRA-001-100G',
      barcode: '893000000002',
      label: '100g',
      attributes: [{ k: 'Trọng lượng', v: '100g' }],
      price: 250000,
      compareAtPrice: 300000,
      inStock: true,
      stock: 25,
      thumbnail: '/media/tra.jpg'
    }
  ],
  seo: { metaTitle: 'Trà Sen Tuyết', metaDescription: 'Mô tả', keywords: ['tra sen'] }
}

const pagesFixture = {
  locale: 'vi',
  total: 1,
  items: [
    {
      id: 'pg1',
      title: 'Giới thiệu',
      slug: 'gioi-thieu',
      body: '<p>Nội dung</p>',
      template: 'standard',
      showInSitemap: true,
      seo: { title: 'Giới thiệu', description: 'Mô tả' },
      updatedAt: '2026-12-06T00:00:00.000Z'
    }
  ]
}

const postsFixture = {
  locale: 'vi',
  page: 1,
  limit: 20,
  total: 1,
  items: [
    {
      id: 'ps1',
      title: 'Câu chuyện trà',
      slug: 'cau-chuyen-tra',
      excerpt: 'Tóm tắt',
      body: '<p>Chi tiết</p>',
      thumbnail: '/media/post.jpg',
      gallery: [],
      format: 'standard',
      tags: ['story'],
      category: 'Tin tức',
      author: 'Editorial',
      updatedAt: new Date('2026-12-06T00:00:00.000Z')
    }
  ]
}

const redirectLookupFixture = {
  matched: true,
  path: '/old-tra',
  redirect: {
    fromPath: '/old-tra',
    toPath: '/tra-sen-tuyet',
    statusCode: 301,
    matchType: 'exact'
  }
}

const redirectListFixture = {
  total: 1,
  items: [redirectLookupFixture.redirect]
}

// 1. All v1 schemas parse synthetic payloads cleanly
assert.equal(PublicBrandingResponseSchema.parse(brandingFixture).tenantCode, 'default')
assert.equal(PublicPushConfigResponseSchema.parse(pushFixture).enabled, true)
assert.equal(PublicBootstrapResponseSchema.parse(bootstrapFixture).seo.siteShortName, 'SenTuan')
assert.equal(
  PublicProductsResponseSchema.parse({ locale: 'vi', page: 1, limit: 20, total: 1, items: [productFixture] }).items.length,
  1
)
assert.equal(PublicPagesResponseSchema.parse(pagesFixture).total, 1)
assert.equal(typeof PublicPostsResponseSchema.parse(postsFixture).items[0].updatedAt, 'string')
assert.equal(PublicRedirectLookupResponseSchema.parse(redirectLookupFixture).matched, true)
assert.equal(PublicRedirectListResponseSchema.parse(redirectListFixture).total, 1)

// 2. Privacy & security guards
assert.throws(
  () => PublicProductSchema.parse({ ...productFixture, status: 'draft' }),
  'draft product must never satisfy PublicProductSchema'
)

const leakedProduct = {
  ...productFixture,
  costPrice: 120000,
  lowStockThreshold: 5,
  variants: [{ ...productFixture.variants[0], costPrice: 110000 }]
}
const strippedProduct = parsePublicContract(PublicProductSchema, leakedProduct)
assert.equal('costPrice' in strippedProduct, false)
assert.equal('lowStockThreshold' in strippedProduct, false)
assert.equal('costPrice' in strippedProduct.variants[0], false)

const detectedPaths = findForbiddenPublicFields(leakedProduct).sort()
assert.deepEqual(detectedPaths, ['$.costPrice', '$.lowStockThreshold', '$.variants[0].costPrice'])
assert.throws(() => assertNoPrivatePublicFields(leakedProduct))
assertNoPrivatePublicFields(productFixture)
assert.ok(FORBIDDEN_PUBLIC_FIELDS.includes('costPrice'))
assert.ok(FORBIDDEN_PUBLIC_FIELDS.includes('privateKey'))

// 3. Public inquiry input must strip injected internal workflow fields
const inquiryInput = PublicCreateInquiryRequestSchema.parse({
  type: 'wholesale',
  customerName: 'Nguyen Van A',
  email: 'a@example.com',
  subject: 'Hỏi giá sỉ',
  message: 'Cần báo giá 50 hộp',
  status: 'resolved',
  assignee: 'admin',
  internalNote: 'bypass',
  priority: 'urgent',
  source: 'portal'
})
assert.equal('status' in inquiryInput, false)
assert.equal('assignee' in inquiryInput, false)
assert.equal('internalNote' in inquiryInput, false)
assert.equal('priority' in inquiryInput, false)
assert.equal('source' in inquiryInput, false)
assert.equal(
  PublicCreateInquiryResponseSchema.parse({
    ok: true,
    ticketCode: 'YC-2612-1001',
    status: 'new',
    createdAt: '2026-12-06T08:00:00.000Z'
  }).ticketCode,
  'YC-2612-1001'
)

// 4. Prototype-pollution guard on locale codes
assert.equal(commonOnly.LocaleCodeSchema.safeParse('__proto__').success, false)
assert.equal(commonOnly.LocaleCodeSchema.safeParse('constructor').success, false)

// 5. Typed fetch client tests (mocked HTTP)
const seenRequests = []
const mockClient = createPublicAdminClient({
  baseUrl: 'https://admin.example.com/',
  defaultLocale: 'vi',
  fetch: async (url, init) => {
    seenRequests.push({ url: String(url), method: init?.method, body: init?.body })
    const u = String(url)
    if (u.includes('/bootstrap')) {
      return new Response(JSON.stringify(bootstrapFixture), { status: 200 })
    }
    if (u.includes('/products')) {
      return new Response(
        JSON.stringify({ locale: 'vi', page: 1, limit: 12, total: 1, items: [productFixture] }),
        { status: 200 }
      )
    }
    if (u.includes('/redirects?path=')) {
      return new Response(JSON.stringify(redirectLookupFixture), { status: 200 })
    }
    if (u.includes('/inquiries')) {
      return new Response(
        JSON.stringify({
          ok: true,
          ticketCode: 'YC-2612-9999',
          status: 'new',
          createdAt: '2026-12-06T09:00:00.000Z'
        }),
        { status: 201 }
      )
    }
    if (u.includes('/branding')) {
      return new Response(JSON.stringify({ error: 'Public API disabled' }), { status: 404 })
    }
    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
  }
})

const boot = await mockClient.getBootstrap()
assert.equal(boot.locale, 'vi')
const prods = await mockClient.getProducts({ page: 1, limit: 12 })
assert.equal(prods.items[0].sku, 'TRA-001')
const redir = await mockClient.lookupRedirect('/old-tra')
assert.equal(redir.redirect?.toPath, '/tra-sen-tuyet')
const createdInquiry = await mockClient.submitInquiry({
  customerName: 'Tran B',
  subject: 'Hỗ trợ',
  message: 'Xin chào'
})
assert.equal(createdInquiry.ticketCode, 'YC-2612-9999')

await assert.rejects(
  () => mockClient.getBranding(),
  (err) => err instanceof PublicAdminClientError && err.status === 404 && err.code === 'http_error'
)
await assert.rejects(
  () => mockClient.lookupRedirect('   '),
  (err) => err instanceof PublicAdminClientError && err.code === 'invalid_request_input'
)

// 6. Browser / SSR / CJS boundary check: zero node:* or mongoose imports in source files
const distJs = readFileSync(join(__dirname, '../dist/public/v1.js'), 'utf8')
assert.equal(/\bnode:(?:fs|crypto|path|http|https)\b/.test(distJs), false)
assert.equal(/\bmongoose\b|\bmongodb\b/.test(distJs), false)

const require = createRequire(import.meta.url)
const cjsV1 = require('../dist/public/v1.cjs')
const cjsRoot = require('../dist/index.cjs')
const cjsTypes = require('../dist/types.cjs')
assert.equal(cjsV1.PUBLIC_API_CONTRACT_VERSION, 'v1')
assert.equal(typeof cjsRoot.createPublicAdminClient, 'function')
assert.deepEqual(Object.keys(cjsTypes), [])

console.log('tm-admin-contracts v1 tests passed')
