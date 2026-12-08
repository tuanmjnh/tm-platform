import { z } from 'zod';

declare const PostFormatSchema: z.ZodEnum<{
    gallery: "gallery";
    standard: "standard";
    video: "video";
    audio: "audio";
    quote: "quote";
    link: "link";
    dynamic: "dynamic";
}>;
type PostFormat = z.infer<typeof PostFormatSchema>;
declare const PostStatusSchema: z.ZodEnum<{
    draft: "draft";
    published: "published";
    scheduled: "scheduled";
}>;
type PostStatus = z.infer<typeof PostStatusSchema>;
declare const PostMediaItemDocSchema: z.ZodObject<{
    type: z.ZodEnum<{
        video: "video";
        audio: "audio";
        iframe: "iframe";
    }>;
    url: z.ZodString;
    title: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
type PostMediaItemDoc = z.infer<typeof PostMediaItemDocSchema>;
declare const PostQuoteDocSchema: z.ZodObject<{
    text: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    author: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
type PostQuoteDoc = z.infer<typeof PostQuoteDocSchema>;
declare const POST_PRIVATE_FIELDS: readonly ["slugIndex", "editorPreference", "views", "isDeleted", "deletedAt", "deletedBy"];
/**
 * Canonical persisted shape of `posts` collection.
 * Source verified in `tm-admin/server/models/Post.ts`.
 */
declare const PostDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    title: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slug: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slugIndex: z.ZodDefault<z.ZodArray<z.ZodObject<{
        locale: z.ZodString;
        value: z.ZodString;
    }, z.core.$strip>>>;
    excerpt: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    body: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    category: z.ZodDefault<z.ZodString>;
    format: z.ZodDefault<z.ZodEnum<{
        gallery: "gallery";
        standard: "standard";
        video: "video";
        audio: "audio";
        quote: "quote";
        link: "link";
        dynamic: "dynamic";
    }>>;
    thumbnail: z.ZodDefault<z.ZodString>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodString>>;
    media: z.ZodDefault<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            video: "video";
            audio: "audio";
            iframe: "iframe";
        }>;
        url: z.ZodString;
        title: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>>;
    quote: z.ZodDefault<z.ZodNullable<z.ZodObject<{
        text: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
        author: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>>;
    linkUrl: z.ZodDefault<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString>>;
    status: z.ZodDefault<z.ZodEnum<{
        draft: "draft";
        published: "published";
        scheduled: "scheduled";
    }>>;
    editorPreference: z.ZodDefault<z.ZodEnum<{
        tiptap: "tiptap";
        tinymce: "tinymce";
    }>>;
    views: z.ZodDefault<z.ZodNumber>;
    author: z.ZodDefault<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type PostDoc = z.infer<typeof PostDocSchema>;
declare const StaticPageTemplateSchema: z.ZodEnum<{
    standard: "standard";
    landing: "landing";
    policy: "policy";
    contact: "contact";
}>;
type StaticPageTemplate = z.infer<typeof StaticPageTemplateSchema>;
declare const StaticPageStatusSchema: z.ZodEnum<{
    draft: "draft";
    published: "published";
}>;
type StaticPageStatus = z.infer<typeof StaticPageStatusSchema>;
declare const STATIC_PAGE_PRIVATE_FIELDS: readonly ["slugIndex", "editorPreference", "author", "isDeleted", "deletedAt", "deletedBy"];
/**
 * Canonical persisted shape of `static_pages` collection.
 * Source verified in `tm-admin/server/models/StaticPage.ts`.
 */
declare const StaticPageDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    title: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slug: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    slugIndex: z.ZodDefault<z.ZodArray<z.ZodObject<{
        locale: z.ZodString;
        value: z.ZodString;
    }, z.core.$strip>>>;
    body: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    seoTitle: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    seoDescription: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    template: z.ZodDefault<z.ZodEnum<{
        standard: "standard";
        landing: "landing";
        policy: "policy";
        contact: "contact";
    }>>;
    status: z.ZodDefault<z.ZodEnum<{
        draft: "draft";
        published: "published";
    }>>;
    editorPreference: z.ZodDefault<z.ZodEnum<{
        tiptap: "tiptap";
        tinymce: "tinymce";
    }>>;
    showInSitemap: z.ZodDefault<z.ZodBoolean>;
    author: z.ZodDefault<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type StaticPageDoc = z.infer<typeof StaticPageDocSchema>;
declare const RedirectStatusCodeSchema: z.ZodUnion<readonly [z.ZodLiteral<301>, z.ZodLiteral<302>, z.ZodLiteral<307>, z.ZodLiteral<308>]>;
type RedirectStatusCode = z.infer<typeof RedirectStatusCodeSchema>;
declare const RedirectMatchTypeSchema: z.ZodEnum<{
    prefix: "prefix";
    exact: "exact";
}>;
type RedirectMatchType = z.infer<typeof RedirectMatchTypeSchema>;
declare const REDIRECT_PRIVATE_FIELDS: readonly ["hits", "hitCount", "note", "legacySource", "isDeleted", "deletedAt"];
/**
 * Canonical persisted shape of `content_redirects` collection.
 * Source verified in `tm-admin/server/models/ContentRedirect.ts`.
 */
declare const ContentRedirectDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    fromPath: z.ZodDefault<z.ZodString>;
    toPath: z.ZodDefault<z.ZodString>;
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    statusCode: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<301>, z.ZodLiteral<302>, z.ZodLiteral<307>, z.ZodLiteral<308>]>>;
    matchType: z.ZodDefault<z.ZodEnum<{
        prefix: "prefix";
        exact: "exact";
    }>>;
    active: z.ZodDefault<z.ZodBoolean>;
    hits: z.ZodDefault<z.ZodNumber>;
    note: z.ZodDefault<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type ContentRedirectDoc = z.infer<typeof ContentRedirectDocSchema>;

export { type ContentRedirectDoc, ContentRedirectDocSchema, POST_PRIVATE_FIELDS, type PostDoc, PostDocSchema, type PostFormat, PostFormatSchema, type PostMediaItemDoc, PostMediaItemDocSchema, type PostQuoteDoc, PostQuoteDocSchema, type PostStatus, PostStatusSchema, REDIRECT_PRIVATE_FIELDS, type RedirectMatchType, RedirectMatchTypeSchema, type RedirectStatusCode, RedirectStatusCodeSchema, STATIC_PAGE_PRIVATE_FIELDS, type StaticPageDoc, StaticPageDocSchema, type StaticPageStatus, StaticPageStatusSchema, type StaticPageTemplate, StaticPageTemplateSchema };
