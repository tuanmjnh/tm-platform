import { z } from 'zod'

export const ServiceOrderStatusSchema = z.enum([
  'pending',
  'confirmed',
  'shipping',
  'completed',
  'cancelled'
])
export type ServiceOrderStatus = z.infer<typeof ServiceOrderStatusSchema>

export const ServiceOrderChannelSchema = z.enum(['pos', 'website', 'wholesale'])
export type ServiceOrderChannel = z.infer<typeof ServiceOrderChannelSchema>

export const ServiceOrderPaymentStatusSchema = z.enum([
  'unpaid',
  'partial',
  'paid',
  'refunded'
])
export type ServiceOrderPaymentStatus = z.infer<typeof ServiceOrderPaymentStatusSchema>

export const ServiceOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: ServiceOrderStatusSchema.optional(),
  channel: ServiceOrderChannelSchema.optional()
})
export type ServiceOrdersQuery = z.infer<typeof ServiceOrdersQuerySchema>

/**
 * Authenticated read-only ERP reconciliation item (`GET /api/v1/service/orders`).
 * Mirrors `tm-admin/app/api/v1/service/orders/route.ts`.
 * Checkout/order mutations remain blocked by `D5`; money fields preserve `R-06` raw values.
 */
export const ServiceOrderSummaryItemSchema = z.object({
  id: z.string(),
  orderCode: z.string(),
  customerName: z.string(),
  channel: ServiceOrderChannelSchema,
  status: ServiceOrderStatusSchema,
  paymentStatus: ServiceOrderPaymentStatusSchema,
  subtotal: z.number().nonnegative(),
  discount: z.number().nonnegative(),
  total: z.number().nonnegative(),
  itemCount: z.number().int().nonnegative(),
  createdAt: z.string().nullable()
})
export type ServiceOrderSummaryItem = z.infer<typeof ServiceOrderSummaryItemSchema>

export const ServiceOrdersResponseSchema = z.object({
  version: z.literal('v1'),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  total: z.number().int().nonnegative(),
  items: z.array(ServiceOrderSummaryItemSchema)
})
export type ServiceOrdersResponse = z.infer<typeof ServiceOrdersResponseSchema>
