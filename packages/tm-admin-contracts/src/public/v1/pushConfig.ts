import { z } from 'zod'

/**
 * Public Web Push VAPID capability response (`GET /api/v1/public/push-config`).
 * Never exposes `privateKey`.
 */
export const PublicPushConfigResponseSchema = z.object({
  enabled: z.boolean(),
  vapidPublicKey: z.string(),
  requestId: z.string()
})
export type PublicPushConfigResponse = z.infer<typeof PublicPushConfigResponseSchema>
