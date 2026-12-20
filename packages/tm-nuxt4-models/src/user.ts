import mongoose, { type Connection, type Document, type Model } from 'mongoose'
import { ChangeDataSchema, ProfileSchema, PushSubscriptionSchema } from './schemas'
import { getOrCreateModel } from './helpers'

export interface PasswordHasher {
  hash(plain: string): Promise<string>
  compare(plain: string, hashed: string): Promise<boolean>
}

export interface CreateUserModelOptions {
  /**
   * Include CMS 2FA fields (totpSecret, totpEnabled, recoveryCodes).
   * Defaults to true so documents remain schema-compatible across CMS & website.
   */
  includeTotp?: boolean
  /**
   * Optional password hasher (e.g. wrapping `bcrypt` in nuxt4-cms).
   * Omitting this keeps `@tuanmjnh/tm-nuxt4-models` completely free of native addons
   * for read-only / storefront apps like `nuxt4-website`.
   */
  passwordHasher?: PasswordHasher
}

export interface IUserDocument extends Document {
  email: string
  username: string
  password: string
  salt?: string
  type: 'root' | 'admin' | 'staff' | 'member' | 'customer' | 'supplier'
  isRoot?: boolean
  roleId?: mongoose.Types.ObjectId | string | null
  warehouseId?: mongoose.Types.ObjectId | string | null
  supplierId?: mongoose.Types.ObjectId | string | null
  customerId?: mongoose.Types.ObjectId | string | null
  profile?: Record<string, unknown>
  pushSubscriptions?: unknown[]
  settings?: Record<string, unknown>
  lastLoginAt?: number
  lastLoginIp?: string
  lastChangePassAt?: number
  totpSecret?: string | null
  totpEnabled?: boolean
  recoveryCodes?: string[]
  isActive: boolean
  isDeleted: boolean
  history: unknown[]
  createdAt?: number
  updatedAt?: number
  comparePassword?(candidatePassword: string): Promise<boolean>
}

export function createUserSchema(options: CreateUserModelOptions = {}) {
  const { includeTotp = true, passwordHasher } = options

  const definition: Record<string, unknown> = {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    salt: { type: String },

    type: {
      type: String,
      enum: ['root', 'admin', 'staff', 'member', 'customer', 'supplier'],
      default: 'member'
    },
    isRoot: { type: Boolean, default: false },
    roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'roles', default: null },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'warehouses', default: null },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'suppliers', default: null },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'customers', default: null },

    profile: { type: ProfileSchema, default: () => ({}) },
    pushSubscriptions: { type: [PushSubscriptionSchema], default: [] },
    settings: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },

    lastLoginAt: { type: Number },
    lastLoginIp: { type: String },
    lastChangePassAt: { type: Number },

    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    history: { type: [ChangeDataSchema], default: [] }
  }

  if (includeTotp) {
    definition.totpSecret = { type: String, default: null }
    definition.totpEnabled = { type: Boolean, default: false }
    definition.recoveryCodes = { type: [String], default: [] }
  }

  const schema = new mongoose.Schema<IUserDocument>(definition as any, {
    timestamps: { currentTime: () => Date.now() }
  })

  schema.index({ roleId: 1, isActive: 1 })
  schema.index({ lastLoginAt: -1 })
  schema.index({ isActive: 1, lastLoginAt: -1 })

  if (passwordHasher) {
    schema.pre('save', async function (this: IUserDocument) {
      if (!this.isModified('password')) return
      this.password = await passwordHasher.hash(this.password)
    })

    schema.methods.comparePassword = async function (this: IUserDocument, candidatePassword: string): Promise<boolean> {
      return passwordHasher.compare(candidatePassword, this.password)
    }
  }

  schema.methods.toJSON = function () {
    const obj = this.toObject()
    delete obj.password
    delete obj.salt
    delete obj.totpSecret
    delete obj.recoveryCodes
    return obj
  }

  return schema
}

export function createUserModel(
  options: CreateUserModelOptions = {},
  connection: Connection = mongoose.connection
): Model<IUserDocument> {
  return getOrCreateModel<IUserDocument>('users', createUserSchema(options), connection)
}
