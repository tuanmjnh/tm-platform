import { z } from 'zod'
import { LocalizedTextSchema } from '../../common.js'

export const ServiceCatalogStatusSchema = z.enum(['active', 'draft', 'out_of_stock'])
export type ServiceCatalogStatus = z.infer<typeof ServiceCatalogStatusSchema>

export const ServiceCatalogSortSchema = z.enum([
  'updated_desc',
  'price_asc',
  'price_desc',
  'stock_asc',
  'sku_asc'
])
export type ServiceCatalogSort = z.infer<typeof ServiceCatalogSortSchema>

export const ServiceCatalogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: ServiceCatalogStatusSchema.optional(),
  sort: ServiceCatalogSortSchema.optional()
})
export type ServiceCatalogQuery = z.infer<typeof ServiceCatalogQuerySchema>

/**
 * Authenticated service catalog feed item (`GET /api/v1/service/catalog`).
 * Mirrors `tm-admin/app/api/v1/service/catalog/route.ts` for TM-Site SSR & ERP sync.
 * Excludes `costPrice`. Note `R-06`: `price`/`compareAtPrice` carry raw TM-Admin numeric values.
 */
export const ServiceCatalogItemSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: LocalizedTextSchema,
  slug: LocalizedTextSchema,
  description: LocalizedTextSchema,
  categoryId: z.string(),
  categoryName: z.string(),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative(),
  stock: z.number().nonnegative(),
  lowStockThreshold: z.number().nonnegative(),
  status: ServiceCatalogStatusSchema,
  updatedAt: z.string().nullable()
})
export type ServiceCatalogItem = z.infer<typeof ServiceCatalogItemSchema>

export const ServiceCatalogResponseSchema = z.object({
  version: z.literal('v1'),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  total: z.number().int().nonnegative(),
  items: z.array(ServiceCatalogItemSchema)
})
export type ServiceCatalogResponse = z.infer<typeof ServiceCatalogResponseSchema>
