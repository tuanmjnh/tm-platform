// src/cms-only/DocumentTemplate.ts
import mongoose from "mongoose";
var DocumentTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, trim: true },
  type: { type: String, enum: ["quotation", "order", "invoice"], default: "quotation", index: true },
  isDefault: { type: Boolean, default: false },
  primaryColor: { type: String, default: "#0284c7" },
  showLogo: { type: Boolean, default: true },
  title: { type: String, default: "B\u1EA2NG B\xC1O GI\xC1" },
  subtitle: { type: String, default: "" },
  companyName: { type: String, default: "" },
  companyAddress: { type: String, default: "" },
  companyPhone: { type: String, default: "" },
  companyEmail: { type: String, default: "" },
  companyTaxCode: { type: String, default: "" },
  companyWebsite: { type: String, default: "" },
  showSku: { type: Boolean, default: true },
  showThumbnail: { type: Boolean, default: false },
  showUom: { type: Boolean, default: true },
  showUnitPrice: { type: Boolean, default: true },
  showDiscount: { type: Boolean, default: true },
  showTotalInWords: { type: Boolean, default: true },
  showBankAccounts: { type: Boolean, default: true },
  terms: { type: String, default: "" },
  notes: { type: String, default: "" },
  showSignatures: { type: Boolean, default: true },
  senderTitle: { type: String, default: "Ng\u01B0\u1EDDi l\u1EADp b\xE1o gi\xE1" },
  receiverTitle: { type: String, default: "Kh\xE1ch h\xE0ng x\xE1c nh\u1EADn" },
  accountantTitle: { type: String, default: "K\u1EBF to\xE1n tr\u01B0\u1EDFng" },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, {
  timestamps: { currentTime: () => Date.now() }
});
var DocumentTemplate = mongoose.models.document_templates || mongoose.model("document_templates", DocumentTemplateSchema);

// src/cms-only/History.ts
import mongoose2 from "mongoose";
var HistorySchema = new mongoose2.Schema({
  docId: { type: mongoose2.Schema.Types.ObjectId, required: true, index: true },
  modelName: { type: String, required: true, index: true },
  ip: { type: String },
  by: {
    _id: { type: mongoose2.Schema.Types.ObjectId, required: true },
    name: String,
    username: String,
    avatar: String
  },
  at: { type: Number, required: true, index: true },
  action: { type: String, required: true, index: true },
  changes: { type: mongoose2.Schema.Types.Mixed }
}, { timestamps: { currentTime: () => Date.now() } });
HistorySchema.index({ docId: 1, modelName: 1, at: -1 });
HistorySchema.index({ "by._id": 1 });
var History = mongoose2.models.histories || mongoose2.model("histories", HistorySchema);

// src/cms-only/Quotation.ts
import mongoose3 from "mongoose";

// src/schemas.ts
import { Schema } from "mongoose";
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

// src/cms-only/Quotation.ts
var QuotationItemSchema = new mongoose3.Schema({
  itemId: { type: mongoose3.Schema.Types.ObjectId, ref: "items", required: true },
  variantId: { type: mongoose3.Schema.Types.ObjectId, default: null },
  supplierId: { type: mongoose3.Schema.Types.ObjectId, ref: "suppliers", default: null },
  itemName: { type: String, required: true },
  sku: { type: String, default: "" },
  attributes: { type: mongoose3.Schema.Types.Mixed, default: {} },
  thumbnail: { type: String, default: "" },
  uom: { type: String, default: "" },
  importPrice: { type: Number, default: 0 },
  basePrice: { type: Number, default: 0 },
  quotedPrice: { type: Number, default: 0 },
  requestedPrice: { type: Number, default: null },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  note: { type: String, default: "" }
}, { _id: true });
var QuotationSchema = new mongoose3.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  version: {
    type: Number,
    default: 1
  },
  customerId: {
    type: mongoose3.Schema.Types.ObjectId,
    ref: "customers",
    required: true,
    index: true
  },
  userId: {
    type: mongoose3.Schema.Types.ObjectId,
    ref: "users",
    required: true
  },
  assignedStaffId: {
    type: mongoose3.Schema.Types.ObjectId,
    ref: "users",
    default: null
  },
  channel: {
    type: String,
    enum: ["admin", "portal"],
    default: "admin"
  },
  status: {
    type: String,
    enum: QUOTATION_STATUSES_ENUM,
    default: "draft",
    index: true
  },
  validUntil: {
    type: Number,
    default: null
  },
  warehouseId: {
    type: mongoose3.Schema.Types.ObjectId,
    ref: "warehouses",
    default: null
  },
  convertedOrderId: {
    type: mongoose3.Schema.Types.ObjectId,
    ref: "orders",
    default: null
  },
  items: [QuotationItemSchema],
  itemsPrice: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  totalAmount: { type: Number, default: 0 },
  estimatedCost: { type: Number, default: 0 },
  estimatedProfit: { type: Number, default: 0 },
  shippingAddress: {
    fullName: { type: String, default: "" },
    phone: { type: String, default: "" },
    street: { type: String, default: "" },
    ward: { type: String, default: "" },
    district: { type: String, default: "" },
    city: { type: String, default: "" },
    country: { type: String, default: "Vietnam" }
  },
  customerNote: { type: String, default: "" },
  adminNote: { type: String, default: "" },
  internalNote: { type: String, default: "" },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Number, default: null },
  history: [ChangeDataSchema]
}, {
  timestamps: { currentTime: () => Date.now() }
});
QuotationSchema.index({ customerId: 1, createdAt: -1 });
QuotationSchema.index({ status: 1, createdAt: -1 });
QuotationSchema.index({ isDeleted: 1, status: 1 });
var Quotation = mongoose3.models.quotations || mongoose3.model("quotations", QuotationSchema);

// src/cms-only/Shipment.ts
import mongoose4 from "mongoose";
var ShipmentTrackingLogSchema = new mongoose4.Schema({
  timestamp: { type: Number, default: Date.now },
  status: { type: String, required: true },
  rawStatus: { type: String, default: "" },
  location: { type: String, default: "" },
  description: { type: String, default: "" },
  actorName: { type: String, default: "" },
  podImages: { type: [String], default: [] }
}, { _id: false });
var ShipmentStopItemSchema = new mongoose4.Schema({
  itemId: { type: mongoose4.Schema.Types.ObjectId, ref: "items", required: false },
  itemName: { type: String, required: true },
  unit: { type: String, default: "" },
  quantity: { type: Number, default: 1 }
}, { _id: false });
var ShipmentStopSchema = new mongoose4.Schema({
  stopCode: { type: String, default: "" },
  label: { type: String, required: true },
  siteNotes: { type: String, default: "" },
  recipientName: { type: String, default: "" },
  recipientPhone: { type: String, default: "" },
  address: { type: String, default: "" },
  items: { type: [ShipmentStopItemSchema], default: [] },
  status: {
    type: String,
    enum: ["pending", "in_transit", "delivered", "failed"],
    default: "pending"
  },
  deliveredAt: { type: Number, default: null },
  note: { type: String, default: "" },
  podImages: { type: [String], default: [] }
});
var ShipmentSchema = new mongoose4.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  orderId: {
    type: mongoose4.Schema.Types.ObjectId,
    ref: "orders",
    required: true,
    index: true
  },
  orderCode: {
    type: String,
    required: true
  },
  warehouseId: {
    type: mongoose4.Schema.Types.ObjectId,
    ref: "warehouses"
  },
  carrierCode: {
    type: String,
    enum: SHIPPING_CARRIERS_ENUM,
    required: true,
    index: true
  },
  carrierName: {
    type: String,
    required: true
  },
  deliveryMode: {
    type: String,
    enum: ["self", "carrier"],
    default: "carrier",
    index: true
  },
  tripIndex: {
    type: Number,
    default: 1
  },
  serviceCode: {
    type: String,
    default: ""
  },
  serviceName: {
    type: String,
    default: ""
  },
  trackingNumber: {
    type: String,
    default: "",
    index: true
  },
  status: {
    type: String,
    enum: SHIPMENT_STATUSES_ENUM,
    default: "ready_to_pick",
    index: true
  },
  rawStatus: {
    type: String,
    default: ""
  },
  codAmount: {
    type: Number,
    default: 0
  },
  shippingFee: {
    type: Number,
    default: 0
  },
  weight: {
    type: Number,
    default: 500
  },
  dimensions: {
    length: { type: Number, default: 20 },
    width: { type: Number, default: 15 },
    height: { type: Number, default: 10 }
  },
  driver: {
    staffId: { type: mongoose4.Schema.Types.ObjectId, ref: "users", required: false },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    vehiclePlate: { type: String, default: "" },
    vehicleType: { type: String, default: "" }
  },
  scheduledAt: {
    type: Number,
    default: null
  },
  stops: {
    type: [ShipmentStopSchema],
    default: []
  },
  podImages: {
    type: [String],
    default: []
  },
  notes: {
    type: String,
    default: ""
  },
  currentLocation: {
    type: String,
    default: ""
  },
  estimatedDeliveryAt: {
    type: Number,
    default: null
  },
  deliveredAt: {
    type: Number,
    default: null
  },
  labelUrl: {
    type: String,
    default: ""
  },
  trackingLogs: {
    type: [ShipmentTrackingLogSchema],
    default: []
  },
  rawResponse: {
    type: mongoose4.Schema.Types.Mixed,
    default: {}
  },
  createdBy: {
    type: mongoose4.Schema.Types.ObjectId,
    ref: "users"
  },
  history: [ChangeDataSchema]
}, {
  timestamps: { currentTime: () => Date.now() }
});
ShipmentSchema.index({ carrierCode: 1, trackingNumber: 1 });
ShipmentSchema.index({ orderId: 1, createdAt: -1 });
ShipmentSchema.index({ deliveryMode: 1, status: 1, createdAt: -1 });
ShipmentSchema.index({ "driver.staffId": 1, status: 1 });
var Shipment = mongoose4.models.shipments || mongoose4.model("shipments", ShipmentSchema);

// src/cms-only/ShippingCarrier.ts
import mongoose5 from "mongoose";
var ShippingCarrierSchema = new mongoose5.Schema({
  code: {
    type: String,
    enum: SHIPPING_CARRIERS_ENUM,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  logo: {
    type: String,
    default: ""
  },
  environment: {
    type: String,
    enum: ["sandbox", "production"],
    default: "sandbox"
  },
  isConnected: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: false
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  credentials: {
    username: { type: String, default: "" },
    password: { type: String, default: "" },
    appId: { type: String, default: "" },
    appSecret: { type: String, default: "" },
    customerCode: { type: String, default: "" },
    accessToken: { type: String, default: "" },
    tokenExpiresAt: { type: Number, default: 0 },
    webhookSecret: { type: String, default: "" }
  },
  warehouseMappings: [{
    warehouseId: { type: mongoose5.Schema.Types.ObjectId, ref: "warehouses" },
    carrierStoreId: { type: String, default: "" },
    senderName: { type: String, default: "" },
    senderPhone: { type: String, default: "" },
    provinceCode: { type: String, default: "" },
    districtCode: { type: String, default: "" },
    wardCode: { type: String, default: "" },
    address: { type: String, default: "" }
  }],
  settings: {
    defaultServiceCode: { type: String, default: "" },
    payer: { type: String, enum: ["shop", "customer"], default: "shop" },
    autoCompleteOrderOnDelivered: { type: Boolean, default: true },
    defaultNote: { type: String, default: "Cho xem h\xE0ng, kh\xF4ng cho th\u1EED h\xE0ng" }
  },
  history: [ChangeDataSchema]
}, {
  timestamps: { currentTime: () => Date.now() },
  toJSON: {
    transform(_doc, ret) {
      if (ret.credentials) {
        if (ret.credentials.password) ret.credentials.password = "********";
        if (ret.credentials.appSecret) ret.credentials.appSecret = "********";
        if (ret.credentials.accessToken) ret.credentials.accessToken = "********";
        if (ret.credentials.webhookSecret) ret.credentials.webhookSecret = "********";
      }
      return ret;
    }
  }
});
var ShippingCarrier = mongoose5.models.shipping_carriers || mongoose5.model("shipping_carriers", ShippingCarrierSchema);

// src/cms-only/WebAuthnCredential.ts
import mongoose6 from "mongoose";
var WebAuthnCredentialSchema = new mongoose6.Schema({
  user: {
    type: mongoose6.Schema.Types.ObjectId,
    ref: "users",
    required: true,
    index: true
  },
  credentialId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  publicKey: {
    type: String,
    required: true
  },
  counter: {
    type: Number,
    default: 0
  },
  transports: {
    type: [String],
    default: []
  },
  deviceName: {
    type: String,
    default: "Passkey"
  },
  aaguid: {
    type: String,
    default: null
  },
  createdAt: {
    type: Number,
    default: () => Date.now()
  },
  lastUsedAt: {
    type: Number,
    default: null
  }
}, {
  timestamps: { currentTime: () => Date.now() }
});
WebAuthnCredentialSchema.index({ user: 1, createdAt: -1 });
var WebAuthnCredential = mongoose6.models.webauthn_credentials || mongoose6.model("webauthn_credentials", WebAuthnCredentialSchema);
export {
  DocumentTemplate,
  History,
  HistorySchema,
  Quotation,
  Shipment,
  ShippingCarrier,
  WebAuthnCredential
};
//# sourceMappingURL=cms.js.map