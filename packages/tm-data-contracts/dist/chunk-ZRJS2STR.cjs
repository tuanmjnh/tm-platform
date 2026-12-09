"use strict";Object.defineProperty(exports, "__esModule", {value: true});




var _chunk263UX4QMcjs = require('./chunk-263UX4QM.cjs');

// src/media.ts
var _zod = require('zod');
var MEDIA_PRIVATE_FIELDS = [
  "providerMeta",
  "uploadedBy",
  "sourceNote",
  "storageKey",
  "originHost"
];
var MediaAssetResourceTypeSchema = _zod.z.enum([
  "image",
  "video",
  "audio",
  "document",
  "other",
  "model3d"
]);
var MediaAssetProviderSchema = _zod.z.enum([
  "local",
  "link",
  "cloudinary",
  "s3",
  "external"
]);
var MediaAssetStatusSchema = _zod.z.enum([
  "uploading",
  "processing",
  "ready",
  "failed",
  "archived"
]);
var MediaAssetDocSchema = _chunk263UX4QMcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunk263UX4QMcjs.PersistedObjectIdSchema.optional(),
  name: _zod.z.string().trim().default(""),
  url: _zod.z.string().trim().min(1).max(2048),
  provider: MediaAssetProviderSchema.default("local"),
  storageKey: _zod.z.string().trim().optional(),
  folder: _zod.z.string().trim().default(""),
  resourceType: MediaAssetResourceTypeSchema.default("other"),
  mimeType: _zod.z.string().trim().optional(),
  sizeKb: _zod.z.number().nonnegative().optional(),
  sizeBytes: _zod.z.number().int().nonnegative().optional(),
  width: _zod.z.number().int().nonnegative().optional(),
  height: _zod.z.number().int().nonnegative().optional(),
  checksum: _zod.z.string().trim().min(1).optional(),
  originHost: _zod.z.string().trim().optional(),
  sourceNote: _zod.z.string().trim().optional(),
  isFavorite: _zod.z.boolean().default(false),
  usageCount: _zod.z.number().int().nonnegative().default(0),
  lastUsedAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional(),
  providerMeta: _zod.z.record(_zod.z.string(), _zod.z.unknown()).optional(),
  alt: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  tags: _zod.z.array(_zod.z.string()).default([]),
  uploadedBy: _zod.z.string().trim().optional(),
  status: MediaAssetStatusSchema.optional(),
  createdAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional()
});
var MediaAssetUsageRoleSchema = _zod.z.enum([
  "primary",
  "poster",
  "ar",
  "gallery",
  "inline"
]);
var MediaAssetUsageDocSchema = _zod.z.object({
  _id: _chunk263UX4QMcjs.PersistedObjectIdSchema.optional(),
  assetId: _chunk263UX4QMcjs.PersistedObjectIdSchema,
  ownerCollection: _zod.z.enum([
    "products",
    "posts",
    "static_pages",
    "companies",
    "banners"
  ]),
  ownerId: _zod.z.string().trim().min(1),
  fieldPath: _zod.z.string().trim().min(1),
  role: MediaAssetUsageRoleSchema.default("inline"),
  createdAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional()
});









exports.MEDIA_PRIVATE_FIELDS = MEDIA_PRIVATE_FIELDS; exports.MediaAssetResourceTypeSchema = MediaAssetResourceTypeSchema; exports.MediaAssetProviderSchema = MediaAssetProviderSchema; exports.MediaAssetStatusSchema = MediaAssetStatusSchema; exports.MediaAssetDocSchema = MediaAssetDocSchema; exports.MediaAssetUsageRoleSchema = MediaAssetUsageRoleSchema; exports.MediaAssetUsageDocSchema = MediaAssetUsageDocSchema;
//# sourceMappingURL=chunk-ZRJS2STR.cjs.map