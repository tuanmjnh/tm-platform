import * as mongodb from 'mongodb';
import * as mongoose from 'mongoose';
import { Schema } from 'mongoose';

declare const PAYMENT_METHODS_ENUM: readonly ["cash", "banking", "cod", "card", "other"];
declare const TRANSACTION_TYPES_ENUM: readonly ["in", "out"];
declare const TRANSACTION_SOURCES_ENUM: readonly ["pos", "portal", "admin", "import"];
declare const PARTNER_TYPES_ENUM: readonly ["Customer", "Supplier", "Employee", "Other"];
declare const TRANSACTION_STATUSES_ENUM: readonly ["pending", "completed", "failed"];
declare const ORDER_STATUSES_ENUM: readonly ["pending", "processing", "shipped", "completed", "cancelled"];
declare const PURCHASE_ORDER_STATUSES_ENUM: readonly ["draft", "ordered", "receiving", "pending", "completed", "cancelled"];
declare const PAYMENT_STATUSES_ENUM: readonly ["unpaid", "paid", "partial", "refunded"];
declare const REF_MODELS_ENUM: readonly ["Order", "PurchaseOrder", "Other", "None"];
declare const PAYMENT_TYPES_ENUM: readonly ["debt", "now", "partial"];
declare const INVENTORY_TRANSACTION_TYPES_ENUM: readonly ["import", "export", "return_in", "return_out", "transfer_in", "transfer_out", "adjustment_inc", "adjustment_dec"];
declare const INVENTORY_REF_MODELS_ENUM: readonly ["PurchaseOrder", "Order", "InventoryTransfer", "InventoryAdjustment"];
declare const PAYMENT_GATEWAY_METHODS_ENUM: readonly ["cod", "banking", "momo", "stripe", "paypal"];
declare const PAYMENT_GATEWAY_STATUSES_ENUM: readonly ["pending", "processing", "success", "failed", "refunded", "expired"];
declare const QUOTATION_STATUSES_ENUM: readonly ["draft", "submitted", "quoted", "revision_requested", "confirmed", "converted", "rejected", "expired", "cancelled"];
declare const SHIPPING_CARRIERS_ENUM: readonly ["viettel_post", "vnpost", "spx_express", "manual"];
declare const SHIPMENT_STATUSES_ENUM: readonly ["ready_to_pick", "picking", "picked", "in_transit", "out_for_delivery", "delivered", "delivery_failed", "returning", "returned", "cancelled"];
declare const LocalizedString: {
    type: MapConstructor;
    of: StringConstructor;
};
declare const LocalizedStringArray: {
    type: MapConstructor;
    of: StringConstructor[];
};
declare const TagSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    title: string;
    slug: string;
}, mongoose.Document<unknown, {}, {
    title: string;
    slug: string;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    title: string;
    slug: string;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    title: string;
    slug: string;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const IFileAttach: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    created_at: number;
    url?: string | null | undefined;
    public_id?: string | null | undefined;
    display_name?: string | null | undefined;
    thumbnail_url?: string | null | undefined;
    format?: string | null | undefined;
    bytes?: number | null | undefined;
    width?: number | null | undefined;
    height?: number | null | undefined;
}, mongoose.Document<unknown, {}, {
    created_at: number;
    url?: string | null | undefined;
    public_id?: string | null | undefined;
    display_name?: string | null | undefined;
    thumbnail_url?: string | null | undefined;
    format?: string | null | undefined;
    bytes?: number | null | undefined;
    width?: number | null | undefined;
    height?: number | null | undefined;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    created_at: number;
    url?: string | null | undefined;
    public_id?: string | null | undefined;
    display_name?: string | null | undefined;
    thumbnail_url?: string | null | undefined;
    format?: string | null | undefined;
    bytes?: number | null | undefined;
    width?: number | null | undefined;
    height?: number | null | undefined;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    created_at: number;
    url?: string | null | undefined;
    public_id?: string | null | undefined;
    display_name?: string | null | undefined;
    thumbnail_url?: string | null | undefined;
    format?: string | null | undefined;
    bytes?: number | null | undefined;
    width?: number | null | undefined;
    height?: number | null | undefined;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const ChangeDataSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    at: number;
    action: string;
    by?: any;
    ip?: string | null | undefined;
    changes?: any;
}, mongoose.Document<unknown, {}, {
    at: number;
    action: string;
    by?: any;
    ip?: string | null | undefined;
    changes?: any;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    at: number;
    action: string;
    by?: any;
    ip?: string | null | undefined;
    changes?: any;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    at: number;
    action: string;
    by?: any;
    ip?: string | null | undefined;
    changes?: any;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const SocialLinkSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    sort: number;
    platform: string;
    url: string;
    showInFloat: any;
    icon?: string | null | undefined;
    color?: string | null | undefined;
}, mongoose.Document<unknown, {}, {
    sort: number;
    platform: string;
    url: string;
    showInFloat: any;
    icon?: string | null | undefined;
    color?: string | null | undefined;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    sort: number;
    platform: string;
    url: string;
    showInFloat: any;
    icon?: string | null | undefined;
    color?: string | null | undefined;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    sort: number;
    platform: string;
    url: string;
    showInFloat: any;
    icon?: string | null | undefined;
    color?: string | null | undefined;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const SeoDataSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    ogType: string;
    robots: string;
    description?: any;
    title?: any;
    keywords?: any;
    image?: string | null | undefined;
}, mongoose.Document<unknown, {}, {
    ogType: string;
    robots: string;
    description?: any;
    title?: any;
    keywords?: any;
    image?: string | null | undefined;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    ogType: string;
    robots: string;
    description?: any;
    title?: any;
    keywords?: any;
    image?: string | null | undefined;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    ogType: string;
    robots: string;
    description?: any;
    title?: any;
    keywords?: any;
    image?: string | null | undefined;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const BankAccountSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    sort: number;
    isActive: any;
    isDefault: any;
    number?: string | null | undefined;
    bankName?: string | null | undefined;
    owner?: string | null | undefined;
    qrCode?: any;
}, mongoose.Document<unknown, {}, {
    sort: number;
    isActive: any;
    isDefault: any;
    number?: string | null | undefined;
    bankName?: string | null | undefined;
    owner?: string | null | undefined;
    qrCode?: any;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    sort: number;
    isActive: any;
    isDefault: any;
    number?: string | null | undefined;
    bankName?: string | null | undefined;
    owner?: string | null | undefined;
    qrCode?: any;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    sort: number;
    isActive: any;
    isDefault: any;
    number?: string | null | undefined;
    bankName?: string | null | undefined;
    owner?: string | null | undefined;
    qrCode?: any;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const AddressSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: true;
}, {
    sort: number;
    country: string;
    isDefault: any;
    phone?: string | null | undefined;
    city?: string | null | undefined;
    title?: string | null | undefined;
    recipientName?: string | null | undefined;
    street?: string | null | undefined;
    ward?: string | null | undefined;
}, mongoose.Document<unknown, {}, {
    sort: number;
    country: string;
    isDefault: any;
    phone?: string | null | undefined;
    city?: string | null | undefined;
    title?: string | null | undefined;
    recipientName?: string | null | undefined;
    street?: string | null | undefined;
    ward?: string | null | undefined;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: true;
}> & Omit<{
    sort: number;
    country: string;
    isDefault: any;
    phone?: string | null | undefined;
    city?: string | null | undefined;
    title?: string | null | undefined;
    recipientName?: string | null | undefined;
    street?: string | null | undefined;
    ward?: string | null | undefined;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    sort: number;
    country: string;
    isDefault: any;
    phone?: string | null | undefined;
    city?: string | null | undefined;
    title?: string | null | undefined;
    recipientName?: string | null | undefined;
    street?: string | null | undefined;
    ward?: string | null | undefined;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const PushSubscriptionSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    createdAt: number;
    keys?: any;
    deviceType?: string | null | undefined;
    endpoint?: string | null | undefined;
    fcmToken?: string | null | undefined;
}, mongoose.Document<unknown, {}, {
    createdAt: number;
    keys?: any;
    deviceType?: string | null | undefined;
    endpoint?: string | null | undefined;
    fcmToken?: string | null | undefined;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    createdAt: number;
    keys?: any;
    deviceType?: string | null | undefined;
    endpoint?: string | null | undefined;
    fcmToken?: string | null | undefined;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    createdAt: number;
    keys?: any;
    deviceType?: string | null | undefined;
    endpoint?: string | null | undefined;
    fcmToken?: string | null | undefined;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
declare const ProfileSchema: Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    _id: false;
}, {
    country: string;
    social: mongoose.Types.DocumentArray<{
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, {}, {}> & {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }>;
    bankAccounts: mongoose.Types.DocumentArray<{
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, {}, {}> & {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }>;
    fullName?: string | null | undefined;
    phone?: string | null | undefined;
    avatar?: any;
    gender?: "male" | "female" | "other" | null | undefined;
    birthday?: number | null | undefined;
    address?: string | null | undefined;
    bio?: string | null | undefined;
    city?: string | null | undefined;
}, mongoose.Document<unknown, {}, {
    country: string;
    social: mongoose.Types.DocumentArray<{
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, {}, {}> & {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }>;
    bankAccounts: mongoose.Types.DocumentArray<{
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, {}, {}> & {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }>;
    fullName?: string | null | undefined;
    phone?: string | null | undefined;
    avatar?: any;
    gender?: "male" | "female" | "other" | null | undefined;
    birthday?: number | null | undefined;
    address?: string | null | undefined;
    bio?: string | null | undefined;
    city?: string | null | undefined;
}, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "_id"> & {
    _id: false;
}> & Omit<{
    country: string;
    social: mongoose.Types.DocumentArray<{
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, {}, {}> & {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }>;
    bankAccounts: mongoose.Types.DocumentArray<{
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, {}, {}> & {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }>;
    fullName?: string | null | undefined;
    phone?: string | null | undefined;
    avatar?: any;
    gender?: "male" | "female" | "other" | null | undefined;
    birthday?: number | null | undefined;
    address?: string | null | undefined;
    bio?: string | null | undefined;
    city?: string | null | undefined;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, mongoose.FlattenMaps<{
    country: string;
    social: mongoose.Types.DocumentArray<{
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }, {}, {}> & {
        sort: number;
        platform: string;
        url: string;
        showInFloat: any;
        icon?: string | null | undefined;
        color?: string | null | undefined;
    }>;
    bankAccounts: mongoose.Types.DocumentArray<{
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, mongoose.Types.Subdocument<mongodb.ObjectId, unknown, {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }, {}, {}> & {
        sort: number;
        isActive: any;
        isDefault: any;
        number?: string | null | undefined;
        bankName?: string | null | undefined;
        owner?: string | null | undefined;
        qrCode?: any;
    }>;
    fullName?: string | null | undefined;
    phone?: string | null | undefined;
    avatar?: any;
    gender?: "male" | "female" | "other" | null | undefined;
    birthday?: number | null | undefined;
    address?: string | null | undefined;
    bio?: string | null | undefined;
    city?: string | null | undefined;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;

export { AddressSchema, BankAccountSchema, ChangeDataSchema, IFileAttach, INVENTORY_REF_MODELS_ENUM, INVENTORY_TRANSACTION_TYPES_ENUM, LocalizedString, LocalizedStringArray, ORDER_STATUSES_ENUM, PARTNER_TYPES_ENUM, PAYMENT_GATEWAY_METHODS_ENUM, PAYMENT_GATEWAY_STATUSES_ENUM, PAYMENT_METHODS_ENUM, PAYMENT_STATUSES_ENUM, PAYMENT_TYPES_ENUM, PURCHASE_ORDER_STATUSES_ENUM, ProfileSchema, PushSubscriptionSchema, QUOTATION_STATUSES_ENUM, REF_MODELS_ENUM, SHIPMENT_STATUSES_ENUM, SHIPPING_CARRIERS_ENUM, SeoDataSchema, SocialLinkSchema, TRANSACTION_SOURCES_ENUM, TRANSACTION_STATUSES_ENUM, TRANSACTION_TYPES_ENUM, TagSchema };
