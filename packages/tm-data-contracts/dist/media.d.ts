import { z } from 'zod';

declare const MEDIA_PRIVATE_FIELDS: readonly ["providerMeta", "uploadedBy", "sourceNote", "storageKey", "originHost"];
declare const MediaAssetResourceTypeSchema: z.ZodEnum<{
    model3d: "model3d";
    video: "video";
    audio: "audio";
    image: "image";
    document: "document";
    other: "other";
}>;
type MediaAssetResourceType = z.infer<typeof MediaAssetResourceTypeSchema>;
declare const MediaAssetProviderSchema: z.ZodEnum<{
    link: "link";
    local: "local";
    cloudinary: "cloudinary";
    s3: "s3";
    external: "external";
}>;
type MediaAssetProvider = z.infer<typeof MediaAssetProviderSchema>;
declare const MediaAssetStatusSchema: z.ZodEnum<{
    archived: "archived";
    uploading: "uploading";
    processing: "processing";
    ready: "ready";
    failed: "failed";
}>;
type MediaAssetStatus = z.infer<typeof MediaAssetStatusSchema>;
/**
 * Canonical persisted shape of `media_assets` collection.
 * Source-aligned with TM-Admin `MediaAsset`; storage bytes are never persisted here.
 */
declare const MediaAssetDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    name: z.ZodDefault<z.ZodString>;
    url: z.ZodString;
    provider: z.ZodDefault<z.ZodEnum<{
        link: "link";
        local: "local";
        cloudinary: "cloudinary";
        s3: "s3";
        external: "external";
    }>>;
    storageKey: z.ZodOptional<z.ZodString>;
    folder: z.ZodDefault<z.ZodString>;
    resourceType: z.ZodDefault<z.ZodEnum<{
        model3d: "model3d";
        video: "video";
        audio: "audio";
        image: "image";
        document: "document";
        other: "other";
    }>>;
    mimeType: z.ZodOptional<z.ZodString>;
    sizeKb: z.ZodOptional<z.ZodNumber>;
    sizeBytes: z.ZodOptional<z.ZodNumber>;
    width: z.ZodOptional<z.ZodNumber>;
    height: z.ZodOptional<z.ZodNumber>;
    checksum: z.ZodOptional<z.ZodString>;
    originHost: z.ZodOptional<z.ZodString>;
    sourceNote: z.ZodOptional<z.ZodString>;
    isFavorite: z.ZodDefault<z.ZodBoolean>;
    usageCount: z.ZodDefault<z.ZodNumber>;
    lastUsedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    providerMeta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    alt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString>>;
    uploadedBy: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<{
        archived: "archived";
        uploading: "uploading";
        processing: "processing";
        ready: "ready";
        failed: "failed";
    }>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type MediaAssetDoc = z.infer<typeof MediaAssetDocSchema>;
declare const MediaAssetUsageRoleSchema: z.ZodEnum<{
    primary: "primary";
    gallery: "gallery";
    poster: "poster";
    ar: "ar";
    inline: "inline";
}>;
type MediaAssetUsageRole = z.infer<typeof MediaAssetUsageRoleSchema>;
declare const MediaAssetUsageDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    assetId: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>;
    ownerCollection: z.ZodEnum<{
        products: "products";
        posts: "posts";
        static_pages: "static_pages";
        companies: "companies";
        banners: "banners";
    }>;
    ownerId: z.ZodString;
    fieldPath: z.ZodString;
    role: z.ZodDefault<z.ZodEnum<{
        primary: "primary";
        gallery: "gallery";
        poster: "poster";
        ar: "ar";
        inline: "inline";
    }>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type MediaAssetUsageDoc = z.infer<typeof MediaAssetUsageDocSchema>;

export { MEDIA_PRIVATE_FIELDS, type MediaAssetDoc, MediaAssetDocSchema, type MediaAssetProvider, MediaAssetProviderSchema, type MediaAssetResourceType, MediaAssetResourceTypeSchema, type MediaAssetStatus, MediaAssetStatusSchema, type MediaAssetUsageDoc, MediaAssetUsageDocSchema, type MediaAssetUsageRole, MediaAssetUsageRoleSchema };
