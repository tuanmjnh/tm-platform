// src/helpers.ts
import mongoose from "mongoose";
function getOrCreateModel(name, schema, connection = mongoose.connection) {
  const existing = connection.models[name];
  if (existing) return existing;
  return connection.model(name, schema);
}
function toNormalize(input) {
  return String(input || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().trim();
}
function toSlug(input) {
  return toNormalize(input).replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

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

// src/user.ts
import mongoose2 from "mongoose";
function createUserSchema(options = {}) {
  const { includeTotp = true, passwordHasher } = options;
  const definition = {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    salt: { type: String },
    type: {
      type: String,
      enum: ["root", "admin", "staff", "member", "customer", "supplier"],
      default: "member"
    },
    isRoot: { type: Boolean, default: false },
    roleId: { type: mongoose2.Schema.Types.ObjectId, ref: "roles", default: null },
    warehouseId: { type: mongoose2.Schema.Types.ObjectId, ref: "warehouses", default: null },
    supplierId: { type: mongoose2.Schema.Types.ObjectId, ref: "suppliers", default: null },
    customerId: { type: mongoose2.Schema.Types.ObjectId, ref: "customers", default: null },
    profile: { type: ProfileSchema, default: () => ({}) },
    pushSubscriptions: { type: [PushSubscriptionSchema], default: [] },
    settings: { type: mongoose2.Schema.Types.Mixed, default: () => ({}) },
    lastLoginAt: { type: Number },
    lastLoginIp: { type: String },
    lastChangePassAt: { type: Number },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    history: { type: [ChangeDataSchema], default: [] }
  };
  if (includeTotp) {
    definition.totpSecret = { type: String, default: null };
    definition.totpEnabled = { type: Boolean, default: false };
    definition.recoveryCodes = { type: [String], default: [] };
  }
  const schema = new mongoose2.Schema(definition, {
    timestamps: { currentTime: () => Date.now() }
  });
  schema.index({ roleId: 1, isActive: 1 });
  schema.index({ lastLoginAt: -1 });
  schema.index({ isActive: 1, lastLoginAt: -1 });
  if (passwordHasher) {
    schema.pre("save", async function() {
      if (!this.isModified("password")) return;
      this.password = await passwordHasher.hash(this.password);
    });
    schema.methods.comparePassword = async function(candidatePassword) {
      return passwordHasher.compare(candidatePassword, this.password);
    };
  }
  schema.methods.toJSON = function() {
    const obj = this.toObject();
    delete obj.password;
    delete obj.salt;
    delete obj.totpSecret;
    delete obj.recoveryCodes;
    return obj;
  };
  return schema;
}
function createUserModel(options = {}, connection = mongoose2.connection) {
  return getOrCreateModel("users", createUserSchema(options), connection);
}

// src/core/Attendance.ts
import mongoose3 from "mongoose";
var AttendanceSchema = new mongoose3.Schema({
  userId: { type: mongoose3.Schema.Types.ObjectId, ref: "users", required: true },
  date: { type: String, required: true, index: true },
  // YYYY-MM-DD
  checkIn: { type: Number },
  checkOut: { type: Number },
  status: {
    type: String,
    enum: ["present", "late", "leave"],
    default: "present",
    index: true
  },
  warehouseId: { type: mongoose3.Schema.Types.ObjectId, ref: "warehouses", index: true }
}, { timestamps: { currentTime: () => Date.now() } });
AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
var Attendance = mongoose3.models.attendances || mongoose3.model("attendances", AttendanceSchema);

// src/core/Cart.ts
import mongoose4 from "mongoose";
var CartSchema = new mongoose4.Schema({
  userId: { type: mongoose4.Schema.Types.ObjectId, ref: "users", index: true },
  sessionId: { type: String, index: true },
  items: [{
    itemId: { type: mongoose4.Schema.Types.ObjectId, ref: "items" },
    variantId: { type: mongoose4.Schema.Types.ObjectId },
    // Link to Item.variants._id
    quantity: { type: Number, min: 1, default: 1 },
    updatedAt: { type: Number, default: () => Date.now() }
  }],
  updatedAt: { type: Number },
  createdAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
var Cart = mongoose4.models.carts || mongoose4.model("carts", CartSchema);

// src/core/Connect.ts
import mongoose5 from "mongoose";
var ConnectSchema = new mongoose5.Schema({
  key: { type: String, required: true, unique: true, index: true },
  provider: { type: String, required: true, index: true },
  code: { type: String },
  title: { type: String, required: true },
  clientID: { type: String, default: null },
  credentials: { type: Object, default: null },
  authUri: { type: String },
  redirectUris: [{ type: String }],
  profile: { type: Object, default: null },
  config: { type: Object, default: null },
  sort: { type: Number, default: 0 },
  isConnected: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
var Connect = mongoose5.models.connects || mongoose5.model("connects", ConnectSchema);

// src/core/Counter.ts
import mongoose6 from "mongoose";
var CounterSchema = new mongoose6.Schema({
  counterName: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
  period: { type: String }
});
var Counter = mongoose6.models.counters || mongoose6.model("counters", CounterSchema);

// src/core/Customer.ts
import mongoose7 from "mongoose";
var CustomerSchema = new mongoose7.Schema({
  userId: { type: mongoose7.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  // Addresses for E-commerce
  addresses: [AddressSchema],
  // CRM
  customerSegment: { type: mongoose7.Schema.Types.ObjectId, ref: "customer_segments" },
  loyaltyPoints: { type: Number, default: 0 },
  // Metrics
  metrics: {
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastOrderAt: Number
  },
  note: { type: String },
  // Status
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Number, default: null },
  // History
  history: { type: [ChangeDataSchema], default: [] }
  // Timestamps
}, { timestamps: { currentTime: () => Date.now() } });
CustomerSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.__v;
  if (obj.isDeleted === false) delete obj.deletedAt;
  return obj;
};
var Customer = mongoose7.models.customers || mongoose7.model("customers", CustomerSchema);

// src/core/CustomerSegment.ts
import mongoose8 from "mongoose";
var CustomerSegmentSchema = new mongoose8.Schema({
  title: { type: String, required: true },
  code: { type: String, unique: true, required: true, uppercase: true },
  description: String,
  defaultDiscountPercent: { type: Number, default: 0 },
  freeShipping: { type: Boolean, default: false },
  thumbnail: { type: Object, default: null },
  gallery: [{ type: Object, default: null }],
  autoJoinCriteria: { minSpent: { type: Number, default: 0 }, minOrders: { type: Number, default: 0 } },
  sort: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
var CustomerSegment = mongoose8.models.customer_segments || mongoose8.model("customer_segments", CustomerSegmentSchema);

// src/core/Keywords.ts
import mongoose9 from "mongoose";
var KeywordsSchema = new mongoose9.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, lowercase: true, trim: true },
  type: { type: String, enum: ["tag", "keyword", "hashtag"], default: "tag", required: true },
  // Scope defines where this tag should be suggested
  scope: { type: String, enum: ["item", "content", "share"], default: "share", required: true, index: true },
  description: { type: String, trim: true },
  color: { type: String, default: "#3B82F6" },
  // Usage count (for sorting popular tags)
  count: { type: Number, default: 0 },
  history: { type: [ChangeDataSchema], default: [] },
  isDeleted: { type: Boolean, default: false },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
KeywordsSchema.index({ slug: 1, type: 1 }, { unique: true });
KeywordsSchema.index({ type: 1, scope: 1 });
KeywordsSchema.index({ title: "text", slug: "text" });
KeywordsSchema.pre("validate", async function() {
  const doc = this;
  if (!doc.slug && doc.title) doc.slug = toSlug(doc.title);
});
var Keywords = mongoose9.models.keywords || mongoose9.model("keywords", KeywordsSchema);

// src/core/Media.ts
import mongoose10 from "mongoose";
var MediaSchema = new mongoose10.Schema({
  filename: { type: String, required: true },
  path: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  // Bytes
  type: { type: String, enum: ["image", "video", "document", "other"], default: "other" },
  ownerId: { type: mongoose10.Schema.Types.ObjectId, ref: "users", required: true },
  metadata: { width: Number, height: Number, duration: Number },
  isPublic: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
MediaSchema.index({ filename: "text", type: 1 });
var Media = mongoose10.models.medias || mongoose10.model("medias", MediaSchema);

// src/core/Menu.ts
import mongoose11 from "mongoose";
var MenuSchema = new mongoose11.Schema({
  title: LocalizedString,
  slug: LocalizedString,
  position: { type: String, default: null },
  isActive: { type: Boolean, default: true },
  sort: { type: Number, default: 0 },
  // items: [{ type: Schema.Types.ObjectId, ref: 'menu_items' }], // List of root items or all items? Usually references to roots or all.
  settings: {
    autoAddPages: { type: Boolean, default: false },
    showTitle: { type: Boolean, default: false },
    defaultVisible: { type: Boolean, default: true },
    permissionType: { type: String, enum: ["public", "guest", "auth", "auth_roles"], default: "public" },
    defaultRoles: [{ type: mongoose11.Schema.Types.ObjectId, ref: "roles" }]
  },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null },
  searchString: { type: String }
}, { timestamps: { currentTime: () => Date.now() } });
MenuSchema.index({ position: 1, isActive: 1 });
MenuSchema.index({ "slug.$**": 1 });
MenuSchema.index({ searchString: "text" });
MenuSchema.pre("save", async function() {
  const menu = this;
  if (menu.title) {
    if (!menu.slug) menu.slug = {};
    const titleObj = menu.title instanceof Map ? Object.fromEntries(menu.title) : menu.title;
    const slugObj = menu.slug instanceof Map ? Object.fromEntries(menu.slug) : menu.slug || {};
    for (const lang of Object.keys(slugObj)) {
      const val = slugObj[lang];
      if (val) {
        const slugVal = toSlug(val);
        if (menu.slug instanceof Map) menu.slug.set(lang, slugVal);
        else menu.slug[lang] = slugVal;
        slugObj[lang] = slugVal;
      }
    }
    for (const [lang, text] of Object.entries(titleObj)) {
      if (text && !slugObj[lang]) {
        const slugVal = toSlug(text);
        if (menu.slug instanceof Map) menu.slug.set(lang, slugVal);
        else menu.slug[lang] = slugVal;
        slugObj[lang] = slugVal;
      }
    }
    const searchParts = [];
    Object.values(titleObj).forEach((val) => {
      if (typeof val === "string") searchParts.push(val);
    });
    if (searchParts.length > 0) {
      menu.searchString = toNormalize(searchParts.join(" "));
    }
  }
});
MenuSchema.virtual("itemsCount", {
  ref: "menu_items",
  localField: "_id",
  foreignField: "menu",
  count: true
  // Set to true to just get the number, not the array
});
var Menu = mongoose11.models.menus || mongoose11.model("menus", MenuSchema);

// src/core/MenuItem.ts
import mongoose12 from "mongoose";
var MenuItemSchema = new mongoose12.Schema({
  menu: { type: mongoose12.Schema.Types.ObjectId, ref: "menus", required: true },
  pid: { type: mongoose12.Schema.Types.ObjectId, ref: "menu_items", default: null },
  title: { ...LocalizedString, required: true },
  type: { type: String, required: true },
  // enum: ['url', 'post', 'item', 'category', 'tag', 'page'],
  // Link targets
  url: LocalizedString,
  refId: { type: mongoose12.Schema.Types.ObjectId, refPath: "type" },
  // Generic reference based on 'type'
  tags: [{ type: mongoose12.Schema.Types.ObjectId, ref: "keywords" }],
  // Multiple tags
  // Display options
  target: { type: String, default: "_self" },
  // enum: ['_self', '_blank', '_parent', '_top'],
  icon: String,
  cssClass: String,
  // Ordering
  sort: { type: Number, default: 0 },
  // Visibility
  isVisible: { type: Boolean, default: true },
  // permission
  permission: {
    // Type of object being viewed
    type: {
      type: String,
      enum: ["public", "auth", "guest"],
      default: "public",
      required: true
    },
    // List of roles allowed (only applies when type = 'auth')
    roles: [{ type: mongoose12.Schema.Types.ObjectId, ref: "roles" }]
  },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
MenuItemSchema.index({ menu: 1, sort: 1 });
MenuItemSchema.index({ pid: 1, sort: 1 });
var MenuItem = mongoose12.models.menu_items || mongoose12.model("menu_items", MenuItemSchema);

// src/core/Option.ts
import mongoose13 from "mongoose";
var OptionSchema = new mongoose13.Schema({
  title: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, index: true },
  ui_type: {
    type: String,
    enum: ["text", "color", "image", "dropdown", "radio", "checkbox"],
    default: "text"
  },
  values: [{
    label: { type: String, required: true },
    value: { type: String, required: true },
    meta: { type: String }
  }],
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
OptionSchema.index({ title: "text", values: "text" });
OptionSchema.pre("validate", async function() {
  const doc = this;
  if (!doc.code && doc.title) doc.code = toSlug(doc.title);
});
var Option = mongoose13.models.options || mongoose13.model("options", OptionSchema);

// src/core/Payment.ts
import mongoose14 from "mongoose";
var PaymentSchema = new mongoose14.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  // 1. References
  orderId: { type: mongoose14.Schema.Types.ObjectId, ref: "orders", required: true },
  customerId: { type: mongoose14.Schema.Types.ObjectId, ref: "customers" },
  // Should be kept for fast queries
  // 2. Payment Details
  method: {
    type: String,
    enum: PAYMENT_GATEWAY_METHODS_ENUM,
    required: true
  },
  amount: { type: Number, required: true },
  currency: { type: String, default: "VND" },
  // Payment content sent to Gateway (e.g., "Payment for order #123")
  content: { type: String },
  // 3. Status Flow
  status: {
    type: String,
    enum: PAYMENT_GATEWAY_STATUSES_ENUM,
    // Added 'expired'
    default: "pending"
  },
  // 4. Gateway Response Info (Important for Debug & UX)
  gatewayTransactionId: String,
  // Transaction ID on the Gateway side (e.g., Momo/Stripe)
  gatewayResponse: Object,
  // Full log
  paymentUrl: String,
  // Redirect link to payment page (for customer to pay again)
  ipAddress: String,
  // User IP (security)
  // 5. Timestamps
  paidAt: Number,
  // Time of successful payment
  expiredAt: Number
  // Time when payment link expires
}, { timestamps: { currentTime: () => Date.now() } });
PaymentSchema.index({ orderId: 1 });
PaymentSchema.index({ customerId: 1 });
PaymentSchema.index({ gatewayTransactionId: 1 });
var Payment = mongoose14.models.payments || mongoose14.model("payments", PaymentSchema);

// src/core/PaymentTransaction.ts
import mongoose15 from "mongoose";
var PaymentTransactionSchema = new mongoose15.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  amount: { type: Number, required: true },
  // 1. Cash flow (Important for calculating Profit)
  type: { type: String, enum: TRANSACTION_TYPES_ENUM, required: true },
  // 2. Classification of business operations
  category: {
    type: String,
    required: true
  },
  // 3. Transaction origin
  source: {
    type: String,
    enum: TRANSACTION_SOURCES_ENUM,
    // POS: At the counter, portal: Web/App, import: Goods import
    default: "admin"
  },
  // 4. Link to original documents (Order or Import Order)
  referenceId: { type: mongoose15.Schema.Types.ObjectId, required: false },
  referenceModel: { type: String, enum: REF_MODELS_ENUM, required: false },
  referenceCode: { type: String },
  // Human readable code (e.g. PO-1234)
  // 5. Debt Partners - IMPORTANT FOR DEBT MANAGEMENT
  partnerId: { type: mongoose15.Schema.Types.ObjectId, required: false },
  // Customer ID or Supplier ID
  partnerType: { type: String, enum: PARTNER_TYPES_ENUM, required: false },
  method: { type: String, enum: PAYMENT_METHODS_ENUM, default: "cash" },
  status: { type: String, enum: TRANSACTION_STATUSES_ENUM, default: "completed" },
  note: String,
  bankingDetails: BankAccountSchema,
  createdBy: { type: mongoose15.Schema.Types.ObjectId, ref: "users" },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
var PaymentTransaction = mongoose15.models.payment_transactions || mongoose15.model("payment_transactions", PaymentTransactionSchema);

// src/core/Payroll.ts
import mongoose16 from "mongoose";
var PayrollSchema = new mongoose16.Schema({
  userId: { type: mongoose16.Schema.Types.ObjectId, ref: "users", required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  totalWorkDays: { type: Number, default: 0 },
  calculatedSalary: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "paid"],
    default: "pending",
    index: true
  }
}, { timestamps: { currentTime: () => Date.now() } });
PayrollSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });
var Payroll = mongoose16.models.payrolls || mongoose16.model("payrolls", PayrollSchema);

// src/core/PurchaseOrder.ts
import mongoose17 from "mongoose";
var PurchaseOrderSchema = new mongoose17.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  supplierId: { type: mongoose17.Schema.Types.ObjectId, ref: "suppliers" },
  warehouseId: { type: mongoose17.Schema.Types.ObjectId, ref: "warehouses" },
  // Which warehouse should it be delivered to?
  items: [{
    itemId: { type: mongoose17.Schema.Types.ObjectId, ref: "items" },
    variantId: mongoose17.Schema.Types.ObjectId,
    sku: String,
    title: LocalizedString,
    // Quantities
    quantity: Number,
    // Legacy/Ordered
    orderedQuantity: Number,
    processedQuantity: { type: Number, default: 0 },
    // Track accumulated stock updates
    receivedQuantity: { type: Number, default: 0 },
    rejectedQuantity: { type: Number, default: 0 },
    purchasePrice: Number,
    // Cost of goods sold
    price: Number,
    // Alias
    note: String,
    // Reason for discrepancy
    imeiCodes: [String]
    // List of scanned IMEIs
  }],
  totalAmount: Number,
  // Actual payable (based on received quantity)
  orderedTotalAmount: Number,
  // Estimated (based on ordered quantity)
  status: {
    type: String,
    enum: PURCHASE_ORDER_STATUSES_ENUM,
    default: "draft"
  },
  paymentStatus: {
    type: String,
    enum: PAYMENT_STATUSES_ENUM,
    default: "unpaid"
  },
  paidAmount: { type: Number, default: 0 },
  paymentMethod: { type: String, enum: PAYMENT_METHODS_ENUM, default: "cash" },
  bankingDetails: {
    bankName: String,
    number: String,
    owner: String,
    qrCode: Object
  },
  expectedDeliveryDate: Number,
  reconcileNote: String,
  // Overall notes during receiving/reconciliation
  createdBy: { type: mongoose17.Schema.Types.ObjectId, ref: "users" },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
PurchaseOrderSchema.index({ status: 1 });
PurchaseOrderSchema.index({ supplierId: 1 });
PurchaseOrderSchema.index({ warehouseId: 1 });
PurchaseOrderSchema.index({ createdAt: -1 });
var PurchaseOrder = mongoose17.models.purchase_orders || mongoose17.model("purchase_orders", PurchaseOrderSchema);

// src/core/SalaryConfig.ts
import mongoose18 from "mongoose";
var SalaryConfigSchema = new mongoose18.Schema({
  userId: { type: mongoose18.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
  baseSalary: { type: Number, default: 0 },
  allowances: [{
    title: { type: String, required: true },
    amount: { type: Number, required: true }
  }],
  effectiveDate: { type: Number, required: true },
  history: { type: [ChangeDataSchema], default: [] }
}, { timestamps: { currentTime: () => Date.now() } });
var SalaryConfig = mongoose18.models.salary_configs || mongoose18.model("salary_configs", SalaryConfigSchema);

// src/core/StaffProfile.ts
import mongoose19 from "mongoose";
var StaffProfileSchema = new mongoose19.Schema({
  userId: { type: mongoose19.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
  positionCode: { type: String, required: true, index: true },
  // director, manager, staff
  jobDescription: { type: String },
  workStatus: {
    type: String,
    enum: ["probation", "official", "resigned"],
    default: "probation",
    index: true
  },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Number, default: null },
  history: { type: [ChangeDataSchema], default: [] }
}, { timestamps: { currentTime: () => Date.now() } });
var StaffProfile = mongoose19.models.staff_profiles || mongoose19.model("staff_profiles", StaffProfileSchema);

// src/core/Supplier.ts
import mongoose20 from "mongoose";
var SupplierSchema = new mongoose20.Schema({
  title: { type: String, required: true },
  code: { type: String, index: true },
  // contactPerson: String,
  phone: String,
  email: String,
  address: String,
  description: String,
  avatar: { type: mongoose20.Schema.Types.Mixed, default: null },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  status: { type: String, default: "active", enum: ["active", "inactive"] },
  itemsSupplied: [{ type: mongoose20.Schema.Types.ObjectId, ref: "items" }],
  sort: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
var Supplier = mongoose20.models.suppliers || mongoose20.model("suppliers", SupplierSchema);

// src/core/SystemConfig.ts
import mongoose21 from "mongoose";
var systemConfigSchema = new mongoose21.Schema({
  key: { type: String, required: true, unique: true, index: true },
  value: { type: mongoose21.Schema.Types.Mixed, required: true },
  type: { type: String, enum: ["string", "number", "boolean", "json", "image"], default: "string" },
  inputType: { type: String, enum: ["text", "password", "textarea", "number", "switch", "json", "image"], default: "text" },
  isPublic: { type: Boolean, default: false },
  description: { type: String, default: "" },
  group: { type: String, default: "general" },
  subGroup: { type: String, default: "" },
  options: { type: [Object], default: [] },
  sort: { type: Number, default: 0 },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
var SystemConfig = mongoose21.models.system_configs || mongoose21.model("system_configs", systemConfigSchema);

// src/core/SystemData.ts
import mongoose22 from "mongoose";
var SystemDataSchema = new mongoose22.Schema({
  title: LocalizedString,
  code: { type: String, required: true, trim: true },
  type: { type: String, required: true, index: true, trim: true },
  // e.g., 'unit', 'social', 'position'
  group: { type: String, default: "general", index: true },
  description: LocalizedString,
  meta: { type: mongoose22.Schema.Types.Mixed, default: {} },
  image: { type: mongoose22.Schema.Types.Mixed, default: null },
  sort: { type: Number, default: 0 },
  history: { type: [ChangeDataSchema], default: [] },
  isDeleted: { type: Boolean, default: false, index: true },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
SystemDataSchema.index({ type: 1, code: 1 }, { unique: true });
var SystemData = mongoose22.models.system_datas || mongoose22.model("system_datas", SystemDataSchema);

// src/core/SystemRoute.ts
import mongoose23 from "mongoose";
var SystemRouteSchema = new mongoose23.Schema({
  path: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true, unique: true },
  label: { type: String, trim: true },
  icon: { type: String, trim: true },
  permissions: [{ type: String, trim: true }],
  sort: { type: Number, default: 0 },
  isVisible: { type: Boolean, default: true },
  parent: { type: mongoose23.Schema.Types.ObjectId, ref: "system_routes" },
  history: { type: [ChangeDataSchema], default: [] },
  isDeleted: { type: Boolean, default: false },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
var SystemRoute = mongoose23.models.system_routes || mongoose23.model("system_routes", SystemRouteSchema);

// src/core/Warehouse.ts
import mongoose24 from "mongoose";
var WarehouseSchema = new mongoose24.Schema({
  title: { type: String, required: true },
  code: { type: String, unique: true, required: true, uppercase: true },
  address: String,
  // manager: String,
  avatar: { type: Object, default: null },
  phone: String,
  status: { type: String, default: "active", enum: ["active", "inactive"] },
  // Optional extras matching existing fields or good practice
  description: String,
  sort: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
var Warehouse = mongoose24.models.warehouses || mongoose24.model("warehouses", WarehouseSchema);
export {
  AddressSchema,
  Attendance,
  BankAccountSchema,
  Cart,
  ChangeDataSchema,
  Connect,
  Counter,
  Customer,
  CustomerSegment,
  IFileAttach,
  INVENTORY_REF_MODELS_ENUM,
  INVENTORY_TRANSACTION_TYPES_ENUM,
  Keywords,
  LocalizedString,
  LocalizedStringArray,
  Media,
  Menu,
  MenuItem,
  ORDER_STATUSES_ENUM,
  Option,
  PARTNER_TYPES_ENUM,
  PAYMENT_GATEWAY_METHODS_ENUM,
  PAYMENT_GATEWAY_STATUSES_ENUM,
  PAYMENT_METHODS_ENUM,
  PAYMENT_STATUSES_ENUM,
  PAYMENT_TYPES_ENUM,
  PURCHASE_ORDER_STATUSES_ENUM,
  Payment,
  PaymentTransaction,
  Payroll,
  ProfileSchema,
  PurchaseOrder,
  PushSubscriptionSchema,
  QUOTATION_STATUSES_ENUM,
  REF_MODELS_ENUM,
  SHIPMENT_STATUSES_ENUM,
  SHIPPING_CARRIERS_ENUM,
  SalaryConfig,
  SeoDataSchema,
  SocialLinkSchema,
  StaffProfile,
  Supplier,
  SystemConfig,
  SystemData,
  SystemRoute,
  TRANSACTION_SOURCES_ENUM,
  TRANSACTION_STATUSES_ENUM,
  TRANSACTION_TYPES_ENUM,
  TagSchema,
  Warehouse,
  createUserModel,
  createUserSchema,
  getOrCreateModel,
  toNormalize,
  toSlug
};
//# sourceMappingURL=index.js.map