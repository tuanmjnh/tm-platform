import { z } from 'zod'
import { LocaleCodeSchema, PublicTimestampSchema } from '../../common.js'

export const PublicPagesQuerySchema = z.object({
  locale: LocaleCodeSchema.optional(),
  slug: z.string().trim().max(200).optional()
})
export type PublicPagesQuery = z.infer<typeof PublicPagesQuerySchema>

export const PublicPageTemplateSchema = z.enum([
  'standard',
  'landing',
  'policy',
  'contact'
])
export type PublicPageTemplate = z.infer<typeof PublicPageTemplateSchema>

export const PublicPageSeoSchema = z.object({
  title: z.string(),
  description: z.string()
})
export type PublicPageSeo = z.infer<typeof PublicPageSeoSchema>

/**
 * Published static page DTO (`GET /api/v1/public/pages`).
 */
export const PublicStaticPageSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  body: z.string(),
  template: PublicPageTemplateSchema,
  showInSitemap: z.boolean(),
  seo: PublicPageSeoSchema,
  updatedAt: PublicTimestampSchema
})
export type PublicStaticPage = z.infer<typeof PublicStaticPageSchema>

export const PublicPagesResponseSchema = z.object({
  locale: z.string(),
  total: z.number().int().nonnegative(),
  items: z.array(PublicStaticPageSchema)
})
export type PublicPagesResponse = z.infer<typeof PublicPagesResponseSchema>
