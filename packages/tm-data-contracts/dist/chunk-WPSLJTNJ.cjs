"use strict";Object.defineProperty(exports, "__esModule", {value: true});


var _chunkKSIA2WHXcjs = require('./chunk-KSIA2WHX.cjs');

// src/commerce.ts
var _zod = require('zod');
var InquiryTypeSchema = _zod.z.enum(["contact", "wholesale", "warranty", "support"]);
var InquiryPrioritySchema = _zod.z.enum(["normal", "high", "urgent"]);
var InquiryStatusSchema = _zod.z.enum(["new", "in_progress", "resolved", "archived"]);
var InquirySourceSchema = _zod.z.enum(["website", "portal", "hotline", "tm-site"]);
var INQUIRY_PRIVATE_FIELDS = ["priority", "assignee", "internalNote"];
var InquiryDocSchema = _zod.z.object({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  ticketCode: _zod.z.string().trim().min(1),
  type: InquiryTypeSchema.default("contact"),
  customerName: _zod.z.string().trim().min(1),
  phone: _zod.z.string().trim().default(""),
  email: _zod.z.string().trim().default(""),
  company: _zod.z.string().trim().default(""),
  subject: _zod.z.string().trim().min(1),
  message: _zod.z.string().trim().min(1),
  priority: InquiryPrioritySchema.default("normal"),
  status: InquiryStatusSchema.default("new"),
  assignee: _zod.z.string().trim().default(""),
  internalNote: _zod.z.string().trim().default(""),
  source: InquirySourceSchema.default("website"),
  requestId: _zod.z.string().optional(),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});
var PromotionDiscountTypeSchema = _zod.z.enum(["percent", "fixed", "free_shipping"]);
var PromotionChannelSchema = _zod.z.enum(["all", "pos", "website", "wholesale"]);
var PromotionStatusSchema = _zod.z.enum(["active", "scheduled", "paused", "expired"]);
var PromotionDocSchema = _zod.z.object({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  code: _zod.z.string().trim().min(1).toUpperCase(),
  name: _zod.z.string().trim().min(1),
  discountType: PromotionDiscountTypeSchema.default("percent"),
  discountValue: _zod.z.number().nonnegative().default(0),
  maxDiscount: _zod.z.number().nonnegative().default(0),
  minOrderValue: _zod.z.number().nonnegative().default(0),
  channel: PromotionChannelSchema.default("all"),
  maxUses: _zod.z.number().nonnegative().default(100),
  usedCount: _zod.z.number().nonnegative().default(0),
  startsAt: _zod.z.string().default(""),
  endsAt: _zod.z.string().default(""),
  status: PromotionStatusSchema.default("active"),
  note: _zod.z.string().trim().default(""),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});
var OrderChannelSchema = _zod.z.enum(["pos", "website", "wholesale"]);
var OrderStatusSchema = _zod.z.enum([
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled"
]);
var OrderPaymentStatusSchema = _zod.z.enum(["unpaid", "partial", "paid", "refunded"]);
var ORDER_PRIVATE_FIELDS = ["note", "idempotencyKey", "customerPhone", "customerEmail"];
var OrderItemAdminDocSchema = _zod.z.object({
  productId: _zod.z.string().default(""),
  sku: _zod.z.string().default(""),
  productName: _zod.z.string().min(1),
  quantity: _zod.z.number().min(1),
  unitPrice: _zod.z.number().nonnegative(),
  lineTotal: _zod.z.number().nonnegative()
});
var OrderAdminDocSchema = _zod.z.object({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  orderCode: _zod.z.string().trim().min(1).toUpperCase(),
  customerName: _zod.z.string().trim().min(1),
  customerPhone: _zod.z.string().trim().default(""),
  customerEmail: _zod.z.string().trim().default(""),
  channel: OrderChannelSchema.default("pos"),
  items: _zod.z.array(OrderItemAdminDocSchema).default([]),
  subtotal: _zod.z.number().nonnegative().default(0),
  discount: _zod.z.number().nonnegative().default(0),
  total: _zod.z.number().nonnegative().default(0),
  paidAmount: _zod.z.number().nonnegative().default(0),
  paymentStatus: OrderPaymentStatusSchema.default("unpaid"),
  status: OrderStatusSchema.default("pending"),
  note: _zod.z.string().default(""),
  idempotencyKey: _zod.z.string().trim().optional(),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});
var OrderItemSiteDocSchema = _zod.z.object({
  productId: _zod.z.string(),
  name: _zod.z.string().min(1),
  sku: _zod.z.string().default(""),
  variantLabel: _zod.z.string().default(""),
  quantity: _zod.z.number().min(1),
  unitPrice: _zod.z.number().nonnegative()
});
var OrderSiteCompatDocSchema = _zod.z.object({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  orderCode: _zod.z.string().trim().min(1).toUpperCase(),
  code: _zod.z.string().optional(),
  status: _zod.z.enum(["pending", "confirmed", "shipping", "delivered", "completed", "cancelled"]),
  paymentStatus: OrderPaymentStatusSchema,
  paymentMethod: _zod.z.enum(["cod", "bank_transfer"]),
  customerName: _zod.z.string().trim().min(1),
  customerEmail: _zod.z.string().trim().default(""),
  customerPhone: _zod.z.string().trim(),
  phone: _zod.z.string().optional(),
  shippingAddress: _zod.z.object({
    fullName: _zod.z.string(),
    phone: _zod.z.string(),
    address: _zod.z.string(),
    city: _zod.z.string()
  }),
  shippingCity: _zod.z.string(),
  note: _zod.z.string().default(""),
  promoCode: _zod.z.string().default(""),
  subtotal: _zod.z.number().nonnegative(),
  shippingFee: _zod.z.number().nonnegative(),
  discountAmount: _zod.z.number().nonnegative(),
  total: _zod.z.number().nonnegative(),
  grandTotal: _zod.z.number().nonnegative().optional(),
  currency: _zod.z.string().default("VND"),
  itemCount: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(OrderItemSiteDocSchema).min(1),
  userId: _zod.z.string().default("guest"),
  source: _zod.z.string().default("tm-site"),
  requestId: _zod.z.string().optional(),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});




















exports.InquiryTypeSchema = InquiryTypeSchema; exports.InquiryPrioritySchema = InquiryPrioritySchema; exports.InquiryStatusSchema = InquiryStatusSchema; exports.InquirySourceSchema = InquirySourceSchema; exports.INQUIRY_PRIVATE_FIELDS = INQUIRY_PRIVATE_FIELDS; exports.InquiryDocSchema = InquiryDocSchema; exports.PromotionDiscountTypeSchema = PromotionDiscountTypeSchema; exports.PromotionChannelSchema = PromotionChannelSchema; exports.PromotionStatusSchema = PromotionStatusSchema; exports.PromotionDocSchema = PromotionDocSchema; exports.OrderChannelSchema = OrderChannelSchema; exports.OrderStatusSchema = OrderStatusSchema; exports.OrderPaymentStatusSchema = OrderPaymentStatusSchema; exports.ORDER_PRIVATE_FIELDS = ORDER_PRIVATE_FIELDS; exports.OrderItemAdminDocSchema = OrderItemAdminDocSchema; exports.OrderAdminDocSchema = OrderAdminDocSchema; exports.OrderItemSiteDocSchema = OrderItemSiteDocSchema; exports.OrderSiteCompatDocSchema = OrderSiteCompatDocSchema;
//# sourceMappingURL=chunk-WPSLJTNJ.cjs.map