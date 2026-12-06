import { z } from 'zod'
import { LocaleCodeSchema, PublicPaginationQuerySchema } from '../../common.js'

export const PublicProductsQuerySchema = PublicPaginationQuerySchema.extend({
  locale: LocaleCodeSchema.optional(),
  categoryId: z.string().trim().max(64).optional()
})
export type PublicProductsQuery = z.infer<typeof PublicProductsQuerySchema>

export const PublicProductAttributeSchema = z.object({
  k: z.string(),
  v: z.string(),
  g: z.string().optional()
})
export type PublicProductAttribute = z.infer<typeof PublicProductAttributeSchema>

export const PublicProductVariantAttributeSchema = z.object({
  k: z.string(),
  v: z.string()
})
export type PublicProductVariantAttribute = z.infer<typeof PublicProductVariantAttributeSchema>

export const PublicProductOptionSchema = z.object({
  title: z.string(),
  code: z.string(),
  values: z.array(z.string())
})
export type PublicProductOption = z.infer<typeof PublicProductOptionSchema>

/**
 * Public variant projection.
 * Deliberately excludes `costPrice` and `lastImportPrice`.
 * `price` / `compareAtPrice` reflect raw TM-Admin numeric values (`R-06` note).
 */
export const PublicProductVariantSchema = z.object({
  sku: z.string(),
  barcode: z.string(),
  label: z.string(),
  attributes: z.array(PublicProductVariantAttributeSchema),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative(),
  inStock: z.boolean(),
  stock: z.number().nonnegative(),
  thumbnail: z.string()
})
export type PublicProductVariant = z.infer<typeof PublicProductVariantSchema>

export const PublicProductSeoSchema = z.object({
  metaTitle: z.string(),
  metaDescription: z.string(),
  keywords: z.array(z.string())
})
export type PublicProductSeo = z.infer<typeof PublicProductSeoSchema>

/**
 * Only `'active'` and `'out_of_stock'` products are publishable; `'draft'` is excluded.
 */
export const PublicProductStatusSchema = z.enum(['active', 'out_of_stock'])
export type PublicProductStatus = z.infer<typeof PublicProductStatusSchema>

/**
 * Public product item contract returned by `GET /api/v1/public/products`.
 * Deliberately excludes internal `costPrice`, `lowStockThreshold`, `slugIndex`, and `editorPreference`.
 */
export const PublicProductSchema = z.object({
  id: z.string(),
  sku: z.string(),
  barcode: z.string(),
  uom: z.string(),
  productType: z.enum(['simple', 'variable']),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative(),
  inStock: z.boolean(),
  stock: z.number().nonnegative(),
  status: PublicProductStatusSchema,
  thumbnail: z.string(),
  gallery: z.array(z.string()),
  tags: z.array(z.string()),
  attributes: z.array(PublicProductAttributeSchema),
  options: z.array(PublicProductOptionSchema),
  variants: z.array(PublicProductVariantSchema),
  seo: PublicProductSeoSchema
})
export type PublicProduct = z.infer<typeof PublicProductSchema>

export const PublicProductsResponseSchema = z.object({
  locale: z.string(),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(50),
  total: z.number().int().nonnegative(),
  items: z.array(PublicProductSchema)
})
export type PublicProductsResponse = z.infer<typeof PublicProductsResponseSchema>
