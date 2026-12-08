export { FORBIDDEN_PUBLIC_FIELDS, ForbiddenPublicField, LocaleCode, LocaleCodeSchema, LocalizedText, LocalizedTextSchema, PUBLIC_API_CONTRACT_VERSION, PublicAdminClientError, PublicAdminErrorCode, PublicApiError, PublicApiErrorSchema, PublicPaginationQuery, PublicPaginationQuerySchema, PublicTimestamp, PublicTimestampSchema, assertNoPrivatePublicFields, findForbiddenPublicFields } from '../common.cjs';
import { h as PublicCategory, I as PublicMenuItem, E as PublicLocalizationConfig } from '../client-0V88EVHb.cjs';
export { P as PublicAdminClient, a as PublicAdminClientOptions, b as PublicBootstrapQuery, c as PublicBootstrapQuerySchema, d as PublicBootstrapResponse, e as PublicBootstrapResponseSchema, f as PublicBrandingResponse, g as PublicBrandingResponseSchema, i as PublicCategorySchema, j as PublicCompanyInfo, k as PublicCompanyInfoSchema, l as PublicCreateInquiryInput, m as PublicCreateInquiryRequest, n as PublicCreateInquiryRequestSchema, o as PublicCreateInquiryResponse, p as PublicCreateInquiryResponseSchema, q as PublicCurrencyConfig, r as PublicCurrencyConfigSchema, s as PublicCurrencyRate, t as PublicCurrencyRateSchema, u as PublicDateFormat, v as PublicDateFormatSchema, w as PublicDateTimeConfig, x as PublicDateTimeConfigSchema, y as PublicFirstDayOfWeek, z as PublicFirstDayOfWeekSchema, A as PublicInquiryType, B as PublicInquiryTypeSchema, C as PublicLanguage, D as PublicLanguageSchema, F as PublicLocalizationConfigSchema, G as PublicMeasurementUnit, H as PublicMeasurementUnitSchema, J as PublicMenuItemSchema, K as PublicMenuLinkType, L as PublicMenuLinkTypeSchema, M as PublicMenuLocation, N as PublicMenuLocationSchema, O as PublicMenusByLocation, Q as PublicMenusByLocationSchema, R as PublicNumberFormat, S as PublicNumberFormatSchema, T as PublicPageSeo, U as PublicPageSeoSchema, V as PublicPageTemplate, W as PublicPageTemplateSchema, X as PublicPagesQuery, Y as PublicPagesQuerySchema, Z as PublicPagesResponse, _ as PublicPagesResponseSchema, $ as PublicPost, a0 as PublicPostFormat, a1 as PublicPostFormatSchema, a2 as PublicPostSchema, a3 as PublicPostsQuery, a4 as PublicPostsQuerySchema, a5 as PublicPostsResponse, a6 as PublicPostsResponseSchema, a7 as PublicProduct, a8 as PublicProductAttribute, a9 as PublicProductAttributeSchema, aa as PublicProductOption, ab as PublicProductOptionSchema, ac as PublicProductSchema, ad as PublicProductSeo, ae as PublicProductSeoSchema, af as PublicProductStatus, ag as PublicProductStatusSchema, ah as PublicProductVariant, ai as PublicProductVariantAttribute, aj as PublicProductVariantAttributeSchema, ak as PublicProductVariantSchema, al as PublicProductsQuery, am as PublicProductsQuerySchema, an as PublicProductsResponse, ao as PublicProductsResponseSchema, ap as PublicPushConfigResponse, aq as PublicPushConfigResponseSchema, ar as PublicRedirectListResponse, as as PublicRedirectListResponseSchema, at as PublicRedirectLookupResponse, au as PublicRedirectLookupResponseSchema, av as PublicRedirectRule, aw as PublicRedirectRuleSchema, ax as PublicRedirectsQuery, ay as PublicRedirectsQuerySchema, az as PublicRequestOptions, aA as PublicSeoConfig, aB as PublicSeoConfigSchema, aC as PublicStaticPage, aD as PublicStaticPageSchema, aE as PublicTimeFormat, aF as PublicTimeFormatSchema, aG as PublicUrlStrategy, aH as PublicUrlStrategySchema, aI as RedirectMatchType, aJ as RedirectMatchTypeSchema, aK as RedirectStatusCode, aL as RedirectStatusCodeSchema, aM as TenantBrandAssets, aN as TenantBrandAssetsSchema, aO as TenantBrandMeta, aP as TenantBrandMetaSchema, aQ as createPublicAdminClient, aR as parsePublicContract } from '../client-0V88EVHb.cjs';
import { z } from 'zod';

interface PublicMenuTreeInput extends PublicMenuItem {
    active?: boolean;
    isVisible?: boolean;
}
interface PublicMenuTreeNode extends PublicMenuItem {
    children: PublicMenuTreeNode[];
}
interface BuildPublicMenuTreeOptions {
    /** Include items marked `active: false` or `isVisible: false`. Defaults to `false`. */
    includeDisabled?: boolean;
}
interface PublicCategoryTreeNode extends PublicCategory {
    children: PublicCategoryTreeNode[];
}
declare const PublicSitemapEntrySchema: z.ZodObject<{
    url: z.ZodString;
    lastModified: z.ZodOptional<z.ZodString>;
    locale: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicSitemapEntry = z.infer<typeof PublicSitemapEntrySchema>;
/**
 * Converts a flat list of `PublicMenuItem` rows from `/api/v1/public/bootstrap`
 * into a sorted, cycle-free hierarchy using `parentId` and `sortOrder`.
 * - Filters out disabled items (`active === false` / `isVisible === false`) and their subtrees by default.
 * - Promotes orphan nodes (unknown `parentId`) safely to root.
 * - Sanitizes `href` values against `javascript:`, `data:`, `vbscript:`, and `//`.
 */
declare function buildPublicMenuTree(items: readonly PublicMenuTreeInput[], options?: BuildPublicMenuTreeOptions): PublicMenuTreeNode[];
/**
 * Converts flat `bootstrap.categories` into a parent/child cycle-free tree, optionally filtered
 * by `'product' | 'post'`. Orphan nodes are safely promoted to root.
 */
declare function buildPublicCategoryTree(categories: readonly PublicCategory[], type?: 'product' | 'post'): PublicCategoryTreeNode[];
/**
 * Builds a canonical storefront path respecting TM-Admin's configured `urlStrategy`
 * (`prefix_except_default`, `prefix_all`, or `query`).
 */
declare function buildLocalizedPath(slugOrPath: string, locale: string, defaultLocale: string, urlStrategy?: PublicLocalizationConfig['urlStrategy']): string;

export { type BuildPublicMenuTreeOptions, PublicCategory, type PublicCategoryTreeNode, PublicLocalizationConfig, PublicMenuItem, type PublicMenuTreeInput, type PublicMenuTreeNode, type PublicSitemapEntry, PublicSitemapEntrySchema, buildLocalizedPath, buildPublicCategoryTree, buildPublicMenuTree };
