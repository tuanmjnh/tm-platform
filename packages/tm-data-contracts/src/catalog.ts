import { z } from 'zod'
import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema,
  SlugIndexEntryDocSchema
} from './common.js'

export const CategoryTypeSchema = z.enum(['post', 'product'])
export type CategoryType = z.infer<typeof CategoryTypeSchema>

export const CategoryLegacyLocaleEntrySchema = z.object({
  locale: z.string().optional(),
  title: z.string().optional(),
  name: z.string().optional(),
  slug: z.string().optional()
})

/**
 * Canonical persisted shape of `categories` collection.
 * Source verified in `tm-admin/server/models/Category.ts` + legacy fields read by `bootstrap` & `tm-site`.
 */
export const CategoryDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  name: PersistedLocalizedRecordSchema.optional(),
  title: PersistedLocalizedRecordSchema.optional(),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  locales: z.union([z.array(CategoryLegacyLocaleEntrySchema), z.record(z.string(), z.record(z.string(), z.unknown()))]).optional(),
  type: CategoryTypeSchema.default('product'),
  parentId: z.string().nullable().default(null),
  sortOrder: z.number().default(0),
  active: z.boolean().default(true),
  isActive: z.boolean().optional(),
  status: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type CategoryDoc = z.infer<typeof CategoryDocSchema>

export const ProductStatusSchema = z.enum(['active', 'draft', 'out_of_stock'])
export type ProductStatus = z.infer<typeof ProductStatusSchema>

export const ProductTypeSchema = z.enum(['simple', 'variable'])
export type ProductType = z.infer<typeof ProductTypeSchema>

export const ProductAttributeDocSchema = z.object({
  k: z.string().trim().min(1),
  v: z.string().trim(),
  g: z.string().trim().default('')
})
export type ProductAttributeDoc = z.infer<typeof ProductAttributeDocSchema>

export const ProductOptionDocSchema = z.object({
  title: z.string().trim().min(1),
  code: z.string().trim().min(1),
  values: z.array(z.string()).default([])
})
export type ProductOptionDoc = z.infer<typeof ProductOptionDocSchema>

/**
 * Persisted product variant document inside `products.variants[]`.
 * Contains `costPrice` (RESTRICTED: never expose to unauthenticated public APIs).
 */
export const ProductVariantDocSchema = z.object({
  sku: z.string().trim().min(1).toUpperCase(),
  barcode: z.string().trim().default(''),
  label: z.string().trim().default(''),
  attributes: z
    .array(z.object({ k: z.string().trim().min(1), v: z.string().trim() }))
    .default([]),
  price: z.number().nonnegative().default(0),
  compareAtPrice: z.number().nonnegative().default(0),
  costPrice: z.number().nonnegative().default(0),
  stock: z.number().nonnegative().default(0),
  thumbnail: z.string().trim().default('')
})
export type ProductVariantDoc = z.infer<typeof ProductVariantDocSchema>

export const ProductSeoDocSchema = z.object({
  metaTitle: PersistedLocalizedRecordSchema.default({}),
  metaDescription: PersistedLocalizedRecordSchema.default({}),
  keywords: z.array(z.string()).default([])
})
export type ProductSeoDoc = z.infer<typeof ProductSeoDocSchema>

export const ProductModel3DFormatSchema = z.enum(['glb', 'gltf'])
export type ProductModel3DFormat = z.infer<typeof ProductModel3DFormatSchema>

export const ProductModel3DDocSchema = z.object({
  url: z.string().trim().min(1).max(2048),
  format: ProductModel3DFormatSchema.default('glb'),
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
})
export type ProductModel3DDoc = z.infer<typeof ProductModel3DDocSchema>

/**
 * Fields in `products` that MUST NEVER leak into unauthenticated storefront payloads.
 */
export const PRODUCT_PRIVATE_FIELDS = [
  'costPrice',
  'lastImportPrice',
  'lowStockThreshold',
  'slugIndex',
  'editorPreference',
  'isDeleted',
  'deletedAt',
  'deletedBy'
] as const

/**
 * Canonical persisted shape of `products` collection.
 * Source verified in `tm-admin/server/models/Product.ts`.
 * `price` / `compareAtPrice` / `costPrice` store raw VND numeric values (`R-06` note).
 */
export const ProductDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  sku: z.string().trim().min(1).toUpperCase(),
  barcode: z.string().trim().default(''),
  uom: z.string().trim().default(''),
  productType: ProductTypeSchema.default('simple'),
  name: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  description: PersistedLocalizedRecordSchema.default({}),
  categoryId: z.string().default(''),
  categoryName: z.string().default(''),
  price: z.number().nonnegative().default(0),
  compareAtPrice: z.number().nonnegative().default(0),
  costPrice: z.number().nonnegative().default(0),
  stock: z.number().nonnegative().default(0),
  lowStockThreshold: z.number().nonnegative().default(10),
  thumbnail: z.string().trim().default(''),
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
  status: ProductStatusSchema.default('active'),
  editorPreference: z.enum(['tiptap', 'tinymce']).default('tiptap'),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type ProductDoc = z.infer<typeof ProductDocSchema>
