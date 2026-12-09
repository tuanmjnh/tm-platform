import { z } from 'zod';

declare const CategoryTypeSchema: z.ZodEnum<{
    post: "post";
    product: "product";
}>;
type CategoryType = z.infer<typeof CategoryTypeSchema>;
declare const CategoryLegacyLocaleEntrySchema: z.ZodObject<{
    locale: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
/**
 * Canonical persisted shape of `categories` collection.
 * Source verified in `tm-admin/server/models/Category.ts` + legacy fields read by `bootstrap` & `tm-site`.
 */
declare const CategoryDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    name: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    title: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slug: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slugIndex: z.ZodDefault<z.ZodArray<z.ZodObject<{
        locale: z.ZodString;
        value: z.ZodString;
    }, z.core.$strip>>>;
    locales: z.ZodOptional<z.ZodUnion<readonly [z.ZodArray<z.ZodObject<{
        locale: z.ZodOptional<z.ZodString>;
        title: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        slug: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>, z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodString, z.ZodUnknown>>]>>;
    type: z.ZodDefault<z.ZodEnum<{
        post: "post";
        product: "product";
    }>>;
    parentId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
    active: z.ZodDefault<z.ZodBoolean>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    status: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type CategoryDoc = z.infer<typeof CategoryDocSchema>;
declare const ProductStatusSchema: z.ZodEnum<{
    active: "active";
    draft: "draft";
    out_of_stock: "out_of_stock";
}>;
type ProductStatus = z.infer<typeof ProductStatusSchema>;
declare const ProductTypeSchema: z.ZodEnum<{
    simple: "simple";
    variable: "variable";
}>;
type ProductType = z.infer<typeof ProductTypeSchema>;
declare const ProductAttributeDocSchema: z.ZodObject<{
    k: z.ZodString;
    v: z.ZodString;
    g: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
type ProductAttributeDoc = z.infer<typeof ProductAttributeDocSchema>;
declare const ProductOptionDocSchema: z.ZodObject<{
    title: z.ZodString;
    code: z.ZodString;
    values: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
type ProductOptionDoc = z.infer<typeof ProductOptionDocSchema>;
/**
 * Persisted product variant document inside `products.variants[]`.
 * Contains `costPrice` (RESTRICTED: never expose to unauthenticated public APIs).
 */
declare const ProductVariantDocSchema: z.ZodObject<{
    sku: z.ZodString;
    barcode: z.ZodDefault<z.ZodString>;
    label: z.ZodDefault<z.ZodString>;
    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
    }, z.core.$strip>>>;
    price: z.ZodDefault<z.ZodNumber>;
    compareAtPrice: z.ZodDefault<z.ZodNumber>;
    costPrice: z.ZodDefault<z.ZodNumber>;
    stock: z.ZodDefault<z.ZodNumber>;
    thumbnail: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
type ProductVariantDoc = z.infer<typeof ProductVariantDocSchema>;
declare const ProductSeoDocSchema: z.ZodObject<{
    metaTitle: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    metaDescription: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    keywords: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
type ProductSeoDoc = z.infer<typeof ProductSeoDocSchema>;
declare const ProductModel3DFormatSchema: z.ZodEnum<{
    glb: "glb";
    gltf: "gltf";
}>;
type ProductModel3DFormat = z.infer<typeof ProductModel3DFormatSchema>;
declare const ProductModel3DDocSchema: z.ZodObject<{
    url: z.ZodString;
    format: z.ZodDefault<z.ZodEnum<{
        glb: "glb";
        gltf: "gltf";
    }>>;
    posterUrl: z.ZodString;
    usdzUrl: z.ZodOptional<z.ZodString>;
    assetId: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    posterAssetId: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    usdzAssetId: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    autoRotate: z.ZodDefault<z.ZodBoolean>;
    cameraControls: z.ZodDefault<z.ZodBoolean>;
    autoPlayAnimation: z.ZodDefault<z.ZodBoolean>;
    fileSizeBytes: z.ZodOptional<z.ZodNumber>;
    checksum: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type ProductModel3DDoc = z.infer<typeof ProductModel3DDocSchema>;
/**
 * Fields in `products` that MUST NEVER leak into unauthenticated storefront payloads.
 */
declare const PRODUCT_PRIVATE_FIELDS: readonly ["costPrice", "lastImportPrice", "lowStockThreshold", "slugIndex", "editorPreference", "isDeleted", "deletedAt", "deletedBy"];
/**
 * Canonical persisted shape of `products` collection.
 * Source verified in `tm-admin/server/models/Product.ts`.
 * `price` / `compareAtPrice` / `costPrice` store raw VND numeric values (`R-06` note).
 */
declare const ProductDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    sku: z.ZodString;
    barcode: z.ZodDefault<z.ZodString>;
    uom: z.ZodDefault<z.ZodString>;
    productType: z.ZodDefault<z.ZodEnum<{
        simple: "simple";
        variable: "variable";
    }>>;
    name: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slug: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slugIndex: z.ZodDefault<z.ZodArray<z.ZodObject<{
        locale: z.ZodString;
        value: z.ZodString;
    }, z.core.$strip>>>;
    description: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    categoryId: z.ZodDefault<z.ZodString>;
    categoryName: z.ZodDefault<z.ZodString>;
    price: z.ZodDefault<z.ZodNumber>;
    compareAtPrice: z.ZodDefault<z.ZodNumber>;
    costPrice: z.ZodDefault<z.ZodNumber>;
    stock: z.ZodDefault<z.ZodNumber>;
    lowStockThreshold: z.ZodDefault<z.ZodNumber>;
    thumbnail: z.ZodDefault<z.ZodString>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodString>>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString>>;
    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
        g: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>>;
    options: z.ZodDefault<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        code: z.ZodString;
        values: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>>;
    variants: z.ZodDefault<z.ZodArray<z.ZodObject<{
        sku: z.ZodString;
        barcode: z.ZodDefault<z.ZodString>;
        label: z.ZodDefault<z.ZodString>;
        attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
            k: z.ZodString;
            v: z.ZodString;
        }, z.core.$strip>>>;
        price: z.ZodDefault<z.ZodNumber>;
        compareAtPrice: z.ZodDefault<z.ZodNumber>;
        costPrice: z.ZodDefault<z.ZodNumber>;
        stock: z.ZodDefault<z.ZodNumber>;
        thumbnail: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>>;
    seo: z.ZodDefault<z.ZodObject<{
        metaTitle: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
        metaDescription: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
        keywords: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
    model3d: z.ZodOptional<z.ZodObject<{
        url: z.ZodString;
        format: z.ZodDefault<z.ZodEnum<{
            glb: "glb";
            gltf: "gltf";
        }>>;
        posterUrl: z.ZodString;
        usdzUrl: z.ZodOptional<z.ZodString>;
        assetId: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
            toString: z.ZodUnknown;
        }, z.core.$strip>, z.ZodTransform<string, {
            toString: unknown;
        }>>]>>;
        posterAssetId: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
            toString: z.ZodUnknown;
        }, z.core.$strip>, z.ZodTransform<string, {
            toString: unknown;
        }>>]>>;
        usdzAssetId: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
            toString: z.ZodUnknown;
        }, z.core.$strip>, z.ZodTransform<string, {
            toString: unknown;
        }>>]>>;
        autoRotate: z.ZodDefault<z.ZodBoolean>;
        cameraControls: z.ZodDefault<z.ZodBoolean>;
        autoPlayAnimation: z.ZodDefault<z.ZodBoolean>;
        fileSizeBytes: z.ZodOptional<z.ZodNumber>;
        checksum: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        draft: "draft";
        out_of_stock: "out_of_stock";
    }>>;
    editorPreference: z.ZodDefault<z.ZodEnum<{
        tiptap: "tiptap";
        tinymce: "tinymce";
    }>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type ProductDoc = z.infer<typeof ProductDocSchema>;

export { type CategoryDoc, CategoryDocSchema, CategoryLegacyLocaleEntrySchema, type CategoryType, CategoryTypeSchema, PRODUCT_PRIVATE_FIELDS, type ProductAttributeDoc, ProductAttributeDocSchema, type ProductDoc, ProductDocSchema, type ProductModel3DDoc, ProductModel3DDocSchema, type ProductModel3DFormat, ProductModel3DFormatSchema, type ProductOptionDoc, ProductOptionDocSchema, type ProductSeoDoc, ProductSeoDocSchema, type ProductStatus, ProductStatusSchema, type ProductType, ProductTypeSchema, type ProductVariantDoc, ProductVariantDocSchema };
