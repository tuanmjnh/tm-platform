import {
  LocaleCodeSchema,
  PublicAdminClientError,
  PublicApiErrorSchema,
  PublicPaginationQuerySchema,
  PublicTimestampSchema
} from "./chunk-WXWM4WEV.js";

// src/public/v1/bootstrap.ts
import { z } from "zod";
var PublicBootstrapQuerySchema = z.object({
  locale: LocaleCodeSchema.optional()
});
var PublicLanguageSchema = z.object({
  code: LocaleCodeSchema,
  name: z.string(),
  nativeName: z.string(),
  isDefault: z.boolean()
});
var PublicCompanyInfoSchema = z.object({
  companyName: z.string(),
  brandName: z.string(),
  email: z.string(),
  phone: z.string(),
  address: z.string(),
  about: z.string(),
  website: z.string().optional(),
  hotline: z.string().optional(),
  logo: z.string().optional()
});
var PublicSeoConfigSchema = z.object({
  titleTemplate: z.string(),
  siteShortName: z.string()
});
var PublicUrlStrategySchema = z.enum([
  "prefix_except_default",
  "prefix_all",
  "query"
]);
var PublicMeasurementUnitSchema = z.enum(["metric", "imperial"]);
var PublicLocalizationConfigSchema = z.object({
  fallbackLocale: z.string(),
  autoDetectLocale: z.boolean(),
  urlStrategy: PublicUrlStrategySchema,
  country: z.string(),
  measurementUnit: PublicMeasurementUnitSchema
});
var PublicDateFormatSchema = z.enum([
  "DD/MM/YYYY",
  "YYYY-MM-DD",
  "MM/DD/YYYY",
  "DD MMM YYYY"
]);
var PublicTimeFormatSchema = z.enum(["24h", "12h"]);
var PublicFirstDayOfWeekSchema = z.enum(["monday", "sunday"]);
var PublicNumberFormatSchema = z.enum(["vi-VN", "en-US", "de-DE", "ja-JP"]);
var PublicDateTimeConfigSchema = z.object({
  timezone: z.string(),
  dateFormat: PublicDateFormatSchema,
  timeFormat: PublicTimeFormatSchema,
  firstDayOfWeek: PublicFirstDayOfWeekSchema,
  numberFormat: PublicNumberFormatSchema
});
var PublicCurrencyRateSchema = z.object({
  code: z.string(),
  name: z.string(),
  symbol: z.string(),
  exchangeRate: z.number(),
  decimalPlaces: z.union([z.literal(0), z.literal(2)])
});
var PublicCurrencyConfigSchema = z.object({
  baseCurrency: z.string(),
  currencyPosition: z.enum(["suffix", "prefix"]),
  currencySpace: z.boolean(),
  decimalPlaces: z.union([z.literal(0), z.literal(2)]),
  taxEnabled: z.boolean(),
  taxRate: z.number(),
  taxInclusive: z.boolean(),
  currencies: z.array(PublicCurrencyRateSchema)
});
var PublicMenuLocationSchema = z.enum(["header", "footer", "quick"]);
var PublicMenuLinkTypeSchema = z.enum(["internal", "category", "external"]);
var PublicMenuItemSchema = z.object({
  id: z.string(),
  menuId: z.string().nullable(),
  location: PublicMenuLocationSchema,
  label: z.string(),
  href: z.string(),
  linkType: PublicMenuLinkTypeSchema,
  parentId: z.string().nullable(),
  openInNewTab: z.boolean(),
  sortOrder: z.number()
});
var PublicMenusByLocationSchema = z.object({
  header: z.array(PublicMenuItemSchema),
  footer: z.array(PublicMenuItemSchema),
  quick: z.array(PublicMenuItemSchema)
});
var PublicCategorySchema = z.object({
  id: z.string(),
  type: z.enum(["product", "post"]),
  parentId: z.string().nullable(),
  name: z.string(),
  slug: z.string()
});
var PublicBootstrapResponseSchema = z.object({
  locale: z.string(),
  defaultLocale: z.string(),
  languages: z.array(PublicLanguageSchema),
  company: PublicCompanyInfoSchema.nullable(),
  seo: PublicSeoConfigSchema,
  localization: PublicLocalizationConfigSchema,
  dateTime: PublicDateTimeConfigSchema,
  currency: PublicCurrencyConfigSchema,
  menus: PublicMenusByLocationSchema,
  categories: z.array(PublicCategorySchema)
});

// src/public/v1/branding.ts
import { z as z2 } from "zod";
var TenantBrandMetaSchema = z2.object({
  name: z2.string(),
  shortName: z2.string(),
  tagline: z2.string(),
  description: z2.string(),
  primaryColor: z2.string(),
  accentColor: z2.string(),
  backgroundColor: z2.string(),
  themeColor: z2.string(),
  gradientFrom: z2.string(),
  gradientTo: z2.string(),
  monogram: z2.string()
});
var TenantBrandAssetsSchema = z2.object({
  logo: z2.string(),
  appleTouchIcon: z2.string(),
  pwa192: z2.string(),
  pwa384: z2.string(),
  pwa512: z2.string(),
  pwaMaskable192: z2.string(),
  pwaMaskable512: z2.string()
});
var PublicBrandingResponseSchema = z2.object({
  version: z2.literal("v1"),
  tenantCode: z2.string().min(1),
  brand: TenantBrandMetaSchema,
  assets: TenantBrandAssetsSchema
});

// src/public/v1/pushConfig.ts
import { z as z3 } from "zod";
var PublicPushConfigResponseSchema = z3.object({
  enabled: z3.boolean(),
  vapidPublicKey: z3.string(),
  requestId: z3.string()
});

// src/public/v1/products.ts
import { z as z4 } from "zod";
var PublicProductsQuerySchema = PublicPaginationQuerySchema.extend({
  locale: LocaleCodeSchema.optional(),
  categoryId: z4.string().trim().max(64).optional()
});
var PublicProductAttributeSchema = z4.object({
  k: z4.string(),
  v: z4.string(),
  g: z4.string().optional()
});
var PublicProductVariantAttributeSchema = z4.object({
  k: z4.string(),
  v: z4.string()
});
var PublicProductOptionSchema = z4.object({
  title: z4.string(),
  code: z4.string(),
  values: z4.array(z4.string())
});
var PublicProductVariantSchema = z4.object({
  sku: z4.string(),
  barcode: z4.string(),
  label: z4.string(),
  attributes: z4.array(PublicProductVariantAttributeSchema),
  price: z4.number().nonnegative(),
  compareAtPrice: z4.number().nonnegative(),
  inStock: z4.boolean(),
  stock: z4.number().nonnegative(),
  thumbnail: z4.string()
});
var PublicProductSeoSchema = z4.object({
  metaTitle: z4.string(),
  metaDescription: z4.string(),
  keywords: z4.array(z4.string())
});
var PublicProductStatusSchema = z4.enum(["active", "out_of_stock"]);
var PublicProductSchema = z4.object({
  id: z4.string(),
  sku: z4.string(),
  barcode: z4.string(),
  uom: z4.string(),
  productType: z4.enum(["simple", "variable"]),
  name: z4.string(),
  slug: z4.string(),
  description: z4.string(),
  categoryId: z4.string(),
  categoryName: z4.string(),
  price: z4.number().nonnegative(),
  compareAtPrice: z4.number().nonnegative(),
  inStock: z4.boolean(),
  stock: z4.number().nonnegative(),
  status: PublicProductStatusSchema,
  thumbnail: z4.string(),
  gallery: z4.array(z4.string()),
  tags: z4.array(z4.string()),
  attributes: z4.array(PublicProductAttributeSchema),
  options: z4.array(PublicProductOptionSchema),
  variants: z4.array(PublicProductVariantSchema),
  seo: PublicProductSeoSchema
});
var PublicProductsResponseSchema = z4.object({
  locale: z4.string(),
  page: z4.number().int().min(1),
  limit: z4.number().int().min(1).max(50),
  total: z4.number().int().nonnegative(),
  items: z4.array(PublicProductSchema)
});

// src/public/v1/pages.ts
import { z as z5 } from "zod";
var PublicPagesQuerySchema = z5.object({
  locale: LocaleCodeSchema.optional(),
  slug: z5.string().trim().max(200).optional()
});
var PublicPageTemplateSchema = z5.enum([
  "standard",
  "landing",
  "policy",
  "contact"
]);
var PublicPageSeoSchema = z5.object({
  title: z5.string(),
  description: z5.string()
});
var PublicStaticPageSchema = z5.object({
  id: z5.string(),
  title: z5.string(),
  slug: z5.string(),
  body: z5.string(),
  template: PublicPageTemplateSchema,
  showInSitemap: z5.boolean(),
  seo: PublicPageSeoSchema,
  updatedAt: PublicTimestampSchema
});
var PublicPagesResponseSchema = z5.object({
  locale: z5.string(),
  total: z5.number().int().nonnegative(),
  items: z5.array(PublicStaticPageSchema)
});

// src/public/v1/posts.ts
import { z as z6 } from "zod";
var PublicPostsQuerySchema = PublicPaginationQuerySchema.extend({
  locale: LocaleCodeSchema.optional(),
  slug: z6.string().trim().max(200).optional()
});
var PublicPostFormatSchema = z6.enum([
  "standard",
  "gallery",
  "video",
  "audio",
  "quote",
  "link",
  "dynamic"
]);
var PublicPostSchema = z6.object({
  id: z6.string(),
  title: z6.string(),
  slug: z6.string(),
  excerpt: z6.string(),
  body: z6.string(),
  thumbnail: z6.string(),
  gallery: z6.array(z6.string()),
  format: PublicPostFormatSchema,
  tags: z6.array(z6.string()),
  category: z6.string(),
  author: z6.string(),
  updatedAt: PublicTimestampSchema
});
var PublicPostsResponseSchema = z6.object({
  locale: z6.string(),
  page: z6.number().int().min(1),
  limit: z6.number().int().min(1).max(50),
  total: z6.number().int().nonnegative(),
  items: z6.array(PublicPostSchema)
});

// src/public/v1/redirects.ts
import { z as z7 } from "zod";
var PublicRedirectsQuerySchema = z7.object({
  path: z7.string().max(512).optional()
});
var RedirectStatusCodeSchema = z7.union([
  z7.literal(301),
  z7.literal(302),
  z7.literal(307),
  z7.literal(308)
]);
var RedirectMatchTypeSchema = z7.enum(["exact", "prefix"]);
var PublicRedirectRuleSchema = z7.object({
  fromPath: z7.string().min(1),
  toPath: z7.string().min(1),
  statusCode: RedirectStatusCodeSchema,
  matchType: RedirectMatchTypeSchema
});
var PublicRedirectLookupResponseSchema = z7.object({
  matched: z7.boolean(),
  path: z7.string(),
  redirect: PublicRedirectRuleSchema.nullable()
});
var PublicRedirectListResponseSchema = z7.object({
  total: z7.number().int().nonnegative(),
  items: z7.array(PublicRedirectRuleSchema)
});

// src/public/v1/inquiries.ts
import { z as z8 } from "zod";
var PublicInquiryTypeSchema = z8.enum([
  "contact",
  "wholesale",
  "warranty",
  "support"
]);
var PublicCreateInquiryRequestSchema = z8.object({
  type: PublicInquiryTypeSchema.optional().default("contact"),
  customerName: z8.string().trim().min(1).max(160),
  phone: z8.string().trim().max(40).optional().default(""),
  email: z8.string().trim().max(180).optional().default(""),
  company: z8.string().trim().max(180).optional().default(""),
  subject: z8.string().trim().min(1).max(200),
  message: z8.string().trim().min(1).max(2e3)
});
var PublicCreateInquiryResponseSchema = z8.object({
  ok: z8.literal(true),
  ticketCode: z8.string().min(1),
  status: z8.literal("new"),
  createdAt: PublicTimestampSchema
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
    throw new PublicAdminClientError("Payload failed TM-Admin v1 contract validation", {
      status: 500,
      code: "invalid_response_contract",
      cause: parsed.error
    });
  }
  return parsed.data;
}
function createPublicAdminClient(config) {
  const cleanBase = config.baseUrl.replace(/\/+$/, "");
  const fetchFn = config.fetch ?? globalThis.fetch;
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
      headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
      fetchInit.body = JSON.stringify(init.body);
    }
    const res = await fetchFn(`${cleanBase}${path}`, fetchInit);
    let json;
    try {
      json = await res.json();
    } catch (err) {
      throw new PublicAdminClientError(
        `TM-Admin public API returned invalid JSON (HTTP ${res.status})`,
        { status: res.status, code: "invalid_json", cause: err }
      );
    }
    if (!res.ok) {
      const parsedErr = PublicApiErrorSchema.safeParse(json);
      throw new PublicAdminClientError(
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
  const applyLocale = (locale) => locale ?? config.defaultLocale;
  return {
    getBootstrap(query = {}, options) {
      const parsedQuery = PublicBootstrapQuerySchema.safeParse({
        locale: applyLocale(query.locale)
      });
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError("Invalid bootstrap query parameters", {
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
          new PublicAdminClientError("Invalid products query parameters", {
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
          new PublicAdminClientError("Invalid pages query parameters", {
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
          new PublicAdminClientError("Invalid posts query parameters", {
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
          new PublicAdminClientError("Redirect path must not be empty", {
            status: 400,
            code: "invalid_request_input"
          })
        );
      }
      const parsedQuery = PublicRedirectsQuerySchema.safeParse({ path: trimmed });
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError("Invalid redirect query path", {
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
          new PublicAdminClientError("Invalid inquiry submission payload", {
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

export {
  PublicBootstrapQuerySchema,
  PublicLanguageSchema,
  PublicCompanyInfoSchema,
  PublicSeoConfigSchema,
  PublicUrlStrategySchema,
  PublicMeasurementUnitSchema,
  PublicLocalizationConfigSchema,
  PublicDateFormatSchema,
  PublicTimeFormatSchema,
  PublicFirstDayOfWeekSchema,
  PublicNumberFormatSchema,
  PublicDateTimeConfigSchema,
  PublicCurrencyRateSchema,
  PublicCurrencyConfigSchema,
  PublicMenuLocationSchema,
  PublicMenuLinkTypeSchema,
  PublicMenuItemSchema,
  PublicMenusByLocationSchema,
  PublicCategorySchema,
  PublicBootstrapResponseSchema,
  TenantBrandMetaSchema,
  TenantBrandAssetsSchema,
  PublicBrandingResponseSchema,
  PublicPushConfigResponseSchema,
  PublicProductsQuerySchema,
  PublicProductAttributeSchema,
  PublicProductVariantAttributeSchema,
  PublicProductOptionSchema,
  PublicProductVariantSchema,
  PublicProductSeoSchema,
  PublicProductStatusSchema,
  PublicProductSchema,
  PublicProductsResponseSchema,
  PublicPagesQuerySchema,
  PublicPageTemplateSchema,
  PublicPageSeoSchema,
  PublicStaticPageSchema,
  PublicPagesResponseSchema,
  PublicPostsQuerySchema,
  PublicPostFormatSchema,
  PublicPostSchema,
  PublicPostsResponseSchema,
  PublicRedirectsQuerySchema,
  RedirectStatusCodeSchema,
  RedirectMatchTypeSchema,
  PublicRedirectRuleSchema,
  PublicRedirectLookupResponseSchema,
  PublicRedirectListResponseSchema,
  PublicInquiryTypeSchema,
  PublicCreateInquiryRequestSchema,
  PublicCreateInquiryResponseSchema,
  parsePublicContract,
  createPublicAdminClient
};
//# sourceMappingURL=chunk-WWCM4U6P.js.map