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

// src/user.ts
var user_exports = {};
__export(user_exports, {
  createUserModel: () => createUserModel,
  createUserSchema: () => createUserSchema
});
module.exports = __toCommonJS(user_exports);
var import_mongoose3 = __toESM(require("mongoose"), 1);

// src/schemas.ts
var import_mongoose = require("mongoose");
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

// src/helpers.ts
var import_mongoose2 = __toESM(require("mongoose"), 1);
function getOrCreateModel(name, schema, connection = import_mongoose2.default.connection) {
  const existing = connection.models[name];
  if (existing) return existing;
  return connection.model(name, schema);
}

// src/user.ts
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createUserModel,
  createUserSchema
});
//# sourceMappingURL=user.cjs.map