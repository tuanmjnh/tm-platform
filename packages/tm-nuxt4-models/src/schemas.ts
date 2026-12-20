import { Schema } from 'mongoose'

export const PAYMENT_METHODS_ENUM = ['cash', 'banking', 'cod', 'card', 'other'] as const
export const TRANSACTION_TYPES_ENUM = ['in', 'out'] as const
export const TRANSACTION_SOURCES_ENUM = ['pos', 'portal', 'admin', 'import'] as const
export const PARTNER_TYPES_ENUM = ['Customer', 'Supplier', 'Employee', 'Other'] as const
export const TRANSACTION_STATUSES_ENUM = ['pending', 'completed', 'failed'] as const
export const ORDER_STATUSES_ENUM = ['pending', 'processing', 'shipped', 'completed', 'cancelled'] as const
export const PURCHASE_ORDER_STATUSES_ENUM = ['draft', 'ordered', 'receiving', 'pending', 'completed', 'cancelled'] as const
export const PAYMENT_STATUSES_ENUM = ['unpaid', 'paid', 'partial', 'refunded'] as const
export const REF_MODELS_ENUM = ['Order', 'PurchaseOrder', 'Other', 'None'] as const
export const PAYMENT_TYPES_ENUM = ['debt', 'now', 'partial'] as const
export const INVENTORY_TRANSACTION_TYPES_ENUM = [
  'import',
  'export',
  'return_in',
  'return_out',
  'transfer_in',
  'transfer_out',
  'adjustment_inc',
  'adjustment_dec'
] as const
export const INVENTORY_REF_MODELS_ENUM = ['PurchaseOrder', 'Order', 'InventoryTransfer', 'InventoryAdjustment'] as const
export const PAYMENT_GATEWAY_METHODS_ENUM = ['cod', 'banking', 'momo', 'stripe', 'paypal'] as const
export const PAYMENT_GATEWAY_STATUSES_ENUM = ['pending', 'processing', 'success', 'failed', 'refunded', 'expired'] as const
export const QUOTATION_STATUSES_ENUM = [
  'draft',
  'submitted',
  'quoted',
  'revision_requested',
  'confirmed',
  'converted',
  'rejected',
  'expired',
  'cancelled'
] as const
export const SHIPPING_CARRIERS_ENUM = ['viettel_post', 'vnpost', 'spx_express', 'manual'] as const
export const SHIPMENT_STATUSES_ENUM = [
  'ready_to_pick',
  'picking',
  'picked',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'delivery_failed',
  'returning',
  'returned',
  'cancelled'
] as const

export const LocalizedString = { type: Map, of: String }
export const LocalizedStringArray = { type: Map, of: [String] }

export const TagSchema = new Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true }
}, { _id: false })

export const IFileAttach = new Schema({
  public_id: { type: String, default: null },
  display_name: { type: String, default: null },
  url: { type: String, default: null },
  thumbnail_url: { type: String, default: null },
  format: { type: String, default: null },
  bytes: { type: Number, default: null },
  width: { type: Number, default: null },
  height: { type: Number, default: null },
  created_at: { type: Number, default: Date.now }
}, { _id: false })

export const ChangeDataSchema = new Schema({
  at: { type: Number, default: Date.now },
  by: { type: Schema.Types.ObjectId, ref: 'users' },
  ip: { type: String, default: null },
  action: { type: String, default: 'update' },
  changes: { type: Schema.Types.Mixed }
}, { _id: false })

export const SocialLinkSchema = new Schema({
  platform: { type: String, required: true },
  url: { type: String, required: true },
  icon: String,
  color: String,
  showInFloat: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false })

export const SeoDataSchema = new Schema({
  title: LocalizedString,
  description: LocalizedString,
  keywords: LocalizedStringArray,
  image: { type: String, default: null },
  ogType: { type: String, default: 'website' },
  robots: { type: String, default: 'index, follow' }
}, { _id: false })

export const BankAccountSchema = new Schema({
  bankName: { type: String },
  number: { type: String },
  owner: { type: String },
  qrCode: { type: Schema.Types.Mixed, default: null },
  isActive: { type: Boolean, default: true },
  isDefault: { type: Boolean, default: false },
  sort: { type: Number, default: 0 }
}, { _id: false })

export const AddressSchema = new Schema({
  isDefault: { type: Boolean, default: false },
  title: String,
  recipientName: String,
  phone: String,
  street: String,
  ward: String,
  city: String,
  country: { type: String, default: 'Vietnam' },
  sort: { type: Number, default: 0 }
}, { _id: true })

export const PushSubscriptionSchema = new Schema({
  endpoint: { type: String },
  keys: {
    p256dh: { type: String },
    auth: { type: String }
  },
  fcmToken: { type: String },
  deviceType: String,
  createdAt: { type: Number, default: () => Date.now() }
}, { _id: false })

export const ProfileSchema = new Schema({
  fullName: { type: String, trim: true },
  phone: { type: String, trim: true },
  avatar: { type: Schema.Types.Mixed, default: null },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  birthday: { type: Number },
  address: { type: String, trim: true },
  bio: { type: String, default: null, trim: true },
  city: { type: String, trim: true },
  country: { type: String, trim: true, default: 'Vietnam' },
  social: { type: [SocialLinkSchema], default: [] },
  bankAccounts: { type: [BankAccountSchema], default: [] }
}, { _id: false })
