import { z } from 'zod';

declare const MenuLocationSchema: z.ZodEnum<{
    header: "header";
    footer: "footer";
    quick: "quick";
}>;
type MenuLocation = z.infer<typeof MenuLocationSchema>;
declare const MenuLinkTypeSchema: z.ZodEnum<{
    category: "category";
    external: "external";
    internal: "internal";
}>;
type MenuLinkType = z.infer<typeof MenuLinkTypeSchema>;
/**
 * Persisted shape of `menus` collection (menu groups created via `POST /api/menus/groups`).
 * Also tolerates legacy embedded `items` read by `tm-site` Strategy B.
 */
declare const MenuGroupDocSchema: z.ZodObject<{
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
    position: z.ZodDefault<z.ZodString>;
    location: z.ZodOptional<z.ZodString>;
    handle: z.ZodOptional<z.ZodString>;
    sort: z.ZodDefault<z.ZodNumber>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    items: z.ZodOptional<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type MenuGroupDoc = z.infer<typeof MenuGroupDocSchema>;
/**
 * Canonical persisted shape of `menu_items` collection.
 * Source verified in `tm-admin/server/models/MenuItem.ts`.
 */
declare const MenuItemDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    menuId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    menu: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    location: z.ZodDefault<z.ZodEnum<{
        header: "header";
        footer: "footer";
        quick: "quick";
    }>>;
    label: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    href: z.ZodDefault<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    linkType: z.ZodDefault<z.ZodEnum<{
        category: "category";
        external: "external";
        internal: "internal";
    }>>;
    parentId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
    openInNewTab: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type MenuItemDoc = z.infer<typeof MenuItemDocSchema>;
interface SiteMenuNodeDoc {
    _id?: string;
    id?: string;
    label?: Record<string, string> | string;
    title?: Record<string, string> | string;
    name?: Record<string, string> | string;
    link?: Record<string, unknown> | string;
    href?: Record<string, string> | string;
    url?: Record<string, string> | string;
    openInNewTab?: boolean;
    target?: string;
    sortOrder?: number;
    order?: number;
    children?: SiteMenuNodeDoc[];
}
declare const SiteMenuNodeDocSchema: z.ZodType<SiteMenuNodeDoc>;
/**
 * Storefront `site_menus` document format preferred by `tm-site` Strategy A
 * when seeded/provisioned in shared DB.
 */
declare const SiteMenuDocSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    key: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    items: z.ZodDefault<z.ZodArray<z.ZodType<SiteMenuNodeDoc, unknown, z.core.$ZodTypeInternals<SiteMenuNodeDoc, unknown>>>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type SiteMenuDoc = z.infer<typeof SiteMenuDocSchema>;

export { type MenuGroupDoc, MenuGroupDocSchema, type MenuItemDoc, MenuItemDocSchema, type MenuLinkType, MenuLinkTypeSchema, type MenuLocation, MenuLocationSchema, type SiteMenuDoc, SiteMenuDocSchema, type SiteMenuNodeDoc, SiteMenuNodeDocSchema };
