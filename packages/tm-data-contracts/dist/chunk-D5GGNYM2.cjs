"use strict";Object.defineProperty(exports, "__esModule", {value: true});





var _chunkKSIA2WHXcjs = require('./chunk-KSIA2WHX.cjs');

// src/catalog.ts
var _zod = require('zod');
var CategoryTypeSchema = _zod.z.enum(["post", "product"]);
var CategoryLegacyLocaleEntrySchema = _zod.z.object({
  locale: _zod.z.string().optional(),
  title: _zod.z.string().optional(),
  name: _zod.z.string().optional(),
  slug: _zod.z.string().optional()
});
var CategoryDocSchema = _chunkKSIA2WHXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  name: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.optional(),
  title: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.optional(),
  slug: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  slugIndex: _zod.z.array(_chunkKSIA2WHXcjs.SlugIndexEntryDocSchema).default([]),
  locales: _zod.z.union([_zod.z.array(CategoryLegacyLocaleEntrySchema), _zod.z.record(_zod.z.string(), _zod.z.record(_zod.z.string(), _zod.z.unknown()))]).optional(),
  type: CategoryTypeSchema.default("product"),
  parentId: _zod.z.string().nullable().default(null),
  sortOrder: _zod.z.number().default(0),
  active: _zod.z.boolean().default(true),
  isActive: _zod.z.boolean().optional(),
  status: _zod.z.string().optional(),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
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
  metaTitle: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  metaDescription: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  keywords: _zod.z.array(_zod.z.string()).default([])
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
var ProductDocSchema = _chunkKSIA2WHXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  sku: _zod.z.string().trim().min(1).toUpperCase(),
  barcode: _zod.z.string().trim().default(""),
  uom: _zod.z.string().trim().default(""),
  productType: ProductTypeSchema.default("simple"),
  name: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  slug: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  slugIndex: _zod.z.array(_chunkKSIA2WHXcjs.SlugIndexEntryDocSchema).default([]),
  description: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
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
  status: ProductStatusSchema.default("active"),
  editorPreference: _zod.z.enum(["tiptap", "tinymce"]).default("tiptap"),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});













exports.CategoryTypeSchema = CategoryTypeSchema; exports.CategoryLegacyLocaleEntrySchema = CategoryLegacyLocaleEntrySchema; exports.CategoryDocSchema = CategoryDocSchema; exports.ProductStatusSchema = ProductStatusSchema; exports.ProductTypeSchema = ProductTypeSchema; exports.ProductAttributeDocSchema = ProductAttributeDocSchema; exports.ProductOptionDocSchema = ProductOptionDocSchema; exports.ProductVariantDocSchema = ProductVariantDocSchema; exports.ProductSeoDocSchema = ProductSeoDocSchema; exports.PRODUCT_PRIVATE_FIELDS = PRODUCT_PRIVATE_FIELDS; exports.ProductDocSchema = ProductDocSchema;
//# sourceMappingURL=chunk-D5GGNYM2.cjs.map