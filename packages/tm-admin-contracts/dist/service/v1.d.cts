export { FORBIDDEN_PUBLIC_FIELDS, ForbiddenPublicField, LocaleCode, LocaleCodeSchema, LocalizedText, LocalizedTextSchema, PUBLIC_API_CONTRACT_VERSION, PublicAdminClientError, PublicAdminErrorCode, PublicApiError, PublicApiErrorSchema, PublicPaginationQuery, PublicPaginationQuerySchema, PublicTimestamp, PublicTimestampSchema, assertNoPrivatePublicFields, findForbiddenPublicFields } from '../common.cjs';
import { z } from 'zod';
import { az as PublicRequestOptions } from '../client-0V88EVHb.cjs';

declare const ServiceCatalogStatusSchema: z.ZodEnum<{
    active: "active";
    draft: "draft";
    out_of_stock: "out_of_stock";
}>;
type ServiceCatalogStatus = z.infer<typeof ServiceCatalogStatusSchema>;
declare const ServiceCatalogSortSchema: z.ZodEnum<{
    updated_desc: "updated_desc";
    price_asc: "price_asc";
    price_desc: "price_desc";
    stock_asc: "stock_asc";
    sku_asc: "sku_asc";
}>;
type ServiceCatalogSort = z.infer<typeof ServiceCatalogSortSchema>;
declare const ServiceCatalogQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    status: z.ZodOptional<z.ZodEnum<{
        active: "active";
        draft: "draft";
        out_of_stock: "out_of_stock";
    }>>;
    sort: z.ZodOptional<z.ZodEnum<{
        updated_desc: "updated_desc";
        price_asc: "price_asc";
        price_desc: "price_desc";
        stock_asc: "stock_asc";
        sku_asc: "sku_asc";
    }>>;
}, z.core.$strip>;
type ServiceCatalogQuery = z.infer<typeof ServiceCatalogQuerySchema>;
/**
 * Authenticated service catalog feed item (`GET /api/v1/service/catalog`).
 * Mirrors `tm-admin/app/api/v1/service/catalog/route.ts` for TM-Site SSR & ERP sync.
 * Excludes `costPrice`. Note `R-06`: `price`/`compareAtPrice` carry raw TM-Admin numeric values.
 */
declare const ServiceCatalogItemSchema: z.ZodObject<{
    id: z.ZodString;
    sku: z.ZodString;
    name: z.ZodRecord<z.ZodString, z.ZodString>;
    slug: z.ZodRecord<z.ZodString, z.ZodString>;
    description: z.ZodRecord<z.ZodString, z.ZodString>;
    categoryId: z.ZodString;
    categoryName: z.ZodString;
    price: z.ZodNumber;
    compareAtPrice: z.ZodNumber;
    stock: z.ZodNumber;
    lowStockThreshold: z.ZodNumber;
    status: z.ZodEnum<{
        active: "active";
        draft: "draft";
        out_of_stock: "out_of_stock";
    }>;
    updatedAt: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type ServiceCatalogItem = z.infer<typeof ServiceCatalogItemSchema>;
declare const ServiceCatalogResponseSchema: z.ZodObject<{
    version: z.ZodLiteral<"v1">;
    page: z.ZodNumber;
    limit: z.ZodNumber;
    total: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        sku: z.ZodString;
        name: z.ZodRecord<z.ZodString, z.ZodString>;
        slug: z.ZodRecord<z.ZodString, z.ZodString>;
        description: z.ZodRecord<z.ZodString, z.ZodString>;
        categoryId: z.ZodString;
        categoryName: z.ZodString;
        price: z.ZodNumber;
        compareAtPrice: z.ZodNumber;
        stock: z.ZodNumber;
        lowStockThreshold: z.ZodNumber;
        status: z.ZodEnum<{
            active: "active";
            draft: "draft";
            out_of_stock: "out_of_stock";
        }>;
        updatedAt: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type ServiceCatalogResponse = z.infer<typeof ServiceCatalogResponseSchema>;

/**
 * Authenticated operational summary response (`GET /api/v1/service/summary`).
 * Mirrors `tm-admin/app/api/v1/service/summary/route.ts`.
 */
declare const ServiceSummaryResponseSchema: z.ZodObject<{
    version: z.ZodLiteral<"v1">;
    authMode: z.ZodEnum<{
        service_key: "service_key";
        session: "session";
    }>;
    timestamp: z.ZodString;
    company: z.ZodObject<{
        brandName: z.ZodString;
        taxCode: z.ZodString;
        email: z.ZodString;
    }, z.core.$strip>;
    config: z.ZodObject<{
        publishToWebsite: z.ZodBoolean;
        siteShortName: z.ZodString;
        timezone: z.ZodString;
        baseCurrency: z.ZodString;
        defaultSiteLocale: z.ZodString;
    }, z.core.$strip>;
    counts: z.ZodObject<{
        activeProducts: z.ZodNumber;
        totalProducts: z.ZodNumber;
        publishedPosts: z.ZodNumber;
        publishedPages: z.ZodNumber;
        openOrders: z.ZodNumber;
        unreadInquiries: z.ZodNumber;
        activeWarehouses: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strip>;
type ServiceSummaryResponse = z.infer<typeof ServiceSummaryResponseSchema>;

declare const ServiceOrderStatusSchema: z.ZodEnum<{
    pending: "pending";
    confirmed: "confirmed";
    shipping: "shipping";
    completed: "completed";
    cancelled: "cancelled";
}>;
type ServiceOrderStatus = z.infer<typeof ServiceOrderStatusSchema>;
declare const ServiceOrderChannelSchema: z.ZodEnum<{
    pos: "pos";
    website: "website";
    wholesale: "wholesale";
}>;
type ServiceOrderChannel = z.infer<typeof ServiceOrderChannelSchema>;
declare const ServiceOrderPaymentStatusSchema: z.ZodEnum<{
    unpaid: "unpaid";
    partial: "partial";
    paid: "paid";
    refunded: "refunded";
}>;
type ServiceOrderPaymentStatus = z.infer<typeof ServiceOrderPaymentStatusSchema>;
declare const ServiceOrdersQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    status: z.ZodOptional<z.ZodEnum<{
        pending: "pending";
        confirmed: "confirmed";
        shipping: "shipping";
        completed: "completed";
        cancelled: "cancelled";
    }>>;
    channel: z.ZodOptional<z.ZodEnum<{
        pos: "pos";
        website: "website";
        wholesale: "wholesale";
    }>>;
}, z.core.$strip>;
type ServiceOrdersQuery = z.infer<typeof ServiceOrdersQuerySchema>;
/**
 * Authenticated read-only ERP reconciliation item (`GET /api/v1/service/orders`).
 * Mirrors `tm-admin/app/api/v1/service/orders/route.ts`.
 * Checkout/order mutations remain blocked by `D5`; money fields preserve `R-06` raw values.
 */
declare const ServiceOrderSummaryItemSchema: z.ZodObject<{
    id: z.ZodString;
    orderCode: z.ZodString;
    customerName: z.ZodString;
    channel: z.ZodEnum<{
        pos: "pos";
        website: "website";
        wholesale: "wholesale";
    }>;
    status: z.ZodEnum<{
        pending: "pending";
        confirmed: "confirmed";
        shipping: "shipping";
        completed: "completed";
        cancelled: "cancelled";
    }>;
    paymentStatus: z.ZodEnum<{
        unpaid: "unpaid";
        partial: "partial";
        paid: "paid";
        refunded: "refunded";
    }>;
    subtotal: z.ZodNumber;
    discount: z.ZodNumber;
    total: z.ZodNumber;
    itemCount: z.ZodNumber;
    createdAt: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type ServiceOrderSummaryItem = z.infer<typeof ServiceOrderSummaryItemSchema>;
declare const ServiceOrdersResponseSchema: z.ZodObject<{
    version: z.ZodLiteral<"v1">;
    page: z.ZodNumber;
    limit: z.ZodNumber;
    total: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        orderCode: z.ZodString;
        customerName: z.ZodString;
        channel: z.ZodEnum<{
            pos: "pos";
            website: "website";
            wholesale: "wholesale";
        }>;
        status: z.ZodEnum<{
            pending: "pending";
            confirmed: "confirmed";
            shipping: "shipping";
            completed: "completed";
            cancelled: "cancelled";
        }>;
        paymentStatus: z.ZodEnum<{
            unpaid: "unpaid";
            partial: "partial";
            paid: "paid";
            refunded: "refunded";
        }>;
        subtotal: z.ZodNumber;
        discount: z.ZodNumber;
        total: z.ZodNumber;
        itemCount: z.ZodNumber;
        createdAt: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type ServiceOrdersResponse = z.infer<typeof ServiceOrdersResponseSchema>;

interface ServiceAdminClientOptions {
    /** Base origin (e.g. `https://admin.example.com`). */
    baseUrl: string;
    /** Server-only `X-Service-Key` credential passed explicitly by caller (never read from env automatically). */
    serviceKey?: string;
    /** Optional Bearer token fallback for authenticated admin service calls. */
    bearerToken?: string;
    /** Optional custom `fetch` implementation. */
    fetch?: typeof globalThis.fetch;
    /** Extra default headers. */
    headers?: Record<string, string>;
}
interface ServiceAdminClient {
    getCatalog(query?: ServiceCatalogQuery, options?: PublicRequestOptions): Promise<ServiceCatalogResponse>;
    getSummary(options?: PublicRequestOptions): Promise<ServiceSummaryResponse>;
    getOrders(query?: ServiceOrdersQuery, options?: PublicRequestOptions): Promise<ServiceOrdersResponse>;
}
/**
 * Server-to-server authenticated client for TM-Admin `/api/v1/service/*` endpoints.
 * Requires an explicit `serviceKey` or `bearerToken` parameter; never call from browser components.
 */
declare function createServiceAdminClient(config: ServiceAdminClientOptions): ServiceAdminClient;

export { type ServiceAdminClient, type ServiceAdminClientOptions, type ServiceCatalogItem, ServiceCatalogItemSchema, type ServiceCatalogQuery, ServiceCatalogQuerySchema, type ServiceCatalogResponse, ServiceCatalogResponseSchema, type ServiceCatalogSort, ServiceCatalogSortSchema, type ServiceCatalogStatus, ServiceCatalogStatusSchema, type ServiceOrderChannel, ServiceOrderChannelSchema, type ServiceOrderPaymentStatus, ServiceOrderPaymentStatusSchema, type ServiceOrderStatus, ServiceOrderStatusSchema, type ServiceOrderSummaryItem, ServiceOrderSummaryItemSchema, type ServiceOrdersQuery, ServiceOrdersQuerySchema, type ServiceOrdersResponse, ServiceOrdersResponseSchema, type ServiceSummaryResponse, ServiceSummaryResponseSchema, createServiceAdminClient };
