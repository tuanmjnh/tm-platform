import { z } from 'zod'

export const PublicRedirectsQuerySchema = z.object({
  path: z.string().max(512).optional()
})
export type PublicRedirectsQuery = z.infer<typeof PublicRedirectsQuerySchema>

export const RedirectStatusCodeSchema = z.union([
  z.literal(301),
  z.literal(302),
  z.literal(307),
  z.literal(308)
])
export type RedirectStatusCode = z.infer<typeof RedirectStatusCodeSchema>

export const RedirectMatchTypeSchema = z.enum(['exact', 'prefix'])
export type RedirectMatchType = z.infer<typeof RedirectMatchTypeSchema>

/**
 * Safe public redirect rule (`GET /api/v1/public/redirects`).
 * Deliberately excludes internal `hits`, `note`, and `legacySource`.
 */
export const PublicRedirectRuleSchema = z.object({
  fromPath: z.string().min(1),
  toPath: z.string().min(1),
  statusCode: RedirectStatusCodeSchema,
  matchType: RedirectMatchTypeSchema
})
export type PublicRedirectRule = z.infer<typeof PublicRedirectRuleSchema>

export const PublicRedirectLookupResponseSchema = z.object({
  matched: z.boolean(),
  path: z.string(),
  redirect: PublicRedirectRuleSchema.nullable()
})
export type PublicRedirectLookupResponse = z.infer<typeof PublicRedirectLookupResponseSchema>

export const PublicRedirectListResponseSchema = z.object({
  total: z.number().int().nonnegative(),
  items: z.array(PublicRedirectRuleSchema)
})
export type PublicRedirectListResponse = z.infer<typeof PublicRedirectListResponseSchema>
