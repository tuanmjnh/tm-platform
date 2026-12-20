// src/schemas.ts
import { Schema } from "mongoose";
var PAYMENT_METHODS_ENUM = ["cash", "banking", "cod", "card", "other"];
var TRANSACTION_TYPES_ENUM = ["in", "out"];
var TRANSACTION_SOURCES_ENUM = ["pos", "portal", "admin", "import"];
var PARTNER_TYPES_ENUM = ["Customer", "Supplier", "Employee", "Other"];
var TRANSACTION_STATUSES_ENUM = ["pending", "completed", "failed"];
var ORDER_STATUSES_ENUM = ["pending", "processing", "shipped", "completed", "cancelled"];
var PURCHASE_ORDER_STATUSES_ENUM = ["draft", "ordered", "receiving", "pending", "completed", "cancelled"];
var PAYMENT_STATUSES_ENUM = ["unpaid", "paid", "partial", "refunded"];
var REF_MODELS_ENUM = ["Order", "PurchaseOrder", "Other", "None"];
var PAYMENT_TYPES_ENUM = ["debt", "now", "partial"];
var INVENTORY_TRANSACTION_TYPES_ENUM = [
  "import",
  "export",
  "return_in",
  "return_out",
  "transfer_in",
  "transfer_out",
  "adjustment_inc",
  "adjustment_dec"
];
var INVENTORY_REF_MODELS_ENUM = ["PurchaseOrder", "Order", "InventoryTransfer", "InventoryAdjustment"];
var PAYMENT_GATEWAY_METHODS_ENUM = ["cod", "banking", "momo", "stripe", "paypal"];
var PAYMENT_GATEWAY_STATUSES_ENUM = ["pending", "processing", "success", "failed", "refunded", "expired"];
var QUOTATION_STATUSES_ENUM = [
  "draft",
  "submitted",
  "quoted",
  "revision_requested",
  "confirmed",
  "converted",
  "rejected",
  "expired",
  "cancelled"
];
var SHIPPING_CARRIERS_ENUM = ["viettel_post", "vnpost", "spx_express", "manual"];
var SHIPMENT_STATUSES_ENUM = [
  "ready_to_pick",
  "picking",
  "picked",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "delivery_failed",
  "returning",
  "returned",
  "cancelled"
];
var LocalizedString = { type: Map, of: String };
var LocalizedStringArray = { type: Map, of: [String] };
var TagSchema = new Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true }
}, { _id: false });
var IFileAttach = new Schema({
  public_id: { type: String, default: null },
  display_name: { type: String, default: null },
  url: { type: String, default: null },
  thumbnail_url: { type: String, default: null },
  format: { type: String, default: null },
  bytes: { type: Number, default: null },
  width: { type: Number, default: null },
  height: { type: Number, default: null },
  created_at: { type: Number, default: Date.now }
}, { _id: false });
var ChangeDataSchema = new Schema({
  at: { type: Number, default: Date.now },
  by: { type: Schema.Types.ObjectId, ref: "users" },
  ip: { type: String, default: null },
  action: { type: String, default: "update" },
  changes: { type: Schema.Types.Mixed }
}, { _id: false });
var SocialLinkSchema = new Schema({
  platform: { type: String, required: true },
  url: { type: String, required: true },
  icon: String,
  color: String,
  showInFloat: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false });
var SeoDataSchema = new Schema({
  title: LocalizedString,
  description: LocalizedString,
  keywords: LocalizedStringArray,
  image: { type: String, default: null },
  ogType: { type: String, default: "website" },
  robots: { type: String, default: "index, follow" }
}, { _id: false });
var BankAccountSchema = new Schema({
  bankName: { type: String },
  number: { type: String },
  owner: { type: String },
  qrCode: { type: Schema.Types.Mixed, default: null },
  isActive: { type: Boolean, default: true },
  isDefault: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false });
var AddressSchema = new Schema({
  isDefault: { type: Boolean, default: false },
  title: String,
  recipientName: String,
  phone: String,
  street: String,
  ward: String,
  city: String,
  country: { type: String, default: "Vietnam" },
  sort: { type: Number, default: 0 }
}, { _id: true });
var PushSubscriptionSchema = new Schema({
  endpoint: { type: String },
  keys: {
    p256dh: { type: String },
    auth: { type: String }
  },
  fcmToken: { type: String },
  deviceType: String,
  createdAt: { type: Number, default: () => Date.now() }
}, { _id: false });
var ProfileSchema = new Schema({
  fullName: { type: String, trim: true },
  phone: { type: String, trim: true },
  avatar: { type: Schema.Types.Mixed, default: null },
  gender: { type: String, enum: ["male", "female", "other"] },
  birthday: { type: Number },
  address: { type: String, trim: true },
  bio: { type: String, default: null, trim: true },
  city: { type: String, trim: true },
  country: { type: String, trim: true, default: "Vietnam" },
  social: { type: [SocialLinkSchema], default: [] },
  bankAccounts: { type: [BankAccountSchema], default: [] }
}, { _id: false });
export {
  AddressSchema,
  BankAccountSchema,
  ChangeDataSchema,
  IFileAttach,
  INVENTORY_REF_MODELS_ENUM,
  INVENTORY_TRANSACTION_TYPES_ENUM,
  LocalizedString,
  LocalizedStringArray,
  ORDER_STATUSES_ENUM,
  PARTNER_TYPES_ENUM,
  PAYMENT_GATEWAY_METHODS_ENUM,
  PAYMENT_GATEWAY_STATUSES_ENUM,
  PAYMENT_METHODS_ENUM,
  PAYMENT_STATUSES_ENUM,
  PAYMENT_TYPES_ENUM,
  PURCHASE_ORDER_STATUSES_ENUM,
  ProfileSchema,
  PushSubscriptionSchema,
  QUOTATION_STATUSES_ENUM,
  REF_MODELS_ENUM,
  SHIPMENT_STATUSES_ENUM,
  SHIPPING_CARRIERS_ENUM,
  SeoDataSchema,
  SocialLinkSchema,
  TRANSACTION_SOURCES_ENUM,
  TRANSACTION_STATUSES_ENUM,
  TRANSACTION_TYPES_ENUM,
  TagSchema
};
//# sourceMappingURL=schemas.js.map