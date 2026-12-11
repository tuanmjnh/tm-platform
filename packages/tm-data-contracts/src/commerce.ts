import { z } from 'zod'
import {
  PersistedObjectIdSchema,
  PersistedTimestampSchema
} from './common.js'

export const InquiryTypeSchema = z.enum(['contact', 'wholesale', 'warranty', 'support'])
export type InquiryType = z.infer<typeof InquiryTypeSchema>

export const InquiryPrioritySchema = z.enum(['normal', 'high', 'urgent'])
export type InquiryPriority = z.infer<typeof InquiryPrioritySchema>

export const InquiryStatusSchema = z.enum(['new', 'in_progress', 'resolved', 'archived'])
export type InquiryStatus = z.infer<typeof InquiryStatusSchema>

export const InquirySourceSchema = z.enum(['website', 'portal', 'hotline', 'tm-site'])
export type InquirySource = z.infer<typeof InquirySourceSchema>

export const INQUIRY_PRIVATE_FIELDS = ['priority', 'assignee', 'internalNote'] as const

/**
 * Canonical persisted shape of `inquiries` collection.
 * Source verified in `tm-admin/server/models/Inquiry.ts` and `tm-site/server/db/tm-admin-repository.ts`.
 */
export const InquiryDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  ticketCode: z.string().trim().min(1),
  type: InquiryTypeSchema.default('contact'),
  customerName: z.string().trim().min(1),
  phone: z.string().trim().default(''),
  email: z.string().trim().default(''),
  company: z.string().trim().default(''),
  subject: z.string().trim().min(1),
  message: z.string().trim().min(1),
  priority: InquiryPrioritySchema.default('normal'),
  status: InquiryStatusSchema.default('new'),
  assignee: z.string().trim().default(''),
  internalNote: z.string().trim().default(''),
  source: InquirySourceSchema.default('website'),
  requestId: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type InquiryDoc = z.infer<typeof InquiryDocSchema>

export const PromotionDiscountTypeSchema = z.enum(['percent', 'fixed', 'free_shipping'])
export type PromotionDiscountType = z.infer<typeof PromotionDiscountTypeSchema>

export const PromotionChannelSchema = z.enum(['all', 'pos', 'website', 'wholesale'])
export type PromotionChannel = z.infer<typeof PromotionChannelSchema>

export const PromotionStatusSchema = z.enum(['active', 'scheduled', 'paused', 'expired'])
export type PromotionStatus = z.infer<typeof PromotionStatusSchema>

/**
 * Canonical persisted shape of `promotions` collection.
 * Source verified in `tm-admin/server/models/Promotion.ts`.
 */
export const PromotionDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  code: z.string().trim().min(1).toUpperCase(),
  name: z.string().trim().min(1),
  discountType: PromotionDiscountTypeSchema.default('percent'),
  discountValue: z.number().nonnegative().default(0),
  maxDiscount: z.number().nonnegative().default(0),
  minOrderValue: z.number().nonnegative().default(0),
  channel: PromotionChannelSchema.default('all'),
  maxUses: z.number().nonnegative().default(100),
  usedCount: z.number().nonnegative().default(0),
  startsAt: z.string().default(''),
  endsAt: z.string().default(''),
  status: PromotionStatusSchema.default('active'),
  note: z.string().trim().default(''),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type PromotionDoc = z.infer<typeof PromotionDocSchema>

export const OrderChannelSchema = z.enum(['pos', 'website', 'wholesale'])
export type OrderChannel = z.infer<typeof OrderChannelSchema>

export const OrderStatusSchema = z.enum([
  'pending',
  'confirmed',
  'shipping',
  'completed',
  'cancelled'
])
export type OrderStatus = z.infer<typeof OrderStatusSchema>

export const OrderPaymentStatusSchema = z.enum(['unpaid', 'partial', 'paid', 'refunded'])
export type OrderPaymentStatus = z.infer<typeof OrderPaymentStatusSchema>

export const ORDER_PRIVATE_FIELDS = [
  'note',
  'idempotencyKey',
  'customerPhone',
  'customerEmail',
  'packageCode',
  'investorName',
  'receivingUnit',
  'dueDate',
  'vatRate',
  'linkedPurchaseOrderIds'
] as const

/**
 * Order item written by `tm-admin/server/models/Order.ts`.
 */
export const OrderItemAdminDocSchema = z.object({
  productId: z.string().default(''),
  sku: z.string().default(''),
  productName: z.string().min(1),
  quantity: z.number().min(1),
  unitPrice: z.number().nonnegative(),
  lineTotal: z.number().nonnegative()
})
export type OrderItemAdminDoc = z.infer<typeof OrderItemAdminDocSchema>

export const OrderTypeSchema = z.enum(['retail', 'wholesale', 'project_tender'])
export type OrderType = z.infer<typeof OrderTypeSchema>

/**
 * Canonical persisted shape of `orders` collection owned by `tm-admin/server/models/Order.ts`.
 */
export const OrderAdminDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  orderCode: z.string().trim().min(1).toUpperCase(),
  customerName: z.string().trim().min(1),
  customerPhone: z.string().trim().default(''),
  customerEmail: z.string().trim().default(''),
  channel: OrderChannelSchema.default('pos'),
  items: z.array(OrderItemAdminDocSchema).default([]),
  subtotal: z.number().nonnegative().default(0),
  discount: z.number().nonnegative().default(0),
  total: z.number().nonnegative().default(0),
  paidAmount: z.number().nonnegative().default(0),
  paymentStatus: OrderPaymentStatusSchema.default('unpaid'),
  status: OrderStatusSchema.default('pending'),
  note: z.string().default(''),
  idempotencyKey: z.string().trim().optional(),
  orderType: OrderTypeSchema.default('retail'),
  packageCode: z.string().trim().optional(),
  investorName: z.string().trim().optional(),
  receivingUnit: z.string().trim().optional(),
  dueDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  vatRate: z.number().min(0).max(100).optional(),
  linkedPurchaseOrderIds: z.array(z.string().trim().min(1)).optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type OrderAdminDoc = z.infer<typeof OrderAdminDocSchema>

/**
 * Order line shape currently written by `tm-site/server/db/tm-admin-repository.ts#createPublicOrderInMongo`.
 * Documented for D5 reconciliation: uses `name` + `variantLabel` instead of `productName` + `lineTotal`.
 */
export const OrderItemSiteDocSchema = z.object({
  productId: z.string(),
  name: z.string().min(1),
  sku: z.string().default(''),
  variantLabel: z.string().default(''),
  quantity: z.number().min(1),
  unitPrice: z.number().nonnegative()
})
export type OrderItemSiteDoc = z.infer<typeof OrderItemSiteDocSchema>

/**
 * Compatibility document shape observed in `tm-site/server/db/tm-admin-repository.ts`.
 * Awaiting owner decision `D5` to converge `discount` vs `discountAmount`, `shippingFee`,
 * `promoCode`, `paymentMethod`, and `channel: 'website'`.
 */
export const OrderSiteCompatDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  orderCode: z.string().trim().min(1).toUpperCase(),
  code: z.string().optional(),
  status: z.enum(['pending', 'confirmed', 'shipping', 'delivered', 'completed', 'cancelled']),
  paymentStatus: OrderPaymentStatusSchema,
  paymentMethod: z.enum(['cod', 'bank_transfer']),
  customerName: z.string().trim().min(1),
  customerEmail: z.string().trim().default(''),
  customerPhone: z.string().trim(),
  phone: z.string().optional(),
  shippingAddress: z.object({
    fullName: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string()
  }),
  shippingCity: z.string(),
  note: z.string().default(''),
  promoCode: z.string().default(''),
  subtotal: z.number().nonnegative(),
  shippingFee: z.number().nonnegative(),
  discountAmount: z.number().nonnegative(),
  total: z.number().nonnegative(),
  grandTotal: z.number().nonnegative().optional(),
  currency: z.string().default('VND'),
  itemCount: z.number().int().nonnegative(),
  items: z.array(OrderItemSiteDocSchema).min(1),
  userId: z.string().default('guest'),
  source: z.string().default('tm-site'),
  requestId: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type OrderSiteCompatDoc = z.infer<typeof OrderSiteCompatDocSchema>
