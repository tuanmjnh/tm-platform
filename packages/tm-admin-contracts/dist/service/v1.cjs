"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkCVUV277Lcjs = require('../chunk-CVUV277L.cjs');











var _chunkFMQUNIXVcjs = require('../chunk-FMQUNIXV.cjs');

// src/service/v1/catalog.ts
var _zod = require('zod');
var ServiceCatalogStatusSchema = _zod.z.enum(["active", "draft", "out_of_stock"]);
var ServiceCatalogSortSchema = _zod.z.enum([
  "updated_desc",
  "price_asc",
  "price_desc",
  "stock_asc",
  "sku_asc"
]);
var ServiceCatalogQuerySchema = _zod.z.object({
  page: _zod.z.coerce.number().int().min(1).optional(),
  limit: _zod.z.coerce.number().int().min(1).max(100).optional(),
  status: ServiceCatalogStatusSchema.optional(),
  sort: ServiceCatalogSortSchema.optional()
});
var ServiceCatalogItemSchema = _zod.z.object({
  id: _zod.z.string(),
  sku: _zod.z.string(),
  name: _chunkFMQUNIXVcjs.LocalizedTextSchema,
  slug: _chunkFMQUNIXVcjs.LocalizedTextSchema,
  description: _chunkFMQUNIXVcjs.LocalizedTextSchema,
  categoryId: _zod.z.string(),
  categoryName: _zod.z.string(),
  price: _zod.z.number().nonnegative(),
  compareAtPrice: _zod.z.number().nonnegative(),
  stock: _zod.z.number().nonnegative(),
  lowStockThreshold: _zod.z.number().nonnegative(),
  status: ServiceCatalogStatusSchema,
  updatedAt: _zod.z.string().nullable()
});
var ServiceCatalogResponseSchema = _zod.z.object({
  version: _zod.z.literal("v1"),
  page: _zod.z.number().int().min(1),
  limit: _zod.z.number().int().min(1).max(100),
  total: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(ServiceCatalogItemSchema)
});

// src/service/v1/summary.ts

var ServiceSummaryResponseSchema = _zod.z.object({
  version: _zod.z.literal("v1"),
  authMode: _zod.z.enum(["service_key", "session"]),
  timestamp: _zod.z.string(),
  company: _zod.z.object({
    brandName: _zod.z.string(),
    taxCode: _zod.z.string(),
    email: _zod.z.string()
  }),
  config: _zod.z.object({
    publishToWebsite: _zod.z.boolean(),
    siteShortName: _zod.z.string(),
    timezone: _zod.z.string(),
    baseCurrency: _zod.z.string(),
    defaultSiteLocale: _zod.z.string()
  }),
  counts: _zod.z.object({
    activeProducts: _zod.z.number().int().nonnegative(),
    totalProducts: _zod.z.number().int().nonnegative(),
    publishedPosts: _zod.z.number().int().nonnegative(),
    publishedPages: _zod.z.number().int().nonnegative(),
    openOrders: _zod.z.number().int().nonnegative(),
    unreadInquiries: _zod.z.number().int().nonnegative(),
    activeWarehouses: _zod.z.number().int().nonnegative()
  })
});

// src/service/v1/orders.ts

var ServiceOrderStatusSchema = _zod.z.enum([
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled"
]);
var ServiceOrderChannelSchema = _zod.z.enum(["pos", "website", "wholesale"]);
var ServiceOrderPaymentStatusSchema = _zod.z.enum([
  "unpaid",
  "partial",
  "paid",
  "refunded"
]);
var ServiceOrdersQuerySchema = _zod.z.object({
  page: _zod.z.coerce.number().int().min(1).optional(),
  limit: _zod.z.coerce.number().int().min(1).max(100).optional(),
  status: ServiceOrderStatusSchema.optional(),
  channel: ServiceOrderChannelSchema.optional()
});
var ServiceOrderSummaryItemSchema = _zod.z.object({
  id: _zod.z.string(),
  orderCode: _zod.z.string(),
  customerName: _zod.z.string(),
  channel: ServiceOrderChannelSchema,
  status: ServiceOrderStatusSchema,
  paymentStatus: ServiceOrderPaymentStatusSchema,
  subtotal: _zod.z.number().nonnegative(),
  discount: _zod.z.number().nonnegative(),
  total: _zod.z.number().nonnegative(),
  itemCount: _zod.z.number().int().nonnegative(),
  createdAt: _zod.z.string().nullable()
});
var ServiceOrdersResponseSchema = _zod.z.object({
  version: _zod.z.literal("v1"),
  page: _zod.z.number().int().min(1),
  limit: _zod.z.number().int().min(1).max(100),
  total: _zod.z.number().int().nonnegative(),
  items: _zod.z.array(ServiceOrderSummaryItemSchema)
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
  if (!_optionalChain([config, 'access', _ => _.serviceKey, 'optionalAccess', _2 => _2.trim, 'call', _3 => _3()]) && !_optionalChain([config, 'access', _4 => _4.bearerToken, 'optionalAccess', _5 => _5.trim, 'call', _6 => _6()])) {
    throw new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)(
      "ServiceAdminClient requires either `serviceKey` or `bearerToken`",
      { status: 401, code: "invalid_request_input" }
    );
  }
  const cleanBase = config.baseUrl.replace(/\/+$/, "");
  const fetchFn = _nullishCoalesce(config.fetch, () => ( globalThis.fetch));
  if (typeof fetchFn !== "function") {
    throw new TypeError("globalThis.fetch is unavailable; provide a `fetch` implementation");
  }
  async function request(path, schema, options) {
    const headers = {
      Accept: "application/json",
      ...config.headers,
      ..._optionalChain([options, 'optionalAccess', _7 => _7.headers])
    };
    if (_optionalChain([config, 'access', _8 => _8.serviceKey, 'optionalAccess', _9 => _9.trim, 'call', _10 => _10()])) {
      headers["X-Service-Key"] = config.serviceKey.trim();
    } else if (_optionalChain([config, 'access', _11 => _11.bearerToken, 'optionalAccess', _12 => _12.trim, 'call', _13 => _13()])) {
      headers.Authorization = `Bearer ${config.bearerToken.trim()}`;
    }
    const res = await fetchFn(`${cleanBase}${path}`, {
      method: "GET",
      headers,
      signal: _optionalChain([options, 'optionalAccess', _14 => _14.signal])
    });
    let json;
    try {
      json = await res.json();
    } catch (err) {
      throw new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)(
        `TM-Admin service API returned invalid JSON (HTTP ${res.status})`,
        { status: res.status, code: "invalid_json", cause: err }
      );
    }
    if (!res.ok) {
      const parsedErr = _chunkFMQUNIXVcjs.PublicApiErrorSchema.safeParse(json);
      throw new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)(
        parsedErr.success ? parsedErr.data.error : `TM-Admin service API failed with HTTP ${res.status}`,
        {
          status: res.status,
          code: "http_error",
          details: parsedErr.success ? parsedErr.data.details : void 0
        }
      );
    }
    return _chunkCVUV277Lcjs.parsePublicContract.call(void 0, schema, json);
  }
  return {
    getCatalog(query = {}, options) {
      const parsedQuery = ServiceCatalogQuerySchema.safeParse(query);
      if (!parsedQuery.success) {
        return Promise.reject(
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid service catalog query parameters", {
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
          new (0, _chunkFMQUNIXVcjs.PublicAdminClientError)("Invalid service orders query parameters", {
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
























exports.FORBIDDEN_PUBLIC_FIELDS = _chunkFMQUNIXVcjs.FORBIDDEN_PUBLIC_FIELDS; exports.LocaleCodeSchema = _chunkFMQUNIXVcjs.LocaleCodeSchema; exports.LocalizedTextSchema = _chunkFMQUNIXVcjs.LocalizedTextSchema; exports.PUBLIC_API_CONTRACT_VERSION = _chunkFMQUNIXVcjs.PUBLIC_API_CONTRACT_VERSION; exports.PublicAdminClientError = _chunkFMQUNIXVcjs.PublicAdminClientError; exports.PublicApiErrorSchema = _chunkFMQUNIXVcjs.PublicApiErrorSchema; exports.PublicPaginationQuerySchema = _chunkFMQUNIXVcjs.PublicPaginationQuerySchema; exports.PublicTimestampSchema = _chunkFMQUNIXVcjs.PublicTimestampSchema; exports.ServiceCatalogItemSchema = ServiceCatalogItemSchema; exports.ServiceCatalogQuerySchema = ServiceCatalogQuerySchema; exports.ServiceCatalogResponseSchema = ServiceCatalogResponseSchema; exports.ServiceCatalogSortSchema = ServiceCatalogSortSchema; exports.ServiceCatalogStatusSchema = ServiceCatalogStatusSchema; exports.ServiceOrderChannelSchema = ServiceOrderChannelSchema; exports.ServiceOrderPaymentStatusSchema = ServiceOrderPaymentStatusSchema; exports.ServiceOrderStatusSchema = ServiceOrderStatusSchema; exports.ServiceOrderSummaryItemSchema = ServiceOrderSummaryItemSchema; exports.ServiceOrdersQuerySchema = ServiceOrdersQuerySchema; exports.ServiceOrdersResponseSchema = ServiceOrdersResponseSchema; exports.ServiceSummaryResponseSchema = ServiceSummaryResponseSchema; exports.assertNoPrivatePublicFields = _chunkFMQUNIXVcjs.assertNoPrivatePublicFields; exports.createServiceAdminClient = createServiceAdminClient; exports.findForbiddenPublicFields = _chunkFMQUNIXVcjs.findForbiddenPublicFields;
//# sourceMappingURL=v1.cjs.map