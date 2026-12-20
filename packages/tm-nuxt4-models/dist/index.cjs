"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var src_exports = {};
__export(src_exports, {
  AddressSchema: () => AddressSchema,
  Attendance: () => Attendance,
  BankAccountSchema: () => BankAccountSchema,
  Cart: () => Cart,
  ChangeDataSchema: () => ChangeDataSchema,
  Connect: () => Connect,
  Counter: () => Counter,
  Customer: () => Customer,
  CustomerSegment: () => CustomerSegment,
  IFileAttach: () => IFileAttach,
  INVENTORY_REF_MODELS_ENUM: () => INVENTORY_REF_MODELS_ENUM,
  INVENTORY_TRANSACTION_TYPES_ENUM: () => INVENTORY_TRANSACTION_TYPES_ENUM,
  Keywords: () => Keywords,
  LocalizedString: () => LocalizedString,
  LocalizedStringArray: () => LocalizedStringArray,
  Media: () => Media,
  Menu: () => Menu,
  MenuItem: () => MenuItem,
  ORDER_STATUSES_ENUM: () => ORDER_STATUSES_ENUM,
  Option: () => Option,
  PARTNER_TYPES_ENUM: () => PARTNER_TYPES_ENUM,
  PAYMENT_GATEWAY_METHODS_ENUM: () => PAYMENT_GATEWAY_METHODS_ENUM,
  PAYMENT_GATEWAY_STATUSES_ENUM: () => PAYMENT_GATEWAY_STATUSES_ENUM,
  PAYMENT_METHODS_ENUM: () => PAYMENT_METHODS_ENUM,
  PAYMENT_STATUSES_ENUM: () => PAYMENT_STATUSES_ENUM,
  PAYMENT_TYPES_ENUM: () => PAYMENT_TYPES_ENUM,
  PURCHASE_ORDER_STATUSES_ENUM: () => PURCHASE_ORDER_STATUSES_ENUM,
  Payment: () => Payment,
  PaymentTransaction: () => PaymentTransaction,
  Payroll: () => Payroll,
  ProfileSchema: () => ProfileSchema,
  PurchaseOrder: () => PurchaseOrder,
  PushSubscriptionSchema: () => PushSubscriptionSchema,
  QUOTATION_STATUSES_ENUM: () => QUOTATION_STATUSES_ENUM,
  REF_MODELS_ENUM: () => REF_MODELS_ENUM,
  SHIPMENT_STATUSES_ENUM: () => SHIPMENT_STATUSES_ENUM,
  SHIPPING_CARRIERS_ENUM: () => SHIPPING_CARRIERS_ENUM,
  SalaryConfig: () => SalaryConfig,
  SeoDataSchema: () => SeoDataSchema,
  SocialLinkSchema: () => SocialLinkSchema,
  StaffProfile: () => StaffProfile,
  Supplier: () => Supplier,
  SystemConfig: () => SystemConfig,
  SystemData: () => SystemData,
  SystemRoute: () => SystemRoute,
  TRANSACTION_SOURCES_ENUM: () => TRANSACTION_SOURCES_ENUM,
  TRANSACTION_STATUSES_ENUM: () => TRANSACTION_STATUSES_ENUM,
  TRANSACTION_TYPES_ENUM: () => TRANSACTION_TYPES_ENUM,
  TagSchema: () => TagSchema,
  Warehouse: () => Warehouse,
  createUserModel: () => createUserModel,
  createUserSchema: () => createUserSchema,
  getOrCreateModel: () => getOrCreateModel,
  toNormalize: () => toNormalize,
  toSlug: () => toSlug
});
module.exports = __toCommonJS(src_exports);

// src/helpers.ts
var import_mongoose = __toESM(require("mongoose"), 1);
function getOrCreateModel(name, schema, connection = import_mongoose.default.connection) {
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
var import_mongoose2 = require("mongoose");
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
var TagSchema = new import_mongoose2.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true }
}, { _id: false });
var IFileAttach = new import_mongoose2.Schema({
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
var ChangeDataSchema = new import_mongoose2.Schema({
  at: { type: Number, default: Date.now },
  by: { type: import_mongoose2.Schema.Types.ObjectId, ref: "users" },
  ip: { type: String, default: null },
  action: { type: String, default: "update" },
  changes: { type: import_mongoose2.Schema.Types.Mixed }
}, { _id: false });
var SocialLinkSchema = new import_mongoose2.Schema({
  platform: { type: String, required: true },
  url: { type: String, required: true },
  icon: String,
  color: String,
  showInFloat: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false });
var SeoDataSchema = new import_mongoose2.Schema({
  title: LocalizedString,
  description: LocalizedString,
  keywords: LocalizedStringArray,
  image: { type: String, default: null },
  ogType: { type: String, default: "website" },
  robots: { type: String, default: "index, follow" }
}, { _id: false });
var BankAccountSchema = new import_mongoose2.Schema({
  bankName: { type: String },
  number: { type: String },
  owner: { type: String },
  qrCode: { type: import_mongoose2.Schema.Types.Mixed, default: null },
  isActive: { type: Boolean, default: true },
  isDefault: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false });
var AddressSchema = new import_mongoose2.Schema({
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
var PushSubscriptionSchema = new import_mongoose2.Schema({
  endpoint: { type: String },
  keys: {
    p256dh: { type: String },
    auth: { type: String }
  },
  fcmToken: { type: String },
  deviceType: String,
  createdAt: { type: Number, default: () => Date.now() }
}, { _id: false });
var ProfileSchema = new import_mongoose2.Schema({
  fullName: { type: String, trim: true },
  phone: { type: String, trim: true },
  avatar: { type: import_mongoose2.Schema.Types.Mixed, default: null },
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
var import_mongoose3 = __toESM(require("mongoose"), 1);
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
    roleId: { type: import_mongoose3.default.Schema.Types.ObjectId, ref: "roles", default: null },
    warehouseId: { type: import_mongoose3.default.Schema.Types.ObjectId, ref: "warehouses", default: null },
    supplierId: { type: import_mongoose3.default.Schema.Types.ObjectId, ref: "suppliers", default: null },
    customerId: { type: import_mongoose3.default.Schema.Types.ObjectId, ref: "customers", default: null },
    profile: { type: ProfileSchema, default: () => ({}) },
    pushSubscriptions: { type: [PushSubscriptionSchema], default: [] },
    settings: { type: import_mongoose3.default.Schema.Types.Mixed, default: () => ({}) },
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
  const schema = new import_mongoose3.default.Schema(definition, {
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
function createUserModel(options = {}, connection = import_mongoose3.default.connection) {
  return getOrCreateModel("users", createUserSchema(options), connection);
}

// src/core/Attendance.ts
var import_mongoose4 = __toESM(require("mongoose"), 1);
var AttendanceSchema = new import_mongoose4.default.Schema({
  userId: { type: import_mongoose4.default.Schema.Types.ObjectId, ref: "users", required: true },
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
  warehouseId: { type: import_mongoose4.default.Schema.Types.ObjectId, ref: "warehouses", index: true }
}, { timestamps: { currentTime: () => Date.now() } });
AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
var Attendance = import_mongoose4.default.models.attendances || import_mongoose4.default.model("attendances", AttendanceSchema);

// src/core/Cart.ts
var import_mongoose5 = __toESM(require("mongoose"), 1);
var CartSchema = new import_mongoose5.default.Schema({
  userId: { type: import_mongoose5.default.Schema.Types.ObjectId, ref: "users", index: true },
  sessionId: { type: String, index: true },
  items: [{
    itemId: { type: import_mongoose5.default.Schema.Types.ObjectId, ref: "items" },
    variantId: { type: import_mongoose5.default.Schema.Types.ObjectId },
    // Link to Item.variants._id
    quantity: { type: Number, min: 1, default: 1 },
    updatedAt: { type: Number, default: () => Date.now() }
  }],
  updatedAt: { type: Number },
  createdAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
var Cart = import_mongoose5.default.models.carts || import_mongoose5.default.model("carts", CartSchema);

// src/core/Connect.ts
var import_mongoose6 = __toESM(require("mongoose"), 1);
var ConnectSchema = new import_mongoose6.default.Schema({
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
var Connect = import_mongoose6.default.models.connects || import_mongoose6.default.model("connects", ConnectSchema);

// src/core/Counter.ts
var import_mongoose7 = __toESM(require("mongoose"), 1);
var CounterSchema = new import_mongoose7.default.Schema({
  counterName: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
  period: { type: String }
});
var Counter = import_mongoose7.default.models.counters || import_mongoose7.default.model("counters", CounterSchema);

// src/core/Customer.ts
var import_mongoose8 = __toESM(require("mongoose"), 1);
var CustomerSchema = new import_mongoose8.default.Schema({
  userId: { type: import_mongoose8.default.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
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
  customerSegment: { type: import_mongoose8.default.Schema.Types.ObjectId, ref: "customer_segments" },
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
var Customer = import_mongoose8.default.models.customers || import_mongoose8.default.model("customers", CustomerSchema);

// src/core/CustomerSegment.ts
var import_mongoose9 = __toESM(require("mongoose"), 1);
var CustomerSegmentSchema = new import_mongoose9.default.Schema({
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
var CustomerSegment = import_mongoose9.default.models.customer_segments || import_mongoose9.default.model("customer_segments", CustomerSegmentSchema);

// src/core/Keywords.ts
var import_mongoose10 = __toESM(require("mongoose"), 1);
var KeywordsSchema = new import_mongoose10.default.Schema({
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
var Keywords = import_mongoose10.default.models.keywords || import_mongoose10.default.model("keywords", KeywordsSchema);

// src/core/Media.ts
var import_mongoose11 = __toESM(require("mongoose"), 1);
var MediaSchema = new import_mongoose11.default.Schema({
  filename: { type: String, required: true },
  path: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  // Bytes
  type: { type: String, enum: ["image", "video", "document", "other"], default: "other" },
  ownerId: { type: import_mongoose11.default.Schema.Types.ObjectId, ref: "users", required: true },
  metadata: { width: Number, height: Number, duration: Number },
  isPublic: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
MediaSchema.index({ filename: "text", type: 1 });
var Media = import_mongoose11.default.models.medias || import_mongoose11.default.model("medias", MediaSchema);

// src/core/Menu.ts
var import_mongoose12 = __toESM(require("mongoose"), 1);
var MenuSchema = new import_mongoose12.default.Schema({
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
    defaultRoles: [{ type: import_mongoose12.default.Schema.Types.ObjectId, ref: "roles" }]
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
var Menu = import_mongoose12.default.models.menus || import_mongoose12.default.model("menus", MenuSchema);

// src/core/MenuItem.ts
var import_mongoose13 = __toESM(require("mongoose"), 1);
var MenuItemSchema = new import_mongoose13.default.Schema({
  menu: { type: import_mongoose13.default.Schema.Types.ObjectId, ref: "menus", required: true },
  pid: { type: import_mongoose13.default.Schema.Types.ObjectId, ref: "menu_items", default: null },
  title: { ...LocalizedString, required: true },
  type: { type: String, required: true },
  // enum: ['url', 'post', 'item', 'category', 'tag', 'page'],
  // Link targets
  url: LocalizedString,
  refId: { type: import_mongoose13.default.Schema.Types.ObjectId, refPath: "type" },
  // Generic reference based on 'type'
  tags: [{ type: import_mongoose13.default.Schema.Types.ObjectId, ref: "keywords" }],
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
    roles: [{ type: import_mongoose13.default.Schema.Types.ObjectId, ref: "roles" }]
  },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
MenuItemSchema.index({ menu: 1, sort: 1 });
MenuItemSchema.index({ pid: 1, sort: 1 });
var MenuItem = import_mongoose13.default.models.menu_items || import_mongoose13.default.model("menu_items", MenuItemSchema);

// src/core/Option.ts
var import_mongoose14 = __toESM(require("mongoose"), 1);
var OptionSchema = new import_mongoose14.default.Schema({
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
var Option = import_mongoose14.default.models.options || import_mongoose14.default.model("options", OptionSchema);

// src/core/Payment.ts
var import_mongoose15 = __toESM(require("mongoose"), 1);
var PaymentSchema = new import_mongoose15.default.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  // 1. References
  orderId: { type: import_mongoose15.default.Schema.Types.ObjectId, ref: "orders", required: true },
  customerId: { type: import_mongoose15.default.Schema.Types.ObjectId, ref: "customers" },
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
var Payment = import_mongoose15.default.models.payments || import_mongoose15.default.model("payments", PaymentSchema);

// src/core/PaymentTransaction.ts
var import_mongoose16 = __toESM(require("mongoose"), 1);
var PaymentTransactionSchema = new import_mongoose16.default.Schema({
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
  referenceId: { type: import_mongoose16.default.Schema.Types.ObjectId, required: false },
  referenceModel: { type: String, enum: REF_MODELS_ENUM, required: false },
  referenceCode: { type: String },
  // Human readable code (e.g. PO-1234)
  // 5. Debt Partners - IMPORTANT FOR DEBT MANAGEMENT
  partnerId: { type: import_mongoose16.default.Schema.Types.ObjectId, required: false },
  // Customer ID or Supplier ID
  partnerType: { type: String, enum: PARTNER_TYPES_ENUM, required: false },
  method: { type: String, enum: PAYMENT_METHODS_ENUM, default: "cash" },
  status: { type: String, enum: TRANSACTION_STATUSES_ENUM, default: "completed" },
  note: String,
  bankingDetails: BankAccountSchema,
  createdBy: { type: import_mongoose16.default.Schema.Types.ObjectId, ref: "users" },
  createdAt: { type: Number },
  updatedAt: { type: Number }
}, { timestamps: { currentTime: () => Date.now() } });
var PaymentTransaction = import_mongoose16.default.models.payment_transactions || import_mongoose16.default.model("payment_transactions", PaymentTransactionSchema);

// src/core/Payroll.ts
var import_mongoose17 = __toESM(require("mongoose"), 1);
var PayrollSchema = new import_mongoose17.default.Schema({
  userId: { type: import_mongoose17.default.Schema.Types.ObjectId, ref: "users", required: true },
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
var Payroll = import_mongoose17.default.models.payrolls || import_mongoose17.default.model("payrolls", PayrollSchema);

// src/core/PurchaseOrder.ts
var import_mongoose18 = __toESM(require("mongoose"), 1);
var PurchaseOrderSchema = new import_mongoose18.default.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  supplierId: { type: import_mongoose18.default.Schema.Types.ObjectId, ref: "suppliers" },
  warehouseId: { type: import_mongoose18.default.Schema.Types.ObjectId, ref: "warehouses" },
  // Which warehouse should it be delivered to?
  items: [{
    itemId: { type: import_mongoose18.default.Schema.Types.ObjectId, ref: "items" },
    variantId: import_mongoose18.default.Schema.Types.ObjectId,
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
  createdBy: { type: import_mongoose18.default.Schema.Types.ObjectId, ref: "users" },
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
var PurchaseOrder = import_mongoose18.default.models.purchase_orders || import_mongoose18.default.model("purchase_orders", PurchaseOrderSchema);

// src/core/SalaryConfig.ts
var import_mongoose19 = __toESM(require("mongoose"), 1);
var SalaryConfigSchema = new import_mongoose19.default.Schema({
  userId: { type: import_mongoose19.default.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
  baseSalary: { type: Number, default: 0 },
  allowances: [{
    title: { type: String, required: true },
    amount: { type: Number, required: true }
  }],
  effectiveDate: { type: Number, required: true },
  history: { type: [ChangeDataSchema], default: [] }
}, { timestamps: { currentTime: () => Date.now() } });
var SalaryConfig = import_mongoose19.default.models.salary_configs || import_mongoose19.default.model("salary_configs", SalaryConfigSchema);

// src/core/StaffProfile.ts
var import_mongoose20 = __toESM(require("mongoose"), 1);
var StaffProfileSchema = new import_mongoose20.default.Schema({
  userId: { type: import_mongoose20.default.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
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
var StaffProfile = import_mongoose20.default.models.staff_profiles || import_mongoose20.default.model("staff_profiles", StaffProfileSchema);

// src/core/Supplier.ts
var import_mongoose21 = __toESM(require("mongoose"), 1);
var SupplierSchema = new import_mongoose21.default.Schema({
  title: { type: String, required: true },
  code: { type: String, index: true },
  // contactPerson: String,
  phone: String,
  email: String,
  address: String,
  description: String,
  avatar: { type: import_mongoose21.default.Schema.Types.Mixed, default: null },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  status: { type: String, default: "active", enum: ["active", "inactive"] },
  itemsSupplied: [{ type: import_mongoose21.default.Schema.Types.ObjectId, ref: "items" }],
  sort: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  history: { type: [ChangeDataSchema], default: [] },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
var Supplier = import_mongoose21.default.models.suppliers || import_mongoose21.default.model("suppliers", SupplierSchema);

// src/core/SystemConfig.ts
var import_mongoose22 = __toESM(require("mongoose"), 1);
var systemConfigSchema = new import_mongoose22.default.Schema({
  key: { type: String, required: true, unique: true, index: true },
  value: { type: import_mongoose22.default.Schema.Types.Mixed, required: true },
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
var SystemConfig = import_mongoose22.default.models.system_configs || import_mongoose22.default.model("system_configs", systemConfigSchema);

// src/core/SystemData.ts
var import_mongoose23 = __toESM(require("mongoose"), 1);
var SystemDataSchema = new import_mongoose23.default.Schema({
  title: LocalizedString,
  code: { type: String, required: true, trim: true },
  type: { type: String, required: true, index: true, trim: true },
  // e.g., 'unit', 'social', 'position'
  group: { type: String, default: "general", index: true },
  description: LocalizedString,
  meta: { type: import_mongoose23.default.Schema.Types.Mixed, default: {} },
  image: { type: import_mongoose23.default.Schema.Types.Mixed, default: null },
  sort: { type: Number, default: 0 },
  history: { type: [ChangeDataSchema], default: [] },
  isDeleted: { type: Boolean, default: false, index: true },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
SystemDataSchema.index({ type: 1, code: 1 }, { unique: true });
var SystemData = import_mongoose23.default.models.system_datas || import_mongoose23.default.model("system_datas", SystemDataSchema);

// src/core/SystemRoute.ts
var import_mongoose24 = __toESM(require("mongoose"), 1);
var SystemRouteSchema = new import_mongoose24.default.Schema({
  path: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true, unique: true },
  label: { type: String, trim: true },
  icon: { type: String, trim: true },
  permissions: [{ type: String, trim: true }],
  sort: { type: Number, default: 0 },
  isVisible: { type: Boolean, default: true },
  parent: { type: import_mongoose24.default.Schema.Types.ObjectId, ref: "system_routes" },
  history: { type: [ChangeDataSchema], default: [] },
  isDeleted: { type: Boolean, default: false },
  createdAt: { type: Number },
  updatedAt: { type: Number },
  deletedAt: { type: Number, default: null }
}, { timestamps: { currentTime: () => Date.now() } });
var SystemRoute = import_mongoose24.default.models.system_routes || import_mongoose24.default.model("system_routes", SystemRouteSchema);

// src/core/Warehouse.ts
var import_mongoose25 = __toESM(require("mongoose"), 1);
var WarehouseSchema = new import_mongoose25.default.Schema({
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
var Warehouse = import_mongoose25.default.models.warehouses || import_mongoose25.default.model("warehouses", WarehouseSchema);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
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
});
//# sourceMappingURL=index.cjs.map