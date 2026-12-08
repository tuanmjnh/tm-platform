import { z } from 'zod'
import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedSoftDeleteFieldsSchema,
  PersistedTimestampSchema
} from './common.js'

export const MenuLocationSchema = z.enum(['header', 'footer', 'quick'])
export type MenuLocation = z.infer<typeof MenuLocationSchema>

export const MenuLinkTypeSchema = z.enum(['internal', 'category', 'external'])
export type MenuLinkType = z.infer<typeof MenuLinkTypeSchema>

/**
 * Persisted shape of `menus` collection (menu groups created via `POST /api/menus/groups`).
 * Also tolerates legacy embedded `items` read by `tm-site` Strategy B.
 */
export const MenuGroupDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  title: PersistedLocalizedRecordSchema.default({}),
  slug: PersistedLocalizedRecordSchema.default({}),
  position: z.string().trim().min(1).default('header'),
  location: z.string().optional(),
  handle: z.string().optional(),
  sort: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  items: z.array(z.record(z.string(), z.unknown())).optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type MenuGroupDoc = z.infer<typeof MenuGroupDocSchema>

/**
 * Canonical persisted shape of `menu_items` collection.
 * Source verified in `tm-admin/server/models/MenuItem.ts`.
 */
export const MenuItemDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  menuId: z.string().nullable().default(null),
  menu: z.string().nullable().default(null),
  location: MenuLocationSchema.default('header'),
  label: PersistedLocalizedRecordSchema.default({}),
  href: PersistedLocalizedRecordSchema.default({}),
  linkType: MenuLinkTypeSchema.default('internal'),
  parentId: z.string().nullable().default(null),
  sortOrder: z.number().min(0).default(0),
  openInNewTab: z.boolean().default(false),
  active: z.boolean().default(true),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type MenuItemDoc = z.infer<typeof MenuItemDocSchema>

export interface SiteMenuNodeDoc {
  _id?: string
  id?: string
  label?: Record<string, string> | string
  title?: Record<string, string> | string
  name?: Record<string, string> | string
  link?: Record<string, unknown> | string
  href?: Record<string, string> | string
  url?: Record<string, string> | string
  openInNewTab?: boolean
  target?: string
  sortOrder?: number
  order?: number
  children?: SiteMenuNodeDoc[]
}

export const SiteMenuNodeDocSchema: z.ZodType<SiteMenuNodeDoc> = z.lazy(() =>
  z.object({
    _id: PersistedObjectIdSchema.optional(),
    id: z.string().optional(),
    label: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
    title: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
    name: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
    link: z.union([z.string(), z.record(z.string(), z.unknown())]).optional(),
    href: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
    url: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
    openInNewTab: z.boolean().optional(),
    target: z.string().optional(),
    sortOrder: z.number().optional(),
    order: z.number().optional(),
    children: z.array(SiteMenuNodeDocSchema).optional()
  })
)

/**
 * Storefront `site_menus` document format preferred by `tm-site` Strategy A
 * when seeded/provisioned in shared DB.
 */
export const SiteMenuDocSchema = PersistedSoftDeleteFieldsSchema.extend({
  _id: PersistedObjectIdSchema.optional(),
  key: z.string().optional(),
  slug: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  items: z.array(SiteMenuNodeDocSchema).default([]),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
})
export type SiteMenuDoc = z.infer<typeof SiteMenuDocSchema>
