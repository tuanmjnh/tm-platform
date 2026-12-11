import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema,
  SlugIndexEntryDocSchema
} from "./chunk-HHOUC2V5.js";

// src/content.ts
import { z } from "zod";
var PostFormatSchema = z.enum([
  "standard",
  "gallery",
  "video",
  "audio",
  "quote",
  "link",
  "dynamic"
]);
var PostStatusSchema = z.enum(["published", "draft", "scheduled"]);
var PostMediaItemDocSchema = z.object({
  type: z.enum(["video", "audio", "iframe"]),
  url: z.string().min(1),
  title: z.string().default("")
});
var PostQuoteDocSchema = z.object({
  text: PersistedLocalizedRecordSchema.default({}),
  author: z.string().default("")
});
var POST_PRIVATE_FIELDS = [
  "slugIndex",
  "editorPreference",
  "views",
  "isDeleted",
  "deletedAt",
  "deletedBy"
];
var PostDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  title: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  excerpt: PersistedLocalizedRecordSchema.default({}),
  body: PersistedLocalizedRecordSchema.default({}),
  category: z.string().default("Tin t\u1EE9c"),
  format: PostFormatSchema.default("standard"),
  thumbnail: z.string().default(""),
  gallery: z.array(z.string()).default([]),
  media: z.array(PostMediaItemDocSchema).default([]),
  quote: PostQuoteDocSchema.nullable().default(null),
  linkUrl: z.string().default(""),
  tags: z.array(z.string()).default([]),
  status: PostStatusSchema.default("draft"),
  editorPreference: z.enum(["tiptap", "tinymce"]).default("tiptap"),
  views: z.number().nonnegative().default(0),
  author: z.string().default("Minh Tu\u1EA5n"),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var StaticPageTemplateSchema = z.enum([
  "standard",
  "landing",
  "policy",
  "contact"
]);
var StaticPageStatusSchema = z.enum(["published", "draft"]);
var STATIC_PAGE_PRIVATE_FIELDS = [
  "slugIndex",
  "editorPreference",
  "author",
  "isDeleted",
  "deletedAt",
  "deletedBy"
];
var StaticPageDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  title: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  slugIndex: z.array(SlugIndexEntryDocSchema).default([]),
  body: PersistedLocalizedRecordSchema.default({}),
  seoTitle: PersistedLocalizedRecordSchema.default({}),
  seoDescription: PersistedLocalizedRecordSchema.default({}),
  template: StaticPageTemplateSchema.default("standard"),
  status: StaticPageStatusSchema.default("draft"),
  editorPreference: z.enum(["tiptap", "tinymce"]).default("tiptap"),
  showInSitemap: z.boolean().default(true),
  author: z.string().default("Minh Tu\u1EA5n"),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var RedirectStatusCodeSchema = z.union([
  z.literal(301),
  z.literal(302),
  z.literal(307),
  z.literal(308)
]);
var RedirectMatchTypeSchema = z.enum(["exact", "prefix"]);
var REDIRECT_PRIVATE_FIELDS = [
  "hits",
  "hitCount",
  "note",
  "legacySource",
  "isDeleted",
  "deletedAt"
];
var ContentRedirectDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  fromPath: z.string().trim().default(""),
  toPath: z.string().trim().default(""),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
  statusCode: RedirectStatusCodeSchema.default(301),
  matchType: RedirectMatchTypeSchema.default("exact"),
  active: z.boolean().default(true),
  hits: z.number().nonnegative().default(0),
  note: z.string().default(""),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});

export {
  PostFormatSchema,
  PostStatusSchema,
  PostMediaItemDocSchema,
  PostQuoteDocSchema,
  POST_PRIVATE_FIELDS,
  PostDocSchema,
  StaticPageTemplateSchema,
  StaticPageStatusSchema,
  STATIC_PAGE_PRIVATE_FIELDS,
  StaticPageDocSchema,
  RedirectStatusCodeSchema,
  RedirectMatchTypeSchema,
  REDIRECT_PRIVATE_FIELDS,
  ContentRedirectDocSchema
};
//# sourceMappingURL=chunk-YFUZNANB.js.map