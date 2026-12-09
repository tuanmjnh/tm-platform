import { z } from 'zod'
import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema
} from './common.js'

export const MEDIA_PRIVATE_FIELDS = [
  'providerMeta',
  'uploadedBy',
  'sourceNote',
  'storageKey',
  'originHost'
] as const

export const MediaAssetResourceTypeSchema = z.enum([
  'image',
  'video',
  'audio',
  'document',
  'other',
  'model3d'
])
export type MediaAssetResourceType = z.infer<typeof MediaAssetResourceTypeSchema>

export const MediaAssetProviderSchema = z.enum([
  'local',
  'link',
  'cloudinary',
  's3',
  'external'
])
export type MediaAssetProvider = z.infer<typeof MediaAssetProviderSchema>

export const MediaAssetStatusSchema = z.enum([
  'uploading',
  'processing',
  'ready',
  'failed',
  'archived'
])
export type MediaAssetStatus = z.infer<typeof MediaAssetStatusSchema>

/**
 * Canonical persisted shape of `media_assets` collection.
 * Source-aligned with TM-Admin `MediaAsset`; storage bytes are never persisted here.
 */
export const MediaAssetDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  name: z.string().trim().default(''),
  url: z.string().trim().min(1).max(2048),
  provider: MediaAssetProviderSchema.default('local'),
  storageKey: z.string().trim().optional(),
  folder: z.string().trim().default(''),
  resourceType: MediaAssetResourceTypeSchema.default('other'),
  mimeType: z.string().trim().optional(),
  sizeKb: z.number().nonnegative().optional(),
  sizeBytes: z.number().int().nonnegative().optional(),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  checksum: z.string().trim().min(1).optional(),
  originHost: z.string().trim().optional(),
  sourceNote: z.string().trim().optional(),
  isFavorite: z.boolean().default(false),
  usageCount: z.number().int().nonnegative().default(0),
  lastUsedAt: PersistedTimestampSchema.optional(),
  providerMeta: z.record(z.string(), z.unknown()).optional(),
  alt: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  tags: z.array(z.string()).default([]),
  uploadedBy: z.string().trim().optional(),
  status: MediaAssetStatusSchema.optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type MediaAssetDoc = z.infer<typeof MediaAssetDocSchema>

export const MediaAssetUsageRoleSchema = z.enum([
  'primary',
  'poster',
  'ar',
  'gallery',
  'inline'
])
export type MediaAssetUsageRole = z.infer<typeof MediaAssetUsageRoleSchema>

export const MediaAssetUsageDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  assetId: PersistedObjectIdSchema,
  ownerCollection: z.enum([
    'products',
    'posts',
    'static_pages',
    'companies',
    'banners'
  ]),
  ownerId: z.string().trim().min(1),
  fieldPath: z.string().trim().min(1),
  role: MediaAssetUsageRoleSchema.default('inline'),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type MediaAssetUsageDoc = z.infer<typeof MediaAssetUsageDocSchema>