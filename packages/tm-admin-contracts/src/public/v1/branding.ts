import { z } from 'zod'

/**
 * Brand metadata returned by `GET /api/v1/public/branding`.
 * Mirrors `tm-admin/lib/brandKit.ts#TenantBrandMeta`.
 */
export const TenantBrandMetaSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  tagline: z.string(),
  description: z.string(),
  primaryColor: z.string(),
  accentColor: z.string(),
  backgroundColor: z.string(),
  themeColor: z.string(),
  gradientFrom: z.string(),
  gradientTo: z.string(),
  monogram: z.string()
})
export type TenantBrandMeta = z.infer<typeof TenantBrandMetaSchema>

/**
 * Resolved tenant branding icon/logo URLs returned by `GET /api/v1/public/branding`.
 * Mirrors `tm-admin/lib/brandKit.ts#TenantBrandAssets`.
 */
export const TenantBrandAssetsSchema = z.object({
  logo: z.string(),
  appleTouchIcon: z.string(),
  pwa192: z.string(),
  pwa384: z.string(),
  pwa512: z.string(),
  pwaMaskable192: z.string(),
  pwaMaskable512: z.string()
})
export type TenantBrandAssets = z.infer<typeof TenantBrandAssetsSchema>

/**
 * Response contract for `GET /api/v1/public/branding`.
 */
export const PublicBrandingResponseSchema = z.object({
  version: z.literal('v1'),
  tenantCode: z.string().min(1),
  brand: TenantBrandMetaSchema,
  assets: TenantBrandAssetsSchema
})
export type PublicBrandingResponse = z.infer<typeof PublicBrandingResponseSchema>
