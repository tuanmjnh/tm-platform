import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema
} from "./chunk-HHOUC2V5.js";

// src/media.ts
import { z } from "zod";
var MEDIA_PRIVATE_FIELDS = [
  "providerMeta",
  "uploadedBy",
  "sourceNote",
  "storageKey",
  "originHost"
];
var MediaAssetResourceTypeSchema = z.enum([
  "image",
  "video",
  "audio",
  "document",
  "other",
  "model3d"
]);
var MediaAssetProviderSchema = z.enum([
  "local",
  "link",
  "cloudinary",
  "s3",
  "external"
]);
var MediaAssetStatusSchema = z.enum([
  "uploading",
  "processing",
  "ready",
  "failed",
  "archived"
]);
var MediaAssetDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  name: z.string().trim().default(""),
  url: z.string().trim().min(1).max(2048),
  provider: MediaAssetProviderSchema.default("local"),
  storageKey: z.string().trim().optional(),
  folder: z.string().trim().default(""),
  resourceType: MediaAssetResourceTypeSchema.default("other"),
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
});
var MediaAssetUsageRoleSchema = z.enum([
  "primary",
  "poster",
  "ar",
  "gallery",
  "inline"
]);
var MediaAssetUsageDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  assetId: PersistedObjectIdSchema,
  ownerCollection: z.enum([
    "products",
    "posts",
    "static_pages",
    "companies",
    "banners"
  ]),
  ownerId: z.string().trim().min(1),
  fieldPath: z.string().trim().min(1),
  role: MediaAssetUsageRoleSchema.default("inline"),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});

export {
  MEDIA_PRIVATE_FIELDS,
  MediaAssetResourceTypeSchema,
  MediaAssetProviderSchema,
  MediaAssetStatusSchema,
  MediaAssetDocSchema,
  MediaAssetUsageRoleSchema,
  MediaAssetUsageDocSchema
};
//# sourceMappingURL=chunk-FSAHEG7W.js.map