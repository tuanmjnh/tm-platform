import { z } from 'zod'
import { LocaleCodeSchema } from '../../common.js'

export const PublicBootstrapQuerySchema = z.object({
  locale: LocaleCodeSchema.optional()
})
export type PublicBootstrapQuery = z.infer<typeof PublicBootstrapQuerySchema>

export const PublicLanguageSchema = z.object({
  code: LocaleCodeSchema,
  name: z.string(),
  nativeName: z.string(),
  isDefault: z.boolean()
})
export type PublicLanguage = z.infer<typeof PublicLanguageSchema>

export const PublicCompanyInfoSchema = z.object({
  companyName: z.string(),
  brandName: z.string(),
  email: z.string(),
  phone: z.string(),
  address: z.string(),
  about: z.string(),
  website: z.string().optional(),
  hotline: z.string().optional(),
  logo: z.string().optional()
})
export type PublicCompanyInfo = z.infer<typeof PublicCompanyInfoSchema>

export const PublicSeoConfigSchema = z.object({
  titleTemplate: z.string(),
  siteShortName: z.string()
})
export type PublicSeoConfig = z.infer<typeof PublicSeoConfigSchema>

export const PublicUrlStrategySchema = z.enum([
  'prefix_except_default',
  'prefix_all',
  'query'
])
export type PublicUrlStrategy = z.infer<typeof PublicUrlStrategySchema>

export const PublicMeasurementUnitSchema = z.enum(['metric', 'imperial'])
export type PublicMeasurementUnit = z.infer<typeof PublicMeasurementUnitSchema>

export const PublicLocalizationConfigSchema = z.object({
  fallbackLocale: z.string(),
  autoDetectLocale: z.boolean(),
  urlStrategy: PublicUrlStrategySchema,
  country: z.string(),
  measurementUnit: PublicMeasurementUnitSchema
})
export type PublicLocalizationConfig = z.infer<typeof PublicLocalizationConfigSchema>

export const PublicDateFormatSchema = z.enum([
  'DD/MM/YYYY',
  'YYYY-MM-DD',
  'MM/DD/YYYY',
  'DD MMM YYYY'
])
export type PublicDateFormat = z.infer<typeof PublicDateFormatSchema>

export const PublicTimeFormatSchema = z.enum(['24h', '12h'])
export type PublicTimeFormat = z.infer<typeof PublicTimeFormatSchema>

export const PublicFirstDayOfWeekSchema = z.enum(['monday', 'sunday'])
export type PublicFirstDayOfWeek = z.infer<typeof PublicFirstDayOfWeekSchema>

export const PublicNumberFormatSchema = z.enum(['vi-VN', 'en-US', 'de-DE', 'ja-JP'])
export type PublicNumberFormat = z.infer<typeof PublicNumberFormatSchema>

export const PublicDateTimeConfigSchema = z.object({
  timezone: z.string(),
  dateFormat: PublicDateFormatSchema,
  timeFormat: PublicTimeFormatSchema,
  firstDayOfWeek: PublicFirstDayOfWeekSchema,
  numberFormat: PublicNumberFormatSchema
})
export type PublicDateTimeConfig = z.infer<typeof PublicDateTimeConfigSchema>

export const PublicCurrencyRateSchema = z.object({
  code: z.string(),
  name: z.string(),
  symbol: z.string(),
  exchangeRate: z.number(),
  decimalPlaces: z.union([z.literal(0), z.literal(2)])
})
export type PublicCurrencyRate = z.infer<typeof PublicCurrencyRateSchema>

export const PublicCurrencyConfigSchema = z.object({
  baseCurrency: z.string(),
  currencyPosition: z.enum(['suffix', 'prefix']),
  currencySpace: z.boolean(),
  decimalPlaces: z.union([z.literal(0), z.literal(2)]),
  taxEnabled: z.boolean(),
  taxRate: z.number(),
  taxInclusive: z.boolean(),
  currencies: z.array(PublicCurrencyRateSchema)
})
export type PublicCurrencyConfig = z.infer<typeof PublicCurrencyConfigSchema>

export const PublicMenuLocationSchema = z.enum(['header', 'footer', 'quick'])
export type PublicMenuLocation = z.infer<typeof PublicMenuLocationSchema>

export const PublicMenuLinkTypeSchema = z.enum(['internal', 'category', 'external'])
export type PublicMenuLinkType = z.infer<typeof PublicMenuLinkTypeSchema>

export const PublicMenuItemSchema = z.object({
  id: z.string(),
  menuId: z.string().nullable(),
  location: PublicMenuLocationSchema,
  label: z.string(),
  href: z.string(),
  linkType: PublicMenuLinkTypeSchema,
  parentId: z.string().nullable(),
  openInNewTab: z.boolean(),
  sortOrder: z.number()
})
export type PublicMenuItem = z.infer<typeof PublicMenuItemSchema>

export const PublicMenusByLocationSchema = z.object({
  header: z.array(PublicMenuItemSchema),
  footer: z.array(PublicMenuItemSchema),
  quick: z.array(PublicMenuItemSchema)
})
export type PublicMenusByLocation = z.infer<typeof PublicMenusByLocationSchema>

export const PublicCategorySchema = z.object({
  id: z.string(),
  type: z.enum(['product', 'post']),
  parentId: z.string().nullable(),
  name: z.string(),
  slug: z.string()
})
export type PublicCategory = z.infer<typeof PublicCategorySchema>

/**
 * Response contract for `GET /api/v1/public/bootstrap`.
 */
export const PublicBootstrapResponseSchema = z.object({
  locale: z.string(),
  defaultLocale: z.string(),
  languages: z.array(PublicLanguageSchema),
  company: PublicCompanyInfoSchema.nullable(),
  seo: PublicSeoConfigSchema,
  localization: PublicLocalizationConfigSchema,
  dateTime: PublicDateTimeConfigSchema,
  currency: PublicCurrencyConfigSchema,
  menus: PublicMenusByLocationSchema,
  categories: z.array(PublicCategorySchema)
})
export type PublicBootstrapResponse = z.infer<typeof PublicBootstrapResponseSchema>
