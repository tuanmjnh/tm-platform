"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/schemas.ts
var schemas_exports = {};
__export(schemas_exports, {
  AddressSchema: () => AddressSchema,
  BankAccountSchema: () => BankAccountSchema,
  ChangeDataSchema: () => ChangeDataSchema,
  IFileAttach: () => IFileAttach,
  INVENTORY_REF_MODELS_ENUM: () => INVENTORY_REF_MODELS_ENUM,
  INVENTORY_TRANSACTION_TYPES_ENUM: () => INVENTORY_TRANSACTION_TYPES_ENUM,
  LocalizedString: () => LocalizedString,
  LocalizedStringArray: () => LocalizedStringArray,
  ORDER_STATUSES_ENUM: () => ORDER_STATUSES_ENUM,
  PARTNER_TYPES_ENUM: () => PARTNER_TYPES_ENUM,
  PAYMENT_GATEWAY_METHODS_ENUM: () => PAYMENT_GATEWAY_METHODS_ENUM,
  PAYMENT_GATEWAY_STATUSES_ENUM: () => PAYMENT_GATEWAY_STATUSES_ENUM,
  PAYMENT_METHODS_ENUM: () => PAYMENT_METHODS_ENUM,
  PAYMENT_STATUSES_ENUM: () => PAYMENT_STATUSES_ENUM,
  PAYMENT_TYPES_ENUM: () => PAYMENT_TYPES_ENUM,
  PURCHASE_ORDER_STATUSES_ENUM: () => PURCHASE_ORDER_STATUSES_ENUM,
  ProfileSchema: () => ProfileSchema,
  PushSubscriptionSchema: () => PushSubscriptionSchema,
  QUOTATION_STATUSES_ENUM: () => QUOTATION_STATUSES_ENUM,
  REF_MODELS_ENUM: () => REF_MODELS_ENUM,
  SHIPMENT_STATUSES_ENUM: () => SHIPMENT_STATUSES_ENUM,
  SHIPPING_CARRIERS_ENUM: () => SHIPPING_CARRIERS_ENUM,
  SeoDataSchema: () => SeoDataSchema,
  SocialLinkSchema: () => SocialLinkSchema,
  TRANSACTION_SOURCES_ENUM: () => TRANSACTION_SOURCES_ENUM,
  TRANSACTION_STATUSES_ENUM: () => TRANSACTION_STATUSES_ENUM,
  TRANSACTION_TYPES_ENUM: () => TRANSACTION_TYPES_ENUM,
  TagSchema: () => TagSchema
});
module.exports = __toCommonJS(schemas_exports);
var import_mongoose = require("mongoose");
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
var TagSchema = new import_mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true }
}, { _id: false });
var IFileAttach = new import_mongoose.Schema({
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
var ChangeDataSchema = new import_mongoose.Schema({
  at: { type: Number, default: Date.now },
  by: { type: import_mongoose.Schema.Types.ObjectId, ref: "users" },
  ip: { type: String, default: null },
  action: { type: String, default: "update" },
  changes: { type: import_mongoose.Schema.Types.Mixed }
}, { _id: false });
var SocialLinkSchema = new import_mongoose.Schema({
  platform: { type: String, required: true },
  url: { type: String, required: true },
  icon: String,
  color: String,
  showInFloat: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false });
var SeoDataSchema = new import_mongoose.Schema({
  title: LocalizedString,
  description: LocalizedString,
  keywords: LocalizedStringArray,
  image: { type: String, default: null },
  ogType: { type: String, default: "website" },
  robots: { type: String, default: "index, follow" }
}, { _id: false });
var BankAccountSchema = new import_mongoose.Schema({
  bankName: { type: String },
  number: { type: String },
  owner: { type: String },
  qrCode: { type: import_mongoose.Schema.Types.Mixed, default: null },
  isActive: { type: Boolean, default: true },
  isDefault: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false });
var AddressSchema = new import_mongoose.Schema({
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
var PushSubscriptionSchema = new import_mongoose.Schema({
  endpoint: { type: String },
  keys: {
    p256dh: { type: String },
    auth: { type: String }
  },
  fcmToken: { type: String },
  deviceType: String,
  createdAt: { type: Number, default: () => Date.now() }
}, { _id: false });
var ProfileSchema = new import_mongoose.Schema({
  fullName: { type: String, trim: true },
  phone: { type: String, trim: true },
  avatar: { type: import_mongoose.Schema.Types.Mixed, default: null },
  gender: { type: String, enum: ["male", "female", "other"] },
  birthday: { type: Number },
  address: { type: String, trim: true },
  bio: { type: String, default: null, trim: true },
  city: { type: String, trim: true },
  country: { type: String, trim: true, default: "Vietnam" },
  social: { type: [SocialLinkSchema], default: [] },
  bankAccounts: { type: [BankAccountSchema], default: [] }
}, { _id: false });
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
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
});
//# sourceMappingURL=schemas.cjs.map