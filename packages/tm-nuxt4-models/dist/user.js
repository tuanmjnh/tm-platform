// src/user.ts
import mongoose2 from "mongoose";

// src/schemas.ts
import { Schema } from "mongoose";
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

// src/helpers.ts
import mongoose from "mongoose";
function getOrCreateModel(name, schema, connection = mongoose.connection) {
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
export {
  createUserModel,
  createUserSchema
};
//# sourceMappingURL=user.js.map