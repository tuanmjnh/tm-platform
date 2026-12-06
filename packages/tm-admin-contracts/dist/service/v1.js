import {
  parsePublicContract
} from "../chunk-WWCM4U6P.js";
import {
  FORBIDDEN_PUBLIC_FIELDS,
  LocaleCodeSchema,
  LocalizedTextSchema,
  PUBLIC_API_CONTRACT_VERSION,
  PublicAdminClientError,
  PublicApiErrorSchema,
  PublicPaginationQuerySchema,
  PublicTimestampSchema,
  assertNoPrivatePublicFields,
  findForbiddenPublicFields
} from "../chunk-WXWM4WEV.js";

// src/service/v1/catalog.ts
import { z } from "zod";
var ServiceCatalogStatusSchema = z.enum(["active", "draft", "out_of_stock"]);
var ServiceCatalogSortSchema = z.enum([
  "updated_desc",
  "price_asc",
  "price_desc",
  "stock_asc",
  "sku_asc"
]);
var ServiceCatalogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: ServiceCatalogStatusSchema.optional(),
  sort: ServiceCatalogSortSchema.optional()
});
var ServiceCatalogItemSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: LocalizedTextSchema,
  slug: LocalizedTextSchema,
  description: LocalizedTextSchema,
  categoryId: z.string(),
  categoryName: z.string(),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative(),
  stock: z.number().nonnegative(),
  lowStockThreshold: z.number().nonnegative(),
  status: ServiceCatalogStatusSchema,
  updatedAt: z.string().nullable()
});
var ServiceCatalogResponseSchema = z.object({
  version: z.literal("v1"),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  total: z.number().int().nonnegative(),
  items: z.array(ServiceCatalogItemSchema)
});

// src/service/v1/summary.ts
import { z as z2 } from "zod";
var ServiceSummaryResponseSchema = z2.object({
  version: z2.literal("v1"),
  authMode: z2.enum(["service_key", "session"]),
  timestamp: z2.string(),
  company: z2.object({
    brandName: z2.string(),
    taxCode: z2.string(),
    email: z2.string()
  }),
  config: z2.object({
    publishToWebsite: z2.boolean(),
    siteShortName: z2.string(),
    timezone: z2.string(),
    baseCurrency: z2.string(),
    defaultSiteLocale: z2.string()
  }),
  counts: z2.object({
    activeProducts: z2.number().int().nonnegative(),
    totalProducts: z2.number().int().nonnegative(),
    publishedPosts: z2.number().int().nonnegative(),
    publishedPages: z2.number().int().nonnegative(),
    openOrders: z2.number().int().nonnegative(),
    unreadInquiries: z2.number().int().nonnegative(),
    activeWarehouses: z2.number().int().nonnegative()
  })
});

// src/service/v1/orders.ts
import { z as z3 } from "zod";
var ServiceOrderStatusSchema = z3.enum([
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled"
]);
var ServiceOrderChannelSchema = z3.enum(["pos", "website", "wholesale"]);
var ServiceOrderPaymentStatusSchema = z3.enum([
  "unpaid",
  "partial",
  "paid",
  "refunded"
]);
var ServiceOrdersQuerySchema = z3.object({
  page: z3.coerce.number().int().min(1).optional(),
  limit: z3.coerce.number().int().min(1).max(100).optional(),
  status: ServiceOrderStatusSchema.optional(),
  channel: ServiceOrderChannelSchema.optional()
});
var ServiceOrderSummaryItemSchema = z3.object({
  id: z3.string(),
  orderCode: z3.string(),
  customerName: z3.string(),
  channel: ServiceOrderChannelSchema,
  status: ServiceOrderStatusSchema,
  paymentStatus: ServiceOrderPaymentStatusSchema,
  subtotal: z3.number().nonnegative(),
  discount: z3.number().nonnegative(),
  total: z3.number().nonnegative(),
  itemCount: z3.number().int().nonnegative(),
  createdAt: z3.string().nullable()
});
var ServiceOrdersResponseSchema = z3.object({
  version: z3.literal("v1"),
  page: z3.number().int().min(1),
  limit: z3.number().int().min(1).max(100),
  total: z3.number().int().nonnegative(),
  items: z3.array(ServiceOrderSummaryItemSchema)
});

// src/service/v1/client.ts
function buildQuerySuffix(params) {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val === void 0 || val === null || val === "") continue;
    qs.set(key, String(val));
  }
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : "";
}
function createServiceAdminClient(config) {
  if (!config.serviceKey?.trim() && !config.bearerToken?.trim()) {
    throw new PublicAdminClientError(
      "ServiceAdminClient requires either `serviceKey` or `bearerToken`",
      { status: 401, code: "invalid_request_input" }
    );
  }
  const cleanBase = config.baseUrl.replace(/\/+$/, "");
  const fetchFn = config.fetch ?? globalThis.fetch;
  if (typeof fetchFn !== "function") {
    throw new TypeError("globalThis.fetch is unavailable; provide a `fetch` implementation");
  }
  async function request(path, schema, options) {
    const headers = {
      Accept: "application/json",
      ...config.headers,
      ...options?.headers
    };
    if (config.serviceKey?.trim()) {
      headers["X-Service-Key"] = config.serviceKey.trim();
    } else if (config.bearerToken?.trim()) {
      headers.Authorization = `Bearer ${config.bearerToken.trim()}`;
    }
    const res = await fetchFn(`${cleanBase}${path}`, {
      method: "GET",
      headers,
      signal: options?.signal
    });
    let json;
    try {
      json = await res.json();
    } catch (err) {
      throw new PublicAdminClientError(
        `TM-Admin service API returned invalid JSON (HTTP ${res.status})`,
        { status: res.status, code: "invalid_json", cause: err }
      );
    }
    if (!res.ok) {
      const parsedErr = PublicApiErrorSchema.safeParse(json);
      throw new PublicAdminClientError(
        parsedErr.success ? parsedErr.data.error : `TM-Admin service API failed with HTTP ${res.status}`,
        {
          status: res.status,
          code: "http_error",
          details: parsedErr.success ? parsedErr.data.details : void 0
        }
      );
    }
    return parsePublicContract(schema, json);
  }
  return {
    getCatalog(query = {}, options) {
      const parsedQuery = ServiceCatalogQuerySchema.safeParse(query);
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError("Invalid service catalog query parameters", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/service/catalog${qs}`, ServiceCatalogResponseSchema, options);
    },
    getSummary(options) {
      return request("/api/v1/service/summary", ServiceSummaryResponseSchema, options);
    },
    getOrders(query = {}, options) {
      const parsedQuery = ServiceOrdersQuerySchema.safeParse(query);
      if (!parsedQuery.success) {
        return Promise.reject(
          new PublicAdminClientError("Invalid service orders query parameters", {
            status: 400,
            code: "invalid_request_input",
            cause: parsedQuery.error
          })
        );
      }
      const qs = buildQuerySuffix(parsedQuery.data);
      return request(`/api/v1/service/orders${qs}`, ServiceOrdersResponseSchema, options);
    }
  };
}
export {
  FORBIDDEN_PUBLIC_FIELDS,
  LocaleCodeSchema,
  LocalizedTextSchema,
  PUBLIC_API_CONTRACT_VERSION,
  PublicAdminClientError,
  PublicApiErrorSchema,
  PublicPaginationQuerySchema,
  PublicTimestampSchema,
  ServiceCatalogItemSchema,
  ServiceCatalogQuerySchema,
  ServiceCatalogResponseSchema,
  ServiceCatalogSortSchema,
  ServiceCatalogStatusSchema,
  ServiceOrderChannelSchema,
  ServiceOrderPaymentStatusSchema,
  ServiceOrderStatusSchema,
  ServiceOrderSummaryItemSchema,
  ServiceOrdersQuerySchema,
  ServiceOrdersResponseSchema,
  ServiceSummaryResponseSchema,
  assertNoPrivatePublicFields,
  createServiceAdminClient,
  findForbiddenPublicFields
};
//# sourceMappingURL=v1.js.map