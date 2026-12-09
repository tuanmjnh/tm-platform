import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema,
  SlugIndexEntryDocSchema
} from "./chunk-TTQXE3VE.js";

// src/catalog.ts
import { z } from "zod";
var CategoryTypeSchema = z.enum(["post", "product"]);
var CategoryLegacyLocaleEntrySchema = z.object({
  locale: z.string().optional(),
  title: z.string().optional(),
  name: z.string().optional(),
  slug: z.string().optional()
});
var CategoryDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  name: PersistedLocalizedRecordSchema.optional(),
  title: PersistedLocalizedRecordSchema.optional(),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  locales: z.union([z.array(CategoryLegacyLocaleEntrySchema), z.record(z.string(), z.record(z.string(), z.unknown()))]).optional(),
  type: CategoryTypeSchema.default("product"),
  parentId: z.string().nullable().default(null),
  sortOrder: z.number().default(0),
  active: z.boolean().default(true),
  isActive: z.boolean().optional(),
  status: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var ProductStatusSchema = z.enum(["active", "draft", "out_of_stock"]);
var ProductTypeSchema = z.enum(["simple", "variable"]);
var ProductAttributeDocSchema = z.object({
  k: z.string().trim().min(1),
  v: z.string().trim(),
  g: z.string().trim().default("")
});
var ProductOptionDocSchema = z.object({
  title: z.string().trim().min(1),
  code: z.string().trim().min(1),
  values: z.array(z.string()).default([])
});
var ProductVariantDocSchema = z.object({
  sku: z.string().trim().min(1).toUpperCase(),
  barcode: z.string().trim().default(""),
  label: z.string().trim().default(""),
  attributes: z.array(z.object({ k: z.string().trim().min(1), v: z.string().trim() })).default([]),
  price: z.number().nonnegative().default(0),
  compareAtPrice: z.number().nonnegative().default(0),
  costPrice: z.number().nonnegative().default(0),
  stock: z.number().nonnegative().default(0),
  thumbnail: z.string().trim().default("")
});
var ProductSeoDocSchema = z.object({
  metaTitle: PersistedLocalizedRecordSchema.default({}),
  metaDescription: PersistedLocalizedRecordSchema.default({}),
  keywords: z.array(z.string()).default([])
});
var ProductModel3DFormatSchema = z.enum(["glb", "gltf"]);
var ProductModel3DDocSchema = z.object({
  url: z.string().trim().min(1).max(2048),
  format: ProductModel3DFormatSchema.default("glb"),
  posterUrl: z.string().trim().min(1).max(2048),
  usdzUrl: z.string().trim().min(1).max(2048).optional(),
  assetId: PersistedObjectIdSchema.optional(),
  posterAssetId: PersistedObjectIdSchema.optional(),
  usdzAssetId: PersistedObjectIdSchema.optional(),
  autoRotate: z.boolean().default(false),
  cameraControls: z.boolean().default(true),
  autoPlayAnimation: z.boolean().default(false),
  fileSizeBytes: z.number().int().nonnegative().optional(),
  checksum: z.string().trim().min(1).optional()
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
var ProductDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  sku: z.string().trim().min(1).toUpperCase(),
  barcode: z.string().trim().default(""),
  uom: z.string().trim().default(""),
  productType: ProductTypeSchema.default("simple"),
  name: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  description: PersistedLocalizedRecordSchema.default({}),
  categoryId: z.string().default(""),
  categoryName: z.string().default(""),
  price: z.number().nonnegative().default(0),
  compareAtPrice: z.number().nonnegative().default(0),
  costPrice: z.number().nonnegative().default(0),
  stock: z.number().nonnegative().default(0),
  lowStockThreshold: z.number().nonnegative().default(10),
  thumbnail: z.string().trim().default(""),
  gallery: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  attributes: z.array(ProductAttributeDocSchema).default([]),
  options: z.array(ProductOptionDocSchema).default([]),
  variants: z.array(ProductVariantDocSchema).default([]),
  seo: ProductSeoDocSchema.default({
    metaTitle: {},
    metaDescription: {},
    keywords: []
  }),
  model3d: ProductModel3DDocSchema.optional(),
  status: ProductStatusSchema.default("active"),
  editorPreference: z.enum(["tiptap", "tinymce"]).default("tiptap"),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});

export {
  CategoryTypeSchema,
  CategoryLegacyLocaleEntrySchema,
  CategoryDocSchema,
  ProductStatusSchema,
  ProductTypeSchema,
  ProductAttributeDocSchema,
  ProductOptionDocSchema,
  ProductVariantDocSchema,
  ProductSeoDocSchema,
  ProductModel3DFormatSchema,
  ProductModel3DDocSchema,
  PRODUCT_PRIVATE_FIELDS,
  ProductDocSchema
};
//# sourceMappingURL=chunk-4LQBWJ2A.js.map