import assert from 'node:assert/strict'
import {
  clampPagination,
  formatCurrencyAmount,
  formatSeoTitle,
  isSafeLocaleKey,
  normalizeLocalizedRecord,
  normalizeRedirectFromPath,
  normalizeRedirectToPath,
  resolveLocalized,
  sanitizePublicHref
} from '../dist/index.js'

// Localization helpers
assert.equal(isSafeLocaleKey('vi'), true)
assert.equal(isSafeLocaleKey('en-US'), true)
assert.equal(isSafeLocaleKey('__proto__'), false)
assert.equal(isSafeLocaleKey('constructor'), false)

const map = new Map([
  ['VI', 'Xin chào'],
  ['en', 'Hello'],
  ['__proto__', 'evil']
])
const normalized = normalizeLocalizedRecord(map)
assert.deepEqual(normalized, { vi: 'Xin chào', en: 'Hello' })
assert.equal(Object.prototype.hasOwnProperty.call(normalized, '__proto__'), false)

assert.equal(resolveLocalized({ vi: 'Cà phê', en: 'Coffee' }, 'en', 'vi'), 'Coffee')
assert.equal(resolveLocalized({ vi: 'Cà phê', en: '  ' }, 'en', 'vi'), 'Cà phê')
assert.equal(resolveLocalized({ ja: 'コーヒー' }, 'en', 'vi'), 'コーヒー')
assert.equal(resolveLocalized({}, 'en', 'vi', 'Fallback'), 'Fallback')

// Currency display (R-06: no implicit scaling or FX conversion)
assert.equal(formatCurrencyAmount(150000, { symbol: '₫', decimalPlaces: 0, position: 'suffix', space: true, numberFormat: 'vi-VN' }), '150.000 ₫')
assert.equal(formatCurrencyAmount(19.5, { symbol: '$', decimalPlaces: 2, position: 'prefix', space: false, numberFormat: 'en-US' }), '$19.50')
assert.equal(formatCurrencyAmount(null, { fallback: 'Liên hệ' }), 'Liên hệ')

// Public href & redirect path normalization
assert.equal(sanitizePublicHref('javascript:alert(1)'), '/')
assert.equal(sanitizePublicHref('data:text/html,<script>'), '/')
assert.equal(sanitizePublicHref('//evil.example.com'), '/')
assert.equal(sanitizePublicHref('san-pham/tra-sen'), '/san-pham/tra-sen')
assert.equal(sanitizePublicHref('https://example.com/p'), 'https://example.com/p')
assert.equal(sanitizePublicHref('mailto:hi@example.com'), 'mailto:hi@example.com')

assert.equal(normalizeRedirectFromPath('https://old.site/old-slug/'), '/old-slug')
assert.equal(normalizeRedirectFromPath('//bad'), '')
assert.equal(normalizeRedirectToPath('new-slug/'), '/new-slug')
assert.equal(normalizeRedirectToPath('javascript:alert(1)'), '')
assert.equal(normalizeRedirectToPath('https://new.site/path'), 'https://new.site/path')

// SEO & pagination
assert.equal(formatSeoTitle('Trà Sen', '%s | Sen Tuấn'), 'Trà Sen | Sen Tuấn')
assert.equal(formatSeoTitle('', '%s | Sen Tuấn', 'Sen Tuấn'), 'Sen Tuấn')
assert.deepEqual(clampPagination({ page: '-3', limit: '999', maxLimit: 50 }), { page: 1, limit: 50, skip: 0 })
assert.deepEqual(clampPagination({ page: '3', limit: '10', maxLimit: 50 }), { page: 3, limit: 10, skip: 20 })

console.log('tm-core shared web/localization/currency helpers passed')
