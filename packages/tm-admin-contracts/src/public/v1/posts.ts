import { z } from 'zod'
import {
  LocaleCodeSchema,
  PublicPaginationQuerySchema,
  PublicTimestampSchema
} from '../../common.js'

export const PublicPostsQuerySchema = PublicPaginationQuerySchema.extend({
  locale: LocaleCodeSchema.optional(),
  slug: z.string().trim().max(200).optional()
})
export type PublicPostsQuery = z.infer<typeof PublicPostsQuerySchema>

export const PublicPostFormatSchema = z.enum([
  'standard',
  'gallery',
  'video',
  'audio',
  'quote',
  'link',
  'dynamic'
])
export type PublicPostFormat = z.infer<typeof PublicPostFormatSchema>

/**
 * Published post DTO (`GET /api/v1/public/posts`).
 */
export const PublicPostSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string(),
  body: z.string(),
  thumbnail: z.string(),
  gallery: z.array(z.string()),
  format: PublicPostFormatSchema,
  tags: z.array(z.string()),
  category: z.string(),
  author: z.string(),
  updatedAt: PublicTimestampSchema
})
export type PublicPost = z.infer<typeof PublicPostSchema>

export const PublicPostsResponseSchema = z.object({
  locale: z.string(),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(50),
  total: z.number().int().nonnegative(),
  items: z.array(PublicPostSchema)
})
export type PublicPostsResponse = z.infer<typeof PublicPostsResponseSchema>
