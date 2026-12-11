import {
  PersistedObjectIdSchema,
  PersistedTimestampSchema
} from "./chunk-HHOUC2V5.js";

// src/commerce.ts
import { z } from "zod";
var InquiryTypeSchema = z.enum(["contact", "wholesale", "warranty", "support"]);
var InquiryPrioritySchema = z.enum(["normal", "high", "urgent"]);
var InquiryStatusSchema = z.enum(["new", "in_progress", "resolved", "archived"]);
var InquirySourceSchema = z.enum(["website", "portal", "hotline", "tm-site"]);
var INQUIRY_PRIVATE_FIELDS = ["priority", "assignee", "internalNote"];
var InquiryDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  ticketCode: z.string().trim().min(1),
  type: InquiryTypeSchema.default("contact"),
  customerName: z.string().trim().min(1),
  phone: z.string().trim().default(""),
  email: z.string().trim().default(""),
  company: z.string().trim().default(""),
  subject: z.string().trim().min(1),
  message: z.string().trim().min(1),
  priority: InquiryPrioritySchema.default("normal"),
  status: InquiryStatusSchema.default("new"),
  assignee: z.string().trim().default(""),
  internalNote: z.string().trim().default(""),
  source: InquirySourceSchema.default("website"),
  requestId: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var PromotionDiscountTypeSchema = z.enum(["percent", "fixed", "free_shipping"]);
var PromotionChannelSchema = z.enum(["all", "pos", "website", "wholesale"]);
var PromotionStatusSchema = z.enum(["active", "scheduled", "paused", "expired"]);
var PromotionDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  code: z.string().trim().min(1).toUpperCase(),
  name: z.string().trim().min(1),
  discountType: PromotionDiscountTypeSchema.default("percent"),
  discountValue: z.number().nonnegative().default(0),
  maxDiscount: z.number().nonnegative().default(0),
  minOrderValue: z.number().nonnegative().default(0),
  channel: PromotionChannelSchema.default("all"),
  maxUses: z.number().nonnegative().default(100),
  usedCount: z.number().nonnegative().default(0),
  startsAt: z.string().default(""),
  endsAt: z.string().default(""),
  status: PromotionStatusSchema.default("active"),
  note: z.string().trim().default(""),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var OrderChannelSchema = z.enum(["pos", "website", "wholesale"]);
var OrderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled"
]);
var OrderPaymentStatusSchema = z.enum(["unpaid", "partial", "paid", "refunded"]);
var ORDER_PRIVATE_FIELDS = [
  "note",
  "idempotencyKey",
  "customerPhone",
  "customerEmail",
  "packageCode",
  "investorName",
  "receivingUnit",
  "dueDate",
  "vatRate",
  "linkedPurchaseOrderIds"
];
var OrderItemAdminDocSchema = z.object({
  productId: z.string().default(""),
  sku: z.string().default(""),
  productName: z.string().min(1),
  quantity: z.number().min(1),
  unitPrice: z.number().nonnegative(),
  lineTotal: z.number().nonnegative()
});
var OrderTypeSchema = z.enum(["retail", "wholesale", "project_tender"]);
var OrderAdminDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  orderCode: z.string().trim().min(1).toUpperCase(),
  customerName: z.string().trim().min(1),
  customerPhone: z.string().trim().default(""),
  customerEmail: z.string().trim().default(""),
  channel: OrderChannelSchema.default("pos"),
  items: z.array(OrderItemAdminDocSchema).default([]),
  subtotal: z.number().nonnegative().default(0),
  discount: z.number().nonnegative().default(0),
  total: z.number().nonnegative().default(0),
  paidAmount: z.number().nonnegative().default(0),
  paymentStatus: OrderPaymentStatusSchema.default("unpaid"),
  status: OrderStatusSchema.default("pending"),
  note: z.string().default(""),
  idempotencyKey: z.string().trim().optional(),
  orderType: OrderTypeSchema.default("retail"),
  packageCode: z.string().trim().optional(),
  investorName: z.string().trim().optional(),
  receivingUnit: z.string().trim().optional(),
  dueDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  vatRate: z.number().min(0).max(100).optional(),
  linkedPurchaseOrderIds: z.array(z.string().trim().min(1)).optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var OrderItemSiteDocSchema = z.object({
  productId: z.string(),
  name: z.string().min(1),
  sku: z.string().default(""),
  variantLabel: z.string().default(""),
  quantity: z.number().min(1),
  unitPrice: z.number().nonnegative()
});
var OrderSiteCompatDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  orderCode: z.string().trim().min(1).toUpperCase(),
  code: z.string().optional(),
  status: z.enum(["pending", "confirmed", "shipping", "delivered", "completed", "cancelled"]),
  paymentStatus: OrderPaymentStatusSchema,
  paymentMethod: z.enum(["cod", "bank_transfer"]),
  customerName: z.string().trim().min(1),
  customerEmail: z.string().trim().default(""),
  customerPhone: z.string().trim(),
  phone: z.string().optional(),
  shippingAddress: z.object({
    fullName: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string()
  }),
  shippingCity: z.string(),
  note: z.string().default(""),
  promoCode: z.string().default(""),
  subtotal: z.number().nonnegative(),
  shippingFee: z.number().nonnegative(),
  discountAmount: z.number().nonnegative(),
  total: z.number().nonnegative(),
  grandTotal: z.number().nonnegative().optional(),
  currency: z.string().default("VND"),
  itemCount: z.number().int().nonnegative(),
  items: z.array(OrderItemSiteDocSchema).min(1),
  userId: z.string().default("guest"),
  source: z.string().default("tm-site"),
  requestId: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});

export {
  InquiryTypeSchema,
  InquiryPrioritySchema,
  InquiryStatusSchema,
  InquirySourceSchema,
  INQUIRY_PRIVATE_FIELDS,
  InquiryDocSchema,
  PromotionDiscountTypeSchema,
  PromotionChannelSchema,
  PromotionStatusSchema,
  PromotionDocSchema,
  OrderChannelSchema,
  OrderStatusSchema,
  OrderPaymentStatusSchema,
  ORDER_PRIVATE_FIELDS,
  OrderItemAdminDocSchema,
  OrderTypeSchema,
  OrderAdminDocSchema,
  OrderItemSiteDocSchema,
  OrderSiteCompatDocSchema
};
//# sourceMappingURL=chunk-TG7AOTF7.js.map