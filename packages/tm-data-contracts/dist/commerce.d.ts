import { z } from 'zod';

declare const InquiryTypeSchema: z.ZodEnum<{
    contact: "contact";
    wholesale: "wholesale";
    warranty: "warranty";
    support: "support";
}>;
type InquiryType = z.infer<typeof InquiryTypeSchema>;
declare const InquiryPrioritySchema: z.ZodEnum<{
    normal: "normal";
    high: "high";
    urgent: "urgent";
}>;
type InquiryPriority = z.infer<typeof InquiryPrioritySchema>;
declare const InquiryStatusSchema: z.ZodEnum<{
    new: "new";
    in_progress: "in_progress";
    resolved: "resolved";
    archived: "archived";
}>;
type InquiryStatus = z.infer<typeof InquiryStatusSchema>;
declare const InquirySourceSchema: z.ZodEnum<{
    hotline: "hotline";
    website: "website";
    portal: "portal";
    "tm-site": "tm-site";
}>;
type InquirySource = z.infer<typeof InquirySourceSchema>;
declare const INQUIRY_PRIVATE_FIELDS: readonly ["priority", "assignee", "internalNote"];
/**
 * Canonical persisted shape of `inquiries` collection.
 * Source verified in `tm-admin/server/models/Inquiry.ts` and `tm-site/server/db/tm-admin-repository.ts`.
 */
declare const InquiryDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    ticketCode: z.ZodString;
    type: z.ZodDefault<z.ZodEnum<{
        contact: "contact";
        wholesale: "wholesale";
        warranty: "warranty";
        support: "support";
    }>>;
    customerName: z.ZodString;
    phone: z.ZodDefault<z.ZodString>;
    email: z.ZodDefault<z.ZodString>;
    company: z.ZodDefault<z.ZodString>;
    subject: z.ZodString;
    message: z.ZodString;
    priority: z.ZodDefault<z.ZodEnum<{
        normal: "normal";
        high: "high";
        urgent: "urgent";
    }>>;
    status: z.ZodDefault<z.ZodEnum<{
        new: "new";
        in_progress: "in_progress";
        resolved: "resolved";
        archived: "archived";
    }>>;
    assignee: z.ZodDefault<z.ZodString>;
    internalNote: z.ZodDefault<z.ZodString>;
    source: z.ZodDefault<z.ZodEnum<{
        hotline: "hotline";
        website: "website";
        portal: "portal";
        "tm-site": "tm-site";
    }>>;
    requestId: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type InquiryDoc = z.infer<typeof InquiryDocSchema>;
declare const PromotionDiscountTypeSchema: z.ZodEnum<{
    percent: "percent";
    fixed: "fixed";
    free_shipping: "free_shipping";
}>;
type PromotionDiscountType = z.infer<typeof PromotionDiscountTypeSchema>;
declare const PromotionChannelSchema: z.ZodEnum<{
    website: "website";
    wholesale: "wholesale";
    all: "all";
    pos: "pos";
}>;
type PromotionChannel = z.infer<typeof PromotionChannelSchema>;
declare const PromotionStatusSchema: z.ZodEnum<{
    active: "active";
    scheduled: "scheduled";
    paused: "paused";
    expired: "expired";
}>;
type PromotionStatus = z.infer<typeof PromotionStatusSchema>;
/**
 * Canonical persisted shape of `promotions` collection.
 * Source verified in `tm-admin/server/models/Promotion.ts`.
 */
declare const PromotionDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    code: z.ZodString;
    name: z.ZodString;
    discountType: z.ZodDefault<z.ZodEnum<{
        percent: "percent";
        fixed: "fixed";
        free_shipping: "free_shipping";
    }>>;
    discountValue: z.ZodDefault<z.ZodNumber>;
    maxDiscount: z.ZodDefault<z.ZodNumber>;
    minOrderValue: z.ZodDefault<z.ZodNumber>;
    channel: z.ZodDefault<z.ZodEnum<{
        website: "website";
        wholesale: "wholesale";
        all: "all";
        pos: "pos";
    }>>;
    maxUses: z.ZodDefault<z.ZodNumber>;
    usedCount: z.ZodDefault<z.ZodNumber>;
    startsAt: z.ZodDefault<z.ZodString>;
    endsAt: z.ZodDefault<z.ZodString>;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        scheduled: "scheduled";
        paused: "paused";
        expired: "expired";
    }>>;
    note: z.ZodDefault<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type PromotionDoc = z.infer<typeof PromotionDocSchema>;
declare const OrderChannelSchema: z.ZodEnum<{
    website: "website";
    wholesale: "wholesale";
    pos: "pos";
}>;
type OrderChannel = z.infer<typeof OrderChannelSchema>;
declare const OrderStatusSchema: z.ZodEnum<{
    pending: "pending";
    confirmed: "confirmed";
    shipping: "shipping";
    completed: "completed";
    cancelled: "cancelled";
}>;
type OrderStatus = z.infer<typeof OrderStatusSchema>;
declare const OrderPaymentStatusSchema: z.ZodEnum<{
    unpaid: "unpaid";
    partial: "partial";
    paid: "paid";
    refunded: "refunded";
}>;
type OrderPaymentStatus = z.infer<typeof OrderPaymentStatusSchema>;
declare const ORDER_PRIVATE_FIELDS: readonly ["note", "idempotencyKey", "customerPhone", "customerEmail", "packageCode", "investorName", "receivingUnit", "dueDate", "vatRate", "linkedPurchaseOrderIds"];
/**
 * Order item written by `tm-admin/server/models/Order.ts`.
 */
declare const OrderItemAdminDocSchema: z.ZodObject<{
    productId: z.ZodDefault<z.ZodString>;
    sku: z.ZodDefault<z.ZodString>;
    productName: z.ZodString;
    quantity: z.ZodNumber;
    unitPrice: z.ZodNumber;
    lineTotal: z.ZodNumber;
}, z.core.$strip>;
type OrderItemAdminDoc = z.infer<typeof OrderItemAdminDocSchema>;
declare const OrderTypeSchema: z.ZodEnum<{
    wholesale: "wholesale";
    retail: "retail";
    project_tender: "project_tender";
}>;
type OrderType = z.infer<typeof OrderTypeSchema>;
/**
 * Canonical persisted shape of `orders` collection owned by `tm-admin/server/models/Order.ts`.
 */
declare const OrderAdminDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    orderCode: z.ZodString;
    customerName: z.ZodString;
    customerPhone: z.ZodDefault<z.ZodString>;
    customerEmail: z.ZodDefault<z.ZodString>;
    channel: z.ZodDefault<z.ZodEnum<{
        website: "website";
        wholesale: "wholesale";
        pos: "pos";
    }>>;
    items: z.ZodDefault<z.ZodArray<z.ZodObject<{
        productId: z.ZodDefault<z.ZodString>;
        sku: z.ZodDefault<z.ZodString>;
        productName: z.ZodString;
        quantity: z.ZodNumber;
        unitPrice: z.ZodNumber;
        lineTotal: z.ZodNumber;
    }, z.core.$strip>>>;
    subtotal: z.ZodDefault<z.ZodNumber>;
    discount: z.ZodDefault<z.ZodNumber>;
    total: z.ZodDefault<z.ZodNumber>;
    paidAmount: z.ZodDefault<z.ZodNumber>;
    paymentStatus: z.ZodDefault<z.ZodEnum<{
        unpaid: "unpaid";
        partial: "partial";
        paid: "paid";
        refunded: "refunded";
    }>>;
    status: z.ZodDefault<z.ZodEnum<{
        pending: "pending";
        confirmed: "confirmed";
        shipping: "shipping";
        completed: "completed";
        cancelled: "cancelled";
    }>>;
    note: z.ZodDefault<z.ZodString>;
    idempotencyKey: z.ZodOptional<z.ZodString>;
    orderType: z.ZodDefault<z.ZodEnum<{
        wholesale: "wholesale";
        retail: "retail";
        project_tender: "project_tender";
    }>>;
    packageCode: z.ZodOptional<z.ZodString>;
    investorName: z.ZodOptional<z.ZodString>;
    receivingUnit: z.ZodOptional<z.ZodString>;
    dueDate: z.ZodOptional<z.ZodString>;
    vatRate: z.ZodOptional<z.ZodNumber>;
    linkedPurchaseOrderIds: z.ZodOptional<z.ZodArray<z.ZodString>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type OrderAdminDoc = z.infer<typeof OrderAdminDocSchema>;
/**
 * Order line shape currently written by `tm-site/server/db/tm-admin-repository.ts#createPublicOrderInMongo`.
 * Documented for D5 reconciliation: uses `name` + `variantLabel` instead of `productName` + `lineTotal`.
 */
declare const OrderItemSiteDocSchema: z.ZodObject<{
    productId: z.ZodString;
    name: z.ZodString;
    sku: z.ZodDefault<z.ZodString>;
    variantLabel: z.ZodDefault<z.ZodString>;
    quantity: z.ZodNumber;
    unitPrice: z.ZodNumber;
}, z.core.$strip>;
type OrderItemSiteDoc = z.infer<typeof OrderItemSiteDocSchema>;
/**
 * Compatibility document shape observed in `tm-site/server/db/tm-admin-repository.ts`.
 * Awaiting owner decision `D5` to converge `discount` vs `discountAmount`, `shippingFee`,
 * `promoCode`, `paymentMethod`, and `channel: 'website'`.
 */
declare const OrderSiteCompatDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    orderCode: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        pending: "pending";
        confirmed: "confirmed";
        shipping: "shipping";
        completed: "completed";
        cancelled: "cancelled";
        delivered: "delivered";
    }>;
    paymentStatus: z.ZodEnum<{
        unpaid: "unpaid";
        partial: "partial";
        paid: "paid";
        refunded: "refunded";
    }>;
    paymentMethod: z.ZodEnum<{
        cod: "cod";
        bank_transfer: "bank_transfer";
    }>;
    customerName: z.ZodString;
    customerEmail: z.ZodDefault<z.ZodString>;
    customerPhone: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    shippingAddress: z.ZodObject<{
        fullName: z.ZodString;
        phone: z.ZodString;
        address: z.ZodString;
        city: z.ZodString;
    }, z.core.$strip>;
    shippingCity: z.ZodString;
    note: z.ZodDefault<z.ZodString>;
    promoCode: z.ZodDefault<z.ZodString>;
    subtotal: z.ZodNumber;
    shippingFee: z.ZodNumber;
    discountAmount: z.ZodNumber;
    total: z.ZodNumber;
    grandTotal: z.ZodOptional<z.ZodNumber>;
    currency: z.ZodDefault<z.ZodString>;
    itemCount: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        name: z.ZodString;
        sku: z.ZodDefault<z.ZodString>;
        variantLabel: z.ZodDefault<z.ZodString>;
        quantity: z.ZodNumber;
        unitPrice: z.ZodNumber;
    }, z.core.$strip>>;
    userId: z.ZodDefault<z.ZodString>;
    source: z.ZodDefault<z.ZodString>;
    requestId: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type OrderSiteCompatDoc = z.infer<typeof OrderSiteCompatDocSchema>;

export { INQUIRY_PRIVATE_FIELDS, type InquiryDoc, InquiryDocSchema, type InquiryPriority, InquiryPrioritySchema, type InquirySource, InquirySourceSchema, type InquiryStatus, InquiryStatusSchema, type InquiryType, InquiryTypeSchema, ORDER_PRIVATE_FIELDS, type OrderAdminDoc, OrderAdminDocSchema, type OrderChannel, OrderChannelSchema, type OrderItemAdminDoc, OrderItemAdminDocSchema, type OrderItemSiteDoc, OrderItemSiteDocSchema, type OrderPaymentStatus, OrderPaymentStatusSchema, type OrderSiteCompatDoc, OrderSiteCompatDocSchema, type OrderStatus, OrderStatusSchema, type OrderType, OrderTypeSchema, type PromotionChannel, PromotionChannelSchema, type PromotionDiscountType, PromotionDiscountTypeSchema, type PromotionDoc, PromotionDocSchema, type PromotionStatus, PromotionStatusSchema };
