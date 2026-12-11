"use strict";Object.defineProperty(exports, "__esModule", {value: true});





var _chunkZMR2NFNXcjs = require('./chunk-ZMR2NFNX.cjs');

// src/content.ts
var _zod = require('zod');
var PostFormatSchema = _zod.z.enum([
  "standard",
  "gallery",
  "video",
  "audio",
  "quote",
  "link",
  "dynamic"
]);
var PostStatusSchema = _zod.z.enum(["published", "draft", "scheduled"]);
var PostMediaItemDocSchema = _zod.z.object({
  type: _zod.z.enum(["video", "audio", "iframe"]),
  url: _zod.z.string().min(1),
  title: _zod.z.string().default("")
});
var PostQuoteDocSchema = _zod.z.object({
  text: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  author: _zod.z.string().default("")
});
var POST_PRIVATE_FIELDS = [
  "slugIndex",
  "editorPreference",
  "views",
  "isDeleted",
  "deletedAt",
  "deletedBy"
];
var PostDocSchema = _chunkZMR2NFNXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  title: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slug: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slugIndex: _zod.z.array(_chunkZMR2NFNXcjs.SlugIndexEntryDocSchema).default([]),
  excerpt: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  body: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  category: _zod.z.string().default("Tin t\u1EE9c"),
  format: PostFormatSchema.default("standard"),
  thumbnail: _zod.z.string().default(""),
  gallery: _zod.z.array(_zod.z.string()).default([]),
  media: _zod.z.array(PostMediaItemDocSchema).default([]),
  quote: PostQuoteDocSchema.nullable().default(null),
  linkUrl: _zod.z.string().default(""),
  tags: _zod.z.array(_zod.z.string()).default([]),
  status: PostStatusSchema.default("draft"),
  editorPreference: _zod.z.enum(["tiptap", "tinymce"]).default("tiptap"),
  views: _zod.z.number().nonnegative().default(0),
  author: _zod.z.string().default("Minh Tu\u1EA5n"),
  createdAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional()
});
var StaticPageTemplateSchema = _zod.z.enum([
  "standard",
  "landing",
  "policy",
  "contact"
]);
var StaticPageStatusSchema = _zod.z.enum(["published", "draft"]);
var STATIC_PAGE_PRIVATE_FIELDS = [
  "slugIndex",
  "editorPreference",
  "author",
  "isDeleted",
  "deletedAt",
  "deletedBy"
];
var StaticPageDocSchema = _chunkZMR2NFNXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  title: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slug: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  slugIndex: _zod.z.array(_chunkZMR2NFNXcjs.SlugIndexEntryDocSchema).default([]),
  body: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  seoTitle: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  seoDescription: _chunkZMR2NFNXcjs.PersistedLocalizedRecordSchema.default({}),
  template: StaticPageTemplateSchema.default("standard"),
  status: StaticPageStatusSchema.default("draft"),
  editorPreference: _zod.z.enum(["tiptap", "tinymce"]).default("tiptap"),
  showInSitemap: _zod.z.boolean().default(true),
  author: _zod.z.string().default("Minh Tu\u1EA5n"),
  createdAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional()
});
var RedirectStatusCodeSchema = _zod.z.union([
  _zod.z.literal(301),
  _zod.z.literal(302),
  _zod.z.literal(307),
  _zod.z.literal(308)
]);
var RedirectMatchTypeSchema = _zod.z.enum(["exact", "prefix"]);
var REDIRECT_PRIVATE_FIELDS = [
  "hits",
  "hitCount",
  "note",
  "legacySource",
  "isDeleted",
  "deletedAt"
];
var ContentRedirectDocSchema = _chunkZMR2NFNXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkZMR2NFNXcjs.PersistedObjectIdSchema.optional(),
  fromPath: _zod.z.string().trim().default(""),
  toPath: _zod.z.string().trim().default(""),
  from: _zod.z.string().trim().optional(),
  to: _zod.z.string().trim().optional(),
  statusCode: RedirectStatusCodeSchema.default(301),
  matchType: RedirectMatchTypeSchema.default("exact"),
  active: _zod.z.boolean().default(true),
  hits: _zod.z.number().nonnegative().default(0),
  note: _zod.z.string().default(""),
  createdAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkZMR2NFNXcjs.PersistedTimestampSchema.optional()
});
















exports.PostFormatSchema = PostFormatSchema; exports.PostStatusSchema = PostStatusSchema; exports.PostMediaItemDocSchema = PostMediaItemDocSchema; exports.PostQuoteDocSchema = PostQuoteDocSchema; exports.POST_PRIVATE_FIELDS = POST_PRIVATE_FIELDS; exports.PostDocSchema = PostDocSchema; exports.StaticPageTemplateSchema = StaticPageTemplateSchema; exports.StaticPageStatusSchema = StaticPageStatusSchema; exports.STATIC_PAGE_PRIVATE_FIELDS = STATIC_PAGE_PRIVATE_FIELDS; exports.StaticPageDocSchema = StaticPageDocSchema; exports.RedirectStatusCodeSchema = RedirectStatusCodeSchema; exports.RedirectMatchTypeSchema = RedirectMatchTypeSchema; exports.REDIRECT_PRIVATE_FIELDS = REDIRECT_PRIVATE_FIELDS; exports.ContentRedirectDocSchema = ContentRedirectDocSchema;
//# sourceMappingURL=chunk-XGLV3TI6.cjs.map