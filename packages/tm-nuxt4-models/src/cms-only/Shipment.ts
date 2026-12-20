import mongoose from 'mongoose'
import {
  SHIPPING_CARRIERS_ENUM,
  SHIPMENT_STATUSES_ENUM,
  ChangeDataSchema
} from '../schemas'

export interface IShipmentDocument extends mongoose.Document {
  code: string
  orderId: mongoose.Types.ObjectId
  orderCode: string
  warehouseId?: mongoose.Types.ObjectId
  carrierCode: string
  carrierName: string
  deliveryMode?: 'self' | 'carrier'
  tripIndex?: number
  serviceCode?: string
  serviceName?: string
  trackingNumber: string
  status: string
  rawStatus?: string
  codAmount: number
  shippingFee: number
  weight?: number
  dimensions?: {
    length?: number
    width?: number
    height?: number
  }
  driver?: {
    staffId?: mongoose.Types.ObjectId | string
    name: string
    phone: string
    vehiclePlate?: string
    vehicleType?: string
  }
  scheduledAt?: number | null
  stops?: Array<{
    stopCode?: string
    label: string
    siteNotes?: string
    recipientName: string
    recipientPhone: string
    address: string
    items: Array<{
      itemId?: mongoose.Types.ObjectId | string
      itemName: string
      unit?: string
      quantity: number
    }>
    status: 'pending' | 'in_transit' | 'delivered' | 'failed'
    deliveredAt?: number | null
    note?: string
    podImages?: string[]
  }>
  podImages?: string[]
  notes?: string
  currentLocation?: string
  estimatedDeliveryAt?: number | null
  deliveredAt?: number | null
  labelUrl?: string
  trackingLogs: Array<{
    timestamp: number
    status: string
    rawStatus?: string
    location?: string
    description: string
    actorName?: string
    podImages?: string[]
  }>
  rawResponse?: Record<string, any>
  createdBy?: mongoose.Types.ObjectId
  history?: any[]
}

const ShipmentTrackingLogSchema = new mongoose.Schema({
  timestamp: { type: Number, default: Date.now },
  status: { type: String, required: true },
  rawStatus: { type: String, default: '' },
  location: { type: String, default: '' },
  description: { type: String, default: '' },
  actorName: { type: String, default: '' },
  podImages: { type: [String], default: [] }
}, { _id: false })

const ShipmentStopItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'items', required: false },
  itemName: { type: String, required: true },
  unit: { type: String, default: '' },
  quantity: { type: Number, default: 1 }
}, { _id: false })

const ShipmentStopSchema = new mongoose.Schema({
  stopCode: { type: String, default: '' },
  label: { type: String, required: true },
  siteNotes: { type: String, default: '' },
  recipientName: { type: String, default: '' },
  recipientPhone: { type: String, default: '' },
  address: { type: String, default: '' },
  items: { type: [ShipmentStopItemSchema], default: [] },
  status: {
    type: String,
    enum: ['pending', 'in_transit', 'delivered', 'failed'],
    default: 'pending'
  },
  deliveredAt: { type: Number, default: null },
  note: { type: String, default: '' },
  podImages: { type: [String], default: [] }
})

const ShipmentSchema = new mongoose.Schema<IShipmentDocument>({
  code: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'orders',
    required: true,
    index: true
  },
  orderCode: {
    type: String,
    required: true
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'warehouses'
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
    enum: ['self', 'carrier'],
    default: 'carrier',
    index: true
  },
  tripIndex: {
    type: Number,
    default: 1
  },
  serviceCode: {
    type: String,
    default: ''
  },
  serviceName: {
    type: String,
    default: ''
  },
  trackingNumber: {
    type: String,
    default: '',
    index: true
  },
  status: {
    type: String,
    enum: SHIPMENT_STATUSES_ENUM,
    default: 'ready_to_pick',
    index: true
  },
  rawStatus: {
    type: String,
    default: ''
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
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: false },
    name: { type: String, default: '' },
    phone: { type: String, default: '' },
    vehiclePlate: { type: String, default: '' },
    vehicleType: { type: String, default: '' }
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
    default: ''
  },
  currentLocation: {
    type: String,
    default: ''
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
    default: ''
  },
  trackingLogs: {
    type: [ShipmentTrackingLogSchema],
    default: []
  },
  rawResponse: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users'
  },
  history: [ChangeDataSchema]
}, {
  timestamps: { currentTime: () => Date.now() }
})

ShipmentSchema.index({ carrierCode: 1, trackingNumber: 1 })
ShipmentSchema.index({ orderId: 1, createdAt: -1 })
ShipmentSchema.index({ deliveryMode: 1, status: 1, createdAt: -1 })
ShipmentSchema.index({ 'driver.staffId': 1, status: 1 })

export const Shipment: mongoose.Model<IShipmentDocument> =
  (mongoose.models.shipments as mongoose.Model<IShipmentDocument>) ||
  mongoose.model<IShipmentDocument>('shipments', ShipmentSchema)

export default Shipment
