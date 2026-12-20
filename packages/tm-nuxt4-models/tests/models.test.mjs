import test from 'node:test'
import assert from 'node:assert/strict'
import { createUserSchema, toSlug, toNormalize, PAYMENT_METHODS_ENUM } from '../dist/index.js'

test('helpers normalize and slugify Vietnamese text', () => {
  assert.equal(toNormalize('Đèn LED Trang Trí'), 'den led trang tri')
  assert.equal(toSlug('Đèn LED Trang Trí 2026!'), 'den-led-trang-tri-2026')
})

test('schemas export expected enums', () => {
  assert.ok(PAYMENT_METHODS_ENUM.includes('cash'))
  assert.ok(PAYMENT_METHODS_ENUM.includes('cod'))
})

test('createUserSchema supports website (no hasher) and CMS (totp + custom hasher)', () => {
  const webSchema = createUserSchema({ includeTotp: false })
  assert.equal(Boolean(webSchema.path('totpSecret')), false)
  assert.equal(Boolean(webSchema.methods.comparePassword), false)

  const cmsSchema = createUserSchema({
    includeTotp: true,
    passwordHasher: {
      hash: async (p) => `hashed:${p}`,
      compare: async (p, h) => h === `hashed:${p}`
    }
  })
  assert.equal(Boolean(cmsSchema.path('totpSecret')), true)
  assert.equal(Boolean(cmsSchema.path('recoveryCodes')), true)
  assert.equal(typeof cmsSchema.methods.comparePassword, 'function')
})
