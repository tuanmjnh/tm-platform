import { z } from 'zod'
import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedTimestampSchema
} from './common.js'

export const EditorPreferenceSchema = z.enum(['tiptap', 'tinymce'])
export type EditorPreference = z.infer<typeof EditorPreferenceSchema>

export const UrlStrategySchema = z.enum([
  'prefix_except_default',
  'prefix_all',
  'query'
])
export type UrlStrategy = z.infer<typeof UrlStrategySchema>

export const MeasurementUnitSchema = z.enum(['metric', 'imperial'])
export type MeasurementUnit = z.infer<typeof MeasurementUnitSchema>

export const DateFormatSchema = z.enum([
  'DD/MM/YYYY',
  'YYYY-MM-DD',
  'MM/DD/YYYY',
  'DD MMM YYYY'
])
export type DateFormat = z.infer<typeof DateFormatSchema>

export const CurrencyRateItemDocSchema = z.object({
  code: z.string().trim().min(1),
  name: z.string().trim().min(1),
  symbol: z.string().trim().min(1),
  exchangeRate: z.number().positive(),
  decimalPlaces: z.union([z.literal(0), z.literal(2)]).default(0),
  enabled: z.boolean().default(true)
})
export type CurrencyRateItemDoc = z.infer<typeof CurrencyRateItemDocSchema>

/**
 * Canonical persisted shape of `system_configs` collection (`key: 'primary'`).
 * Source verified in `tm-admin/server/models/SystemConfig.ts`.
 */
export const SystemConfigDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  key: z.string().default('primary'),
  defaultEditor: EditorPreferenceSchema.default('tiptap'),
  allowEditorSwitch: z.boolean().default(true),
  publishToWebsite: z.boolean().default(true),
  seoTitleTemplate: z.string().default('%s | Sen Tuấn Commerce'),
  siteShortName: z.string().default('SenTuan'),
  timezone: z.string().default('Asia/Ho_Chi_Minh'),
  localization: z
    .object({
      defaultAdminLocale: z.enum(['vi', 'en']).default('vi'),
      defaultSiteLocale: z.string().default('vi'),
      fallbackLocale: z.string().default('vi'),
      autoDetectLocale: z.boolean().default(true),
      urlStrategy: UrlStrategySchema.default('prefix_except_default'),
      country: z.string().default('VN'),
      measurementUnit: MeasurementUnitSchema.default('metric')
    })
    .default(() => ({
      defaultAdminLocale: 'vi' as const,
      defaultSiteLocale: 'vi',
      fallbackLocale: 'vi',
      autoDetectLocale: true,
      urlStrategy: 'prefix_except_default' as const,
      country: 'VN',
      measurementUnit: 'metric' as const
    })),
  dateTime: z
    .object({
      timezone: z.string().default('Asia/Ho_Chi_Minh'),
      dateFormat: DateFormatSchema.default('DD/MM/YYYY'),
      timeFormat: z.enum(['24h', '12h']).default('24h'),
      firstDayOfWeek: z.enum(['monday', 'sunday']).default('monday'),
      numberFormat: z.enum(['vi-VN', 'en-US', 'de-DE', 'ja-JP']).default('vi-VN'),
      relativeTime: z.boolean().default(true)
    })
    .default(() => ({
      timezone: 'Asia/Ho_Chi_Minh',
      dateFormat: 'DD/MM/YYYY' as const,
      timeFormat: '24h' as const,
      firstDayOfWeek: 'monday' as const,
      numberFormat: 'vi-VN' as const,
      relativeTime: true
    })),
  finance: z
    .object({
      baseCurrency: z.string().default('VND'),
      currencyPosition: z.enum(['suffix', 'prefix']).default('suffix'),
      currencySpace: z.boolean().default(true),
      decimalPlaces: z.union([z.literal(0), z.literal(2)]).default(0),
      roundingMode: z.enum(['round', 'ceil', 'floor']).default('round'),
      taxEnabled: z.boolean().default(true),
      taxRate: z.number().min(0).max(100).default(8),
      taxInclusive: z.boolean().default(true),
      fiscalYearStartMonth: z.number().int().min(1).max(12).default(1),
      orderPrefix: z.string().default('DH-'),
      purchasePrefix: z.string().default('PO-'),
      financePrefix: z.string().default('TC-'),
      currencies: z.array(CurrencyRateItemDocSchema).default([])
    })
    .default(() => ({
      baseCurrency: 'VND',
      currencyPosition: 'suffix' as const,
      currencySpace: true,
      decimalPlaces: 0 as const,
      roundingMode: 'round' as const,
      taxEnabled: true,
      taxRate: 8,
      taxInclusive: true,
      fiscalYearStartMonth: 1,
      orderPrefix: 'DH-',
      purchasePrefix: 'PO-',
      financePrefix: 'TC-',
      currencies: []
    })),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type SystemConfigDoc = z.infer<typeof SystemConfigDocSchema>

export const COMPANY_PRIVATE_FIELDS = ['taxCode', 'bankAccounts'] as const

export const CompanyAddressMapEmbedSchema = z
  .string()
  .trim()
  .max(2048)
  .url()
  .nullable()
  .optional()
export type CompanyAddressMapEmbed = z.infer<typeof CompanyAddressMapEmbedSchema>

export const CompanyAddressDocSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  label: PersistedLocalizedRecordSchema.optional(),
  address: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  fullAddress: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().max(160).optional(),
  mapEmbed: CompanyAddressMapEmbedSchema.optional(),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0)
})
export type CompanyAddressDoc = z.infer<typeof CompanyAddressDocSchema>

export const CompanyAddressLegacyItemSchema = z.object({
  address: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  fullAddress: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  isDefault: z.boolean().optional(),
  sort: z.number().optional(),
  sortOrder: z.number().int().optional(),
  mapEmbed: CompanyAddressMapEmbedSchema.optional()
})

/**
 * Canonical persisted shape of `companies` collection.
 * Supports canonical `tm-admin` fields (`key: 'primary'`, `companyName`, `address: string`)
 * plus verified legacy aliases (`name`, `shortName`, `desc`, `address[]`) read by `legacyCompat` & `tm-site`.
 */
export const CompanyDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  key: z.string().default('primary'),
  companyName: PersistedLocalizedRecordSchema.optional(),
  name: PersistedLocalizedRecordSchema.optional(),
  brandName: z.string().optional(),
  shortName: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  taxCode: z.string().default(''),
  email: z.string().default(''),
  phone: z.string().default(''),
  hotline: z.string().optional(),
  fax: z.string().optional(),
  address: z
    .union([
      z.string(),
      PersistedLocalizedRecordSchema,
      z.array(z.union([z.string(), CompanyAddressLegacyItemSchema]))
    ])
    .default(''),
  addresses: z.array(CompanyAddressDocSchema).optional(),
  about: PersistedLocalizedRecordSchema.optional(),
  desc: PersistedLocalizedRecordSchema.optional(),
  website: z.string().optional(),
  logo: z.string().optional(),
  favicon: z.string().optional(),
  slogan: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  banner: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type CompanyDoc = z.infer<typeof CompanyDocSchema>

/**
 * Canonical persisted shape of `languages` collection (alias: `locales`).
 * Source verified in `tm-admin/server/models/Language.ts`.
 */
export const LanguageDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  code: z.string().trim().min(1).toLowerCase(),
  name: z.string().trim().min(1),
  nativeName: z.string().trim().min(1),
  enabled: z.boolean().default(true),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type LanguageDoc = z.infer<typeof LanguageDocSchema>
