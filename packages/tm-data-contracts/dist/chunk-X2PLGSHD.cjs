"use strict";Object.defineProperty(exports, "__esModule", {value: true});




var _chunkKSIA2WHXcjs = require('./chunk-KSIA2WHX.cjs');

// src/navigation.ts
var _zod = require('zod');
var MenuLocationSchema = _zod.z.enum(["header", "footer", "quick"]);
var MenuLinkTypeSchema = _zod.z.enum(["internal", "category", "external"]);
var MenuGroupDocSchema = _chunkKSIA2WHXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  title: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  slug: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  position: _zod.z.string().trim().min(1).default("header"),
  location: _zod.z.string().optional(),
  handle: _zod.z.string().optional(),
  sort: _zod.z.number().int().min(0).default(0),
  isActive: _zod.z.boolean().default(true),
  items: _zod.z.array(_zod.z.record(_zod.z.string(), _zod.z.unknown())).optional(),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});
var MenuItemDocSchema = _chunkKSIA2WHXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  menuId: _zod.z.string().nullable().default(null),
  menu: _zod.z.string().nullable().default(null),
  location: MenuLocationSchema.default("header"),
  label: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  href: _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema.default({}),
  linkType: MenuLinkTypeSchema.default("internal"),
  parentId: _zod.z.string().nullable().default(null),
  sortOrder: _zod.z.number().min(0).default(0),
  openInNewTab: _zod.z.boolean().default(false),
  active: _zod.z.boolean().default(true),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});
var SiteMenuNodeDocSchema = _zod.z.lazy(
  () => _zod.z.object({
    _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
    id: _zod.z.string().optional(),
    label: _zod.z.union([_zod.z.string(), _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema]).optional(),
    title: _zod.z.union([_zod.z.string(), _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema]).optional(),
    name: _zod.z.union([_zod.z.string(), _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema]).optional(),
    link: _zod.z.union([_zod.z.string(), _zod.z.record(_zod.z.string(), _zod.z.unknown())]).optional(),
    href: _zod.z.union([_zod.z.string(), _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema]).optional(),
    url: _zod.z.union([_zod.z.string(), _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema]).optional(),
    openInNewTab: _zod.z.boolean().optional(),
    target: _zod.z.string().optional(),
    sortOrder: _zod.z.number().optional(),
    order: _zod.z.number().optional(),
    children: _zod.z.array(SiteMenuNodeDocSchema).optional()
  })
);
var SiteMenuDocSchema = _chunkKSIA2WHXcjs.PersistedSoftDeleteFieldsSchema.extend({
  _id: _chunkKSIA2WHXcjs.PersistedObjectIdSchema.optional(),
  key: _zod.z.string().optional(),
  slug: _zod.z.union([_zod.z.string(), _chunkKSIA2WHXcjs.PersistedLocalizedRecordSchema]).optional(),
  items: _zod.z.array(SiteMenuNodeDocSchema).default([]),
  createdAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunkKSIA2WHXcjs.PersistedTimestampSchema.optional()
});








exports.MenuLocationSchema = MenuLocationSchema; exports.MenuLinkTypeSchema = MenuLinkTypeSchema; exports.MenuGroupDocSchema = MenuGroupDocSchema; exports.MenuItemDocSchema = MenuItemDocSchema; exports.SiteMenuNodeDocSchema = SiteMenuNodeDocSchema; exports.SiteMenuDocSchema = SiteMenuDocSchema;
//# sourceMappingURL=chunk-X2PLGSHD.cjs.map