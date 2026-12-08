import { z } from 'zod'
import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema,
  SlugIndexEntryDocSchema
} from './common.js'

export const PostFormatSchema = z.enum([
  'standard',
  'gallery',
  'video',
  'audio',
  'quote',
  'link',
  'dynamic'
])
export type PostFormat = z.infer<typeof PostFormatSchema>

export const PostStatusSchema = z.enum(['published', 'draft', 'scheduled'])
export type PostStatus = z.infer<typeof PostStatusSchema>

export const PostMediaItemDocSchema = z.object({
  type: z.enum(['video', 'audio', 'iframe']),
  url: z.string().min(1),
  title: z.string().default('')
})
export type PostMediaItemDoc = z.infer<typeof PostMediaItemDocSchema>

export const PostQuoteDocSchema = z.object({
  text: PersistedLocalizedRecordSchema.default({}),
  author: z.string().default('')
})
export type PostQuoteDoc = z.infer<typeof PostQuoteDocSchema>

export const POST_PRIVATE_FIELDS = [
  'slugIndex',
  'editorPreference',
  'views',
  'isDeleted',
  'deletedAt',
  'deletedBy'
] as const

/**
 * Canonical persisted shape of `posts` collection.
 * Source verified in `tm-admin/server/models/Post.ts`.
 */
export const PostDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  title: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  excerpt: PersistedLocalizedRecordSchema.default({}),
  body: PersistedLocalizedRecordSchema.default({}),
  category: z.string().default('Tin tức'),
  format: PostFormatSchema.default('standard'),
  thumbnail: z.string().default(''),
  gallery: z.array(z.string()).default([]),
  media: z.array(PostMediaItemDocSchema).default([]),
  quote: PostQuoteDocSchema.nullable().default(null),
  linkUrl: z.string().default(''),
  tags: z.array(z.string()).default([]),
  status: PostStatusSchema.default('draft'),
  editorPreference: z.enum(['tiptap', 'tinymce']).default('tiptap'),
  views: z.number().nonnegative().default(0),
  author: z.string().default('Minh Tuấn'),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type PostDoc = z.infer<typeof PostDocSchema>

export const StaticPageTemplateSchema = z.enum([
  'standard',
  'landing',
  'policy',
  'contact'
])
export type StaticPageTemplate = z.infer<typeof StaticPageTemplateSchema>

export const StaticPageStatusSchema = z.enum(['published', 'draft'])
export type StaticPageStatus = z.infer<typeof StaticPageStatusSchema>

export const STATIC_PAGE_PRIVATE_FIELDS = [
  'slugIndex',
  'editorPreference',
  'author',
  'isDeleted',
  'deletedAt',
  'deletedBy'
] as const

/**
 * Canonical persisted shape of `static_pages` collection.
 * Source verified in `tm-admin/server/models/StaticPage.ts`.
 */
export const StaticPageDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  title: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  body: PersistedLocalizedRecordSchema.default({}),
  seoTitle: PersistedLocalizedRecordSchema.default({}),
  seoDescription: PersistedLocalizedRecordSchema.default({}),
  template: StaticPageTemplateSchema.default('standard'),
  status: StaticPageStatusSchema.default('draft'),
  editorPreference: z.enum(['tiptap', 'tinymce']).default('tiptap'),
  showInSitemap: z.boolean().default(true),
  author: z.string().default('Minh Tuấn'),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type StaticPageDoc = z.infer<typeof StaticPageDocSchema>

export const RedirectStatusCodeSchema = z.union([
  z.literal(301),
  z.literal(302),
  z.literal(307),
  z.literal(308)
])
export type RedirectStatusCode = z.infer<typeof RedirectStatusCodeSchema>

export const RedirectMatchTypeSchema = z.enum(['exact', 'prefix'])
export type RedirectMatchType = z.infer<typeof RedirectMatchTypeSchema>

export const REDIRECT_PRIVATE_FIELDS = [
  'hits',
  'hitCount',
  'note',
  'legacySource',
  'isDeleted',
  'deletedAt'
] as const

/**
 * Canonical persisted shape of `content_redirects` collection.
 * Source verified in `tm-admin/server/models/ContentRedirect.ts`.
 */
export const ContentRedirectDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  fromPath: z.string().trim().default(''),
  toPath: z.string().trim().default(''),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
  statusCode: RedirectStatusCodeSchema.default(301),
  matchType: RedirectMatchTypeSchema.default('exact'),
  active: z.boolean().default(true),
  hits: z.number().nonnegative().default(0),
  note: z.string().default(''),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type ContentRedirectDoc = z.infer<typeof ContentRedirectDocSchema>
