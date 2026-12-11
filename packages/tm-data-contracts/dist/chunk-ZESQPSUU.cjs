"use strict";Object.defineProperty(exports, "__esModule", {value: true});





var _chunkZMR2NFNXcjs = require('./chunk-ZMR2NFNX.cjs');

// src/catalog.ts
var _zod = require('zod');
var CategoryTypeSchema = _zod.z.enum(["post", "product"]);
var CategoryLegacyLocaleEntrySchema = _zod.z.object({
  locale: _zod.z.string().optional(),
  title: _zod.z.string().optional(),
  name: _zod.z.string().optional(),
  slug: _zod.z.string().optional()
});
var CategoryDocSchema = _chunkZMR2NFNXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  name: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.optional(),
  title: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.optional(),
  slug: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slugIndex: _zod.z.array(_chunkZMR2NFNXcjs.SlugIndexEntryDocSchema).default([]),
  locales: _zod.z.union([_zod.z.array(CategoryLegacyLocaleEntrySchema), _zod.z.record(_zod.z.string(), _zod.z.record(_zod.z.string(), _zod.z.unknown()))]).optional(),
  type: CategoryTypeSchema.default("product"),
  parentId: _zod.z.string().nullable().default(null),
  sortOrder: _zod.z.number().default(0),
  active: _zod.z.boolean().default(true),
  isActive: _zod.z.boolean().optional(),
  status: _zod.z.string().optional(),
  createdAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional()
});
var ProductStatusSchema = _zod.z.enum(["active", "draft", "out_of_stock"]);
var ProductTypeSchema = _zod.z.enum(["simple", "variable"]);
var ProductAttributeDocSchema = _zod.z.object({
  k: _zod.z.string().trim().min(1),
  v: _zod.z.string().trim(),
  g: _zod.z.string().trim().default("")
});
var ProductOptionDocSchema = _zod.z.object({
  title: _zod.z.string().trim().min(1),
  code: _zod.z.string().trim().min(1),
  values: _zod.z.array(_zod.z.string()).default([])
});
var ProductVariantDocSchema = _zod.z.object({
  sku: _zod.z.string().trim().min(1).toUpperCase(),
  barcode: _zod.z.string().trim().default(""),
  label: _zod.z.string().trim().default(""),
  attributes: _zod.z.array(_zod.z.object({ k: _zod.z.string().trim().min(1), v: _zod.z.string().trim() })).default([]),
  price: _zod.z.number().nonnegative().default(0),
  compareAtPrice: _zod.z.number().nonnegative().default(0),
  costPrice: _zod.z.number().nonnegative().default(0),
  stock: _zod.z.number().nonnegative().default(0),
  thumbnail: _zod.z.string().trim().default("")
});
var ProductSeoDocSchema = _zod.z.object({
  metaTitle: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  metaDescription: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  keywords: _zod.z.array(_zod.z.string()).default([])
});
var ProductModel3DFormatSchema = _zod.z.enum(["glb", "gltf"]);
var ProductModel3DDocSchema = _zod.z.object({
  url: _zod.z.string().trim().min(1).max(2048),
  format: ProductModel3DFormatSchema.default("glb"),
  posterUrl: _zod.z.string().trim().min(1).max(2048),
  usdzUrl: _zod.z.string().trim().min(1).max(2048).optional(),
  assetId: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  posterAssetId: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  usdzAssetId: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  autoRotate: _zod.z.boolean().default(false),
  cameraControls: _zod.z.boolean().default(true),
  autoPlayAnimation: _zod.z.boolean().default(false),
  fileSizeBytes: _zod.z.number().int().nonnegative().optional(),
  checksum: _zod.z.string().trim().min(1).optional()
});
var PRODUCT_PRIVATE_FIELDS = [
  "costPrice",
  "lastImportPrice",
  "lowStockThreshold",
  "slugIndex",
  "editorPreference",
  "isDeleted",
  "deletedAt",
  "deletedBy"
];
var ProductDocSchema = _chunkZMR2NFNXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  sku: _zod.z.string().trim().min(1).toUpperCase(),
  barcode: _zod.z.string().trim().default(""),
  uom: _zod.z.string().trim().default(""),
  productType: ProductTypeSchema.default("simple"),
  name: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slug: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slugIndex: _zod.z.array(_chunkZMR2NFNXcjs.SlugIndexEntryDocSchema).default([]),
  description: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  categoryId: _zod.z.string().default(""),
  categoryName: _zod.z.string().default(""),
  price: _zod.z.number().nonnegative().default(0),
  compareAtPrice: _zod.z.number().nonnegative().default(0),
  costPrice: _zod.z.number().nonnegative().default(0),
  stock: _zod.z.number().nonnegative().default(0),
  lowStockThreshold: _zod.z.number().nonnegative().default(10),
  thumbnail: _zod.z.string().trim().default(""),
  gallery: _zod.z.array(_zod.z.string()).default([]),
  tags: _zod.z.array(_zod.z.string()).default([]),
  attributes: _zod.z.array(ProductAttributeDocSchema).default([]),
  options: _zod.z.array(ProductOptionDocSchema).default([]),
  variants: _zod.z.array(ProductVariantDocSchema).default([]),
  seo: ProductSeoDocSchema.default({
    metaTitle: {},
    metaDescription: {},
    keywords: []
  }),
  model3d: ProductModel3DDocSchema.optional(),
  status: ProductStatusSchema.default("active"),
  editorPreference: _zod.z.enum(["tiptap", "tinymce"]).default("tiptap"),
  createdAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional()
});















exports.CategoryTypeSchema = CategoryTypeSchema; exports.CategoryLegacyLocaleEntrySchema = CategoryLegacyLocaleEntrySchema; exports.CategoryDocSchema = CategoryDocSchema; exports.ProductStatusSchema = ProductStatusSchema; exports.ProductTypeSchema = ProductTypeSchema; exports.ProductAttributeDocSchema = ProductAttributeDocSchema; exports.ProductOptionDocSchema = ProductOptionDocSchema; exports.ProductVariantDocSchema = ProductVariantDocSchema; exports.ProductSeoDocSchema = ProductSeoDocSchema; exports.ProductModel3DFormatSchema = ProductModel3DFormatSchema; exports.ProductModel3DDocSchema = ProductModel3DDocSchema; exports.PRODUCT_PRIVATE_FIELDS = PRODUCT_PRIVATE_FIELDS; exports.ProductDocSchema = ProductDocSchema;
//# sourceMappingURL=chunk-ZESQPSUU.cjs.map