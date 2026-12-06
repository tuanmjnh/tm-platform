import { z } from 'zod'

/**
 * Authenticated operational summary response (`GET /api/v1/service/summary`).
 * Mirrors `tm-admin/app/api/v1/service/summary/route.ts`.
 */
export const ServiceSummaryResponseSchema = z.object({
  version: z.literal('v1'),
  authMode: z.enum(['service_key', 'session']),
  timestamp: z.string(),
  company: z.object({
    brandName: z.string(),
    taxCode: z.string(),
    email: z.string()
  }),
  config: z.object({
    publishToWebsite: z.boolean(),
    siteShortName: z.string(),
    timezone: z.string(),
    baseCurrency: z.string(),
    defaultSiteLocale: z.string()
  }),
  counts: z.object({
    activeProducts: z.number().int().nonnegative(),
    totalProducts: z.number().int().nonnegative(),
    publishedPosts: z.number().int().nonnegative(),
    publishedPages: z.number().int().nonnegative(),
    openOrders: z.number().int().nonnegative(),
    unreadInquiries: z.number().int().nonnegative(),
    activeWarehouses: z.number().int().nonnegative()
  })
})
export type ServiceSummaryResponse = z.infer<typeof ServiceSummaryResponseSchema>
