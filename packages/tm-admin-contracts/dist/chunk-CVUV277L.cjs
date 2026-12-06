"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }





var _chunkFMQUNIXVcjs = require('./chunk-FMQUNIXV.cjs');

// src/public/v1/bootstrap.ts
var _zod = require('zod');
var PublicBootstrapQuerySchema = _zod.z.object({
  locale: _chunkFMQUNIXVcjs.LocaleCodeSchema.optional()
});
var PublicLanguageSchema = _zod.z.object({
  code: _chunkFMQUNIXVcjs.LocaleCodeSchema,
  name: _zod.z.string(),
  nativeName: _zod.z.string(),
  isDefault: _zod.z.boolean()
});
var PublicCompanyInfoSchema = _zod.z.object({
  companyName: _zod.z.string(),
  brandName: _zod.z.string(),
  email: _zod.z.string(),
  phone: _zod.z.string(),
  address: _zod.z.string(),
  about: _zod.z.string(),
  website: _zod.z.string().optional(),
  hotline: _zod.z.string().optional(),
  logo: _zod.z.string().optional()
});
var PublicSeoConfigSchema = _zod.z.object({
  titleTemplate: _zod.z.string(),
  siteShortName: _zod.z.string()
});
var PublicUrlStrategySchema = _zod.z.enum([
  "prefix_except_default",
  "prefix_all",
  "query"
]);
var PublicMeasurementUnitSchema = _zod.z.enum(["metric", "imperial"]);
var PublicLocalizationConfigSchema = _zod.z.object({
  fallbackLocale: _zod.z.string(),
  autoDetectLocale: _zod.z.boolean(),
  urlStrategy: PublicUrlStrategySchema,
  country: _zod.z.string(),
  measurementUnit: PublicMeasurementUnitSchema
});
var PublicDateFormatSchema = _zod.z.enum([
  "DD/MM/YYYY",
  "YYYY-MM-DD",
  "MM/DD/YYYY",
  "DD MMM YYYY"
]);
var PublicTimeFormatSchema = _zod.z.enum(["24h", "12h"]);
var PublicFirstDayOfWeekSchema = _zod.z.enum(["monday", "sunday"]);
var PublicNumberFormatSchema = _zod.z.enum(["vi-VN", "en-US", "de-DE", "ja-JP"]);
var PublicDateTimeConfigSchema = _zod.z.object({
  timezone: _zod.z.string(),
  dateFormat: PublicDateFormatSchema,
  timeFormat: PublicTimeFormatSchema,
  firstDayOfWeek: PublicFirstDayOfWeekSchema,
  numberFormat: PublicNumberFormatSchema
});
var PublicCurrencyRateSchema = _zod.z.object({
  code: _zod.z.string(),
  name: _zod.z.string(),
  symbol: _zod.z.string(),
  exchangeRate: _zod.z.number(),
  decimalPlaces: _zod.z.union([_zod.z.literal(0), _zod.z.literal(2)])
});
var PublicCurrencyConfigSchema = _zod.z.object({
  baseCurrency: _zod.z.string(),
  currencyPosition: _zod.z.enum(["suffix", "prefix"]),
  currencySpace: _zod.z.boolean(),
  decimalPlaces: _zod.z.union([_zod.z.literal(0), _zod.z.literal(2)]),
  taxEnabled: _zod.z.boolean(),
  taxRate: _zod.z.number(),
  taxInclusive: _zod.z.boolean(),
  currencies: _zod.z.array(PublicCurrencyRateSchema)
});
var PublicMenuLocationSchema = _zod.z.enum(["header", "footer", "quick"]);
var PublicMenuLinkTypeSchema = _zod.z.enum(["internal", "category", "external"]);
var PublicMenuItemSchema = _zod.z.object({
  id: _zod.z.string(),
  menuId: _zod.z.string().nullable(),
  location: PublicMenuLocationSchema,
  label: _zod.z.string(),
  href: _zod.z.string(),
  linkType: PublicMenuLinkTypeSchema,
  parentId: _zod.z.string().nullable(),
  openInNewTab: _zod.z.boolean(),
  sortOrder: _zod.z.number()
});
var PublicMenusByLocationSchema = _zod.z.object({
  header: _zod.z.array(PublicMenuItemSchema),
  footer: _zod.z.array(PublicMenuItemSchema),
  quick: _zod.z.array(PublicMenuItemSchema)
});
var PublicCategorySchema = _zod.z.object({
  id: _zod.z.string(),
  type: _zod.z.enum(["product", "post"]),
  parentId: _zod.z.string().nullable(),
  name: _zod.z.string(),
  slug: _zod.z.string()
});
var PublicBootstrapResponseSchema = _zod.z.object({
  locale: _zod.z.string(),
  defaultLocale: _zod.z.string(),
  languages: _zod.z.array(PublicLanguageSchema),
  company: PublicCompanyInfoSchema.nullable(),
  seo: PublicSeoConfigSchema,
  localization: PublicLocalizationConfigSchema,
  dateTime: PublicDateTimeConfigSchema,
  currency: PublicCurrencyConfigSchema,
  menus: PublicMenusByLocationSchema,
  categories: _zod.z.array(PublicCategorySchema)
});

// src/public/v1/branding.ts

var TenantBrandMetaSchema = _zod.z.object({
  name: _zod.z.string(),
  shortName: _zod.z.string(),
  tagline: _zod.z.string(),
  description: _zod.z.string(),
  primaryColor: _zod.z.string(),
  accentColor: _zod.z.string(),
  backgroundColor: _zod.z.string(),
  themeColor: _zod.z.string(),
  gradientFrom: _zod.z.string(),
  gradientTo: _zod.z.string(),
  monogram: _zod.z.string()
});
var TenantBrandAssetsSchema = _zod.z.object({
  logo: _zod.z.string(),
  appleTouchIcon: _zod.z.string(),
  pwa192: _zod.z.string(),
  pwa384: _zod.z.string(),
  pwa512: _zod.z.string(),
  pwaMaskable192: _zod.z.string(),
  pwaMaskable512: _zod.z.string()
});
var PublicBrandingResponseSchema = _zod.z.object({
  version: _zod.z.literal("v1"),
  tenantCode: _zod.z.string().min(1),
  brand: TenantBrandMetaSchema,
  assets: TenantBrandAssetsSchema
});

// src/public/v1/pushConfig.ts

var PublicPushConfigResponseSchema = _zod.z.object({
  enabled: _zod.z.boolean(),
  vapidPublicKey: _zod.z.string(),
  requestId: _zod.z.string()
});

// src/public/v1/products.ts

var PublicProductsQuerySchema = _chunkFMQUNIXVcjs.PublicPaginationQuerySchema.extend({
  locale: _chunkFMQUNIXVcjs.LocaleCodeSchema.optional(),
  categoryId: _zod.z.string().trim().max(64).optional()
});
var PublicProductAttributeSchema = _zod.z.object({
  k: _zod.z.string(),
  v: _zod.z.string(),
  g: _zod.z.string().optional()
});
var PublicProductVariantAttributeSchema = _zod.z.object({
  k: _zod.z.string(),
  v: _zod.z.string()
});
var PublicProductOptionSchema = _zod.z.object({
  title: _zod.z.string(),
  code: _zod.z.string(),
  values: _zod.z.array(_zod.z.string())
});
var PublicProductVariantSchema = _zod.z.object({
  sku: _zod.z.string(),
  barcode: _zod.z.string(),
  label: _zod.z.string(),
  attributes: _zod.z.array(PublicProductVariantAttributeSchema),
  price: _zod.z.number().nonnegative(),
  compareAtPrice: _zod.z.number().nonnegative(),
  inStock: _zod.z.boolean(),
  stock: _zod.z.number().nonnegative(),
  thumbnail: _zod.z.string()
});
var PublicProductSeoSchema = _zod.z.object({
  metaTitle: _zod.z.string(),
  metaDescription: _zod.z.string(),
  keywords: _zod.z.array(_zod.z.string())
});
var PublicProductStatusSchema = _zod.z.enum(["active", "out_of_stock"]);
var PublicProductSchema = _zod.z.object({
  id: _zod.z.string(),
  sku: _zod.z.string(),
  barcode: _zod.z.string(),
  uom: _zod.z.string(),
  productType: _zod.z.enum(["simple", "variable"]),
  name: _zod.z.string(),
  slug: _zod.z.string(),
  description: _zod.z.string(),
  categoryId: _zod.z.string(),
  categoryName: _zod.z.string(),
  price: _zod.z.number().nonnegative(),
  compareAtPrice: _zod.z.number().nonnegative(),
  inStock: _zod.z.boolean(),
  stock: _zod.z.number().nonnegative(),
  status: PublicProductStatusSchema,
  thumbnail: _zod.z.string(),
  gallery: _zod.z.array(_zod.z.string()),
  tags: _zod.z.array(_zod.z.string()),
  attributes: _zod.z.array(PublicProductAttributeSchema),
  options: _zod.z.array(PublicProductOptionSchema),
  variants: _zod.z.array(PublicProductVariantSchema),
  seo: PublicProductSeoSchema
});
var PublicProductsResponseSchema = _zod.z.object({
  locale: _zod.z.string(),
  page: _zod.z.number().int().min(1),
  limit: _zod.z.number().int().min(1).max(50),
  total: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(PublicProductSchema)
});

// src/public/v1/pages.ts

var PublicPagesQuerySchema = _zod.z.object({
  locale: _chunkFMQUNIXVcjs.LocaleCodeSchema.optional(),
  slug: _zod.z.string().trim().max(200).optional()
});
var PublicPageTemplateSchema = _zod.z.enum([
  "standard",
  "landing",
  "policy",
  "contact"
]);
var PublicPageSeoSchema = _zod.z.object({
  title: _zod.z.string(),
  description: _zod.z.string()
});
var PublicStaticPageSchema = _zod.z.object({
  id: _zod.z.string(),
  title: _zod.z.string(),
  slug: _zod.z.string(),
  body: _zod.z.string(),
  template: PublicPageTemplateSchema,
  showInSitemap: _zod.z.boolean(),
  seo: PublicPageSeoSchema,
  updatedAt: _chunkFMQUNIXVcjs.PublicTimestampSchema
});
var PublicPagesResponseSchema = _zod.z.object({
  locale: _zod.z.string(),
  total: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(PublicStaticPageSchema)
});

// src/public/v1/posts.ts

var PublicPostsQuerySchema = _chunkFMQUNIXVcjs.PublicPaginationQuerySchema.extend({
  locale: _chunkFMQUNIXVcjs.LocaleCodeSchema.optional(),
  slug: _zod.z.string().trim().max(200).optional()
});
var PublicPostFormatSchema = _zod.z.enum([
  "standard",
  "gallery",
  "video",
  "audio",
  "quote",
  "link",
  "dynamic"
]);
var PublicPostSchema = _zod.z.object({
  id: _zod.z.string(),
  title: _zod.z.string(),
  slug: _zod.z.string(),
  excerpt: _zod.z.string(),
  body: _zod.z.string(),
  thumbnail: _zod.z.string(),
  gallery: _zod.z.array(_zod.z.string()),
  format: PublicPostFormatSchema,
  tags: _zod.z.array(_zod.z.string()),
  category: _zod.z.string(),
  author: _zod.z.string(),
  updatedAt: _chunkFMQUNIXVcjs.PublicTimestampSchema
});
var PublicPostsResponseSchema = _zod.z.object({
  locale: _zod.z.string(),
  page: _zod.z.number().int().min(1),
  limit: _zod.z.number().int().min(1).max(50),
  total: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(PublicPostSchema)
});

// src/public/v1/redirects.ts

var PublicRedirectsQuerySchema = _zod.z.object({
  path: _zod.z.string().max(512).optional()
});
var RedirectStatusCodeSchema = _zod.z.union([
  _zod.z.literal(301),
  _zod.z.literal(302),
  _zod.z.literal(307),
  _zod.z.literal(308)
]);
var RedirectMatchTypeSchema = _zod.z.enum(["exact", "prefix"]);
var PublicRedirectRuleSchema = _zod.z.object({
  fromPath: _zod.z.string().min(1),
  toPath: _zod.z.string().min(1),
  statusCode: RedirectStatusCodeSchema,
  matchType: RedirectMatchTypeSchema
});
var PublicRedirectLookupResponseSchema = _zod.z.object({
  matched: _zod.z.boolean(),
  path: _zod.z.string(),
  redirect: PublicRedirectRuleSchema.nullable()
});
var PublicRedirectListResponseSchema = _zod.z.object({
  total: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(PublicRedirectRuleSchema)
});

// src/public/v1/inquiries.ts

var PublicInquiryTypeSchema = _zod.z.enum([
  "contact",
  "wholesale",
  "warranty",
  "support"
]);
var PublicCreateInquiryRequestSchema = _zod.z.object({
  type: PublicInquiryTypeSchema.optional().default("contact"),
  customerName: _zod.z.string().trim().min(1).max(160),
  phone: _zod.z.string().trim().max(40).optional().default(""),
  email: _zod.z.string().trim().max(180).optional().default(""),
  company: _zod.z.string().trim().max(180).optional().default(""),
  subject: _zod.z.string().trim().min(1).max(200),
  message: _zod.z.string().trim().min(1).max(2e3)
});
var PublicCreateInquiryResponseSchema = _zod.z.object({
  ok: _zod.z.literal(true),
  ticketCode: _zod.z.string().min(1),
  status: _zod.z.literal("new"),
  createdAt: _chunkFMQUNIXVcjs.PublicTimestampSchema
});

// src/public/v1/client.ts
function buildQuerySuffix(params) {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val === void 0 || val === null || val === "") continue;
    qs.set(key, String(val));
  }
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : "";
}
function parsePublicContract(schema, payload) {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Payload failed TM-Admin v1 contract validation", {
      status: 500,
      code: "invalid_response_contract",
      cause: parsed.error
    });
  }
  return parsed.data;
}
function createPublicAdminClient(config) {
  const cleanBase = config.baseUrl.replace(/\/+$/, "");
  const fetchFn = _nullishCoalesce(config.fetch, () => ( globalThis.fetch));
  if (typeof fetchFn !== "function") {
    throw new TypeError("globalThis.fetch is unavailable; provide a `fetch` implementation");
  }
  async function request(path, schema, init) {
    const headers = {
      Accept: "application/json",
      ...config.headers,
      ...init.headers
    };
    const fetchInit = {
      method: init.method,
      headers,
      signal: init.signal
    };
    if (init.body !== void 0) {
      headers["Content-Type"] = _nullishCoalesce(headers["Content-Type"], () => ( "application/json"));
      fetchInit.body = JSON.stringify(init.body);
    }
    const res = await fetchFn(`${cleanBase}${path}`, fetchInit);
    let json;
    try {
      json = await res.json();
    } catch (err) {
      throw new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)(
        `TM-Admin public API returned invalid JSON (HTTP ${res.status})`,
        { status: res.status, code: "invalid_json", cause: err }
      );
    }
    if (!res.ok) {
      const parsedErr = _chunkFMQUNIXVcjs.PublicApiErrorSchema.safeParse(json);
      throw new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)(
        parsedErr.success ? parsedErr.data.error : `TM-Admin public API failed with HTTP ${res.status}`,
        {
          status: res.status,
          code: "http_error",
          details: parsedErr.success ? parsedErr.data.details : void 0
        }
      );
    }
    return parsePublicContract(schema, json);
  }
  const applyLocale = (locale) => _nullishCoalesce(locale, () => ( config.defaultLocale));
  return {
    getBootstrap(query = {}, options) {
      const parsedQuery = PublicBootstrapQuerySchema.safeParse({
        locale: applyLocale(query.locale)
      });
      if (!parsedQuery.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid bootstrap query parameters", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/public/bootstrap${qs}`, PublicBootstrapResponseSchema, {
        method: "GET",
        ...options
      });
    },
    getBranding(options) {
      return request("/api/v1/public/branding", PublicBrandingResponseSchema, {
        method: "GET",
        ...options
      });
    },
    getPushConfig(options) {
      return request("/api/v1/public/push-config", PublicPushConfigResponseSchema, {
        method: "GET",
        ...options
      });
    },
    getProducts(query = {}, options) {
      const parsedQuery = PublicProductsQuerySchema.safeParse({
        ...query,
        locale: applyLocale(query.locale)
      });
      if (!parsedQuery.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid products query parameters", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/public/products${qs}`, PublicProductsResponseSchema, {
        method: "GET",
        ...options
      });
    },
    getPages(query = {}, options) {
      const parsedQuery = PublicPagesQuerySchema.safeParse({
        ...query,
        locale: applyLocale(query.locale)
      });
      if (!parsedQuery.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid pages query parameters", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/public/pages${qs}`, PublicPagesResponseSchema, {
        method: "GET",
        ...options
      });
    },
    getPosts(query = {}, options) {
      const parsedQuery = PublicPostsQuerySchema.safeParse({
        ...query,
        locale: applyLocale(query.locale)
      });
      if (!parsedQuery.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid posts query parameters", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/public/posts${qs}`, PublicPostsResponseSchema, {
        method: "GET",
        ...options
      });
    },
    lookupRedirect(path, options) {
      const trimmed = path.trim();
      if (!trimmed) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Redirect path must not be empty", {
            status: 400,
            code: "invalid_request_input"
          })
        );
      }
      const parsedQuery = PublicRedirectsQuerySchema.safeParse({ path: trimmed });
      if (!parsedQuery.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid redirect query path", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/public/redirects${qs}`, PublicRedirectLookupResponseSchema, {
        method: "GET",
        ...options
      });
    },
    listRedirects(options) {
      return request("/api/v1/public/redirects", PublicRedirectListResponseSchema, {
        method: "GET",
        ...options
      });
    },
    submitInquiry(input, options) {
      const parsed = PublicCreateInquiryRequestSchema.safeParse(input);
      if (!parsed.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid inquiry submission payload", {
            status: 400,
            code: "invalid_request_input",
            details: parsed.error.flatten().fieldErrors,
            cause: parsed.error
          })
        );
      }
      return request("/api/v1/public/inquiries", PublicCreateInquiryResponseSchema, {
        method: "POST",
        body: parsed.data,
        ...options
      });
    }
  };
}























































exports.PublicBootstrapQuerySchema = PublicBootstrapQuerySchema; exports.PublicLanguageSchema = PublicLanguageSchema; exports.PublicCompanyInfoSchema = PublicCompanyInfoSchema; exports.PublicSeoConfigSchema = PublicSeoConfigSchema; exports.PublicUrlStrategySchema = PublicUrlStrategySchema; exports.PublicMeasurementUnitSchema = PublicMeasurementUnitSchema; exports.PublicLocalizationConfigSchema = PublicLocalizationConfigSchema; exports.PublicDateFormatSchema = PublicDateFormatSchema; exports.PublicTimeFormatSchema = PublicTimeFormatSchema; exports.PublicFirstDayOfWeekSchema = PublicFirstDayOfWeekSchema; exports.PublicNumberFormatSchema = PublicNumberFormatSchema; exports.PublicDateTimeConfigSchema = PublicDateTimeConfigSchema; exports.PublicCurrencyRateSchema = PublicCurrencyRateSchema; exports.PublicCurrencyConfigSchema = PublicCurrencyConfigSchema; exports.PublicMenuLocationSchema = PublicMenuLocationSchema; exports.PublicMenuLinkTypeSchema = PublicMenuLinkTypeSchema; exports.PublicMenuItemSchema = PublicMenuItemSchema; exports.PublicMenusByLocationSchema = PublicMenusByLocationSchema; exports.PublicCategorySchema = PublicCategorySchema; exports.PublicBootstrapResponseSchema = PublicBootstrapResponseSchema; exports.TenantBrandMetaSchema = TenantBrandMetaSchema; exports.TenantBrandAssetsSchema = TenantBrandAssetsSchema; exports.PublicBrandingResponseSchema = PublicBrandingResponseSchema; exports.PublicPushConfigResponseSchema = PublicPushConfigResponseSchema; exports.PublicProductsQuerySchema = PublicProductsQuerySchema; exports.PublicProductAttributeSchema = PublicProductAttributeSchema; exports.PublicProductVariantAttributeSchema = PublicProductVariantAttributeSchema; exports.PublicProductOptionSchema = PublicProductOptionSchema; exports.PublicProductVariantSchema = PublicProductVariantSchema; exports.PublicProductSeoSchema = PublicProductSeoSchema; exports.PublicProductStatusSchema = PublicProductStatusSchema; exports.PublicProductSchema = PublicProductSchema; exports.PublicProductsResponseSchema = PublicProductsResponseSchema; exports.PublicPagesQuerySchema = PublicPagesQuerySchema; exports.PublicPageTemplateSchema = PublicPageTemplateSchema; exports.PublicPageSeoSchema = PublicPageSeoSchema; exports.PublicStaticPageSchema = PublicStaticPageSchema; exports.PublicPagesResponseSchema = PublicPagesResponseSchema; exports.PublicPostsQuerySchema = PublicPostsQuerySchema; exports.PublicPostFormatSchema = PublicPostFormatSchema; exports.PublicPostSchema = PublicPostSchema; exports.PublicPostsResponseSchema = PublicPostsResponseSchema; exports.PublicRedirectsQuerySchema = PublicRedirectsQuerySchema; exports.RedirectStatusCodeSchema = RedirectStatusCodeSchema; exports.RedirectMatchTypeSchema = RedirectMatchTypeSchema; exports.PublicRedirectRuleSchema = PublicRedirectRuleSchema; exports.PublicRedirectLookupResponseSchema = PublicRedirectLookupResponseSchema; exports.PublicRedirectListResponseSchema = PublicRedirectListResponseSchema; exports.PublicInquiryTypeSchema = PublicInquiryTypeSchema; exports.PublicCreateInquiryRequestSchema = PublicCreateInquiryRequestSchema; exports.PublicCreateInquiryResponseSchema = PublicCreateInquiryResponseSchema; exports.parsePublicContract = parsePublicContract; exports.createPublicAdminClient = createPublicAdminClient;
//# sourceMappingURL=chunk-CVUV277L.cjs.map