import mongoose__default from 'mongoose';

interface IDocumentTemplateDocument extends mongoose__default.Document {
    name: string;
    code: string;
    type: 'quotation' | 'order' | 'invoice';
    isDefault: boolean;
    primaryColor: string;
    showLogo: boolean;
    title: string;
    subtitle?: string;
    companyName?: string;
    companyAddress?: string;
    companyPhone?: string;
    companyEmail?: string;
    companyTaxCode?: string;
    companyWebsite?: string;
    showSku: boolean;
    showThumbnail: boolean;
    showUom: boolean;
    showUnitPrice: boolean;
    showDiscount: boolean;
    showTotalInWords: boolean;
    showBankAccounts: boolean;
    terms?: string;
    notes?: string;
    showSignatures: boolean;
    senderTitle?: string;
    receiverTitle?: string;
    accountantTitle?: string;
    createdAt?: number;
    updatedAt?: number;
}
declare const DocumentTemplate: mongoose__default.Model<IDocumentTemplateDocument>;

interface IHistoryDocument extends Omit<Record<string, any>, '_id' | 'docId' | 'by'>, mongoose__default.Document {
    docId: mongoose__default.Types.ObjectId | string;
    by: {
        _id: mongoose__default.Types.ObjectId | string;
        name?: string;
        username?: string;
        avatar?: string;
    };
}
declare const HistorySchema: mongoose__default.Schema<IHistoryDocument, mongoose__default.Model<IHistoryDocument, any, any, any, any, any, IHistoryDocument & Required<{
    _id: mongoose__default.Types.ObjectId;
}> & {
    __v: number;
}>, {}, {}, {}, {}, mongoose__default.DefaultSchemaOptions, IHistoryDocument, mongoose__default.Document<unknown, {}, IHistoryDocument, {
    id: string;
}, mongoose__default.DefaultSchemaOptions> & Omit<IHistoryDocument & Required<{
    _id: mongoose__default.Types.ObjectId;
}> & {
    __v: number;
}, "id"> & mongoose__default.HydratedDocumentOverrides<{
    id: string;
}>, {
    [x: string]: mongoose__default.SchemaDefinitionProperty<any, IHistoryDocument, mongoose__default.Document<unknown, {}, IHistoryDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IHistoryDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    [x: number]: mongoose__default.SchemaDefinitionProperty<any, IHistoryDocument, mongoose__default.Document<unknown, {}, IHistoryDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IHistoryDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, IHistoryDocument>;
declare const History: mongoose__default.Model<IHistoryDocument>;

interface IQuotationDocument extends mongoose__default.Document {
    code: string;
    version: number;
    customerId: mongoose__default.Types.ObjectId;
    userId: mongoose__default.Types.ObjectId;
    assignedStaffId?: mongoose__default.Types.ObjectId | null;
    channel: 'admin' | 'portal';
    status: string;
    validUntil?: number | null;
    warehouseId?: mongoose__default.Types.ObjectId | null;
    convertedOrderId?: mongoose__default.Types.ObjectId | null;
    items: Array<{
        _id?: any;
        itemId: mongoose__default.Types.ObjectId;
        variantId?: mongoose__default.Types.ObjectId | null;
        supplierId?: mongoose__default.Types.ObjectId | null;
        itemName: string;
        sku?: string;
        attributes?: Record<string, any>;
        thumbnail?: string;
        uom?: string;
        importPrice: number;
        basePrice: number;
        quotedPrice: number;
        requestedPrice?: number | null;
        quantity: number;
        note?: string;
    }>;
    itemsPrice: number;
    discountAmount: number;
    shippingFee: number;
    totalAmount: number;
    estimatedCost: number;
    estimatedProfit: number;
    shippingAddress: {
        fullName?: string;
        phone?: string;
        street?: string;
        ward?: string;
        district?: string;
        city?: string;
        country?: string;
    };
    customerNote?: string;
    adminNote?: string;
    internalNote?: string;
    isDeleted: boolean;
    deletedAt?: number | null;
    createdAt?: number;
    updatedAt?: number;
    history?: any[];
}
declare const Quotation: mongoose__default.Model<IQuotationDocument>;

interface IShipmentDocument extends mongoose__default.Document {
    code: string;
    orderId: mongoose__default.Types.ObjectId;
    orderCode: string;
    warehouseId?: mongoose__default.Types.ObjectId;
    carrierCode: string;
    carrierName: string;
    deliveryMode?: 'self' | 'carrier';
    tripIndex?: number;
    serviceCode?: string;
    serviceName?: string;
    trackingNumber: string;
    status: string;
    rawStatus?: string;
    codAmount: number;
    shippingFee: number;
    weight?: number;
    dimensions?: {
        length?: number;
        width?: number;
        height?: number;
    };
    driver?: {
        staffId?: mongoose__default.Types.ObjectId | string;
        name: string;
        phone: string;
        vehiclePlate?: string;
        vehicleType?: string;
    };
    scheduledAt?: number | null;
    stops?: Array<{
        stopCode?: string;
        label: string;
        siteNotes?: string;
        recipientName: string;
        recipientPhone: string;
        address: string;
        items: Array<{
            itemId?: mongoose__default.Types.ObjectId | string;
            itemName: string;
            unit?: string;
            quantity: number;
        }>;
        status: 'pending' | 'in_transit' | 'delivered' | 'failed';
        deliveredAt?: number | null;
        note?: string;
        podImages?: string[];
    }>;
    podImages?: string[];
    notes?: string;
    currentLocation?: string;
    estimatedDeliveryAt?: number | null;
    deliveredAt?: number | null;
    labelUrl?: string;
    trackingLogs: Array<{
        timestamp: number;
        status: string;
        rawStatus?: string;
        location?: string;
        description: string;
        actorName?: string;
        podImages?: string[];
    }>;
    rawResponse?: Record<string, any>;
    createdBy?: mongoose__default.Types.ObjectId;
    history?: any[];
}
declare const Shipment: mongoose__default.Model<IShipmentDocument>;

type ShippingCarrierCode = string;
interface IShippingCarrierDocument extends mongoose__default.Document {
    code: ShippingCarrierCode;
    title: string;
    description?: string;
    logo?: string;
    environment: 'sandbox' | 'production';
    isConnected: boolean;
    isActive: boolean;
    isDefault: boolean;
    credentials?: {
        username?: string;
        password?: string;
        appId?: string;
        appSecret?: string;
        customerCode?: string;
        accessToken?: string;
        tokenExpiresAt?: number;
        webhookSecret?: string;
    };
    warehouseMappings: Array<{
        warehouseId: mongoose__default.Types.ObjectId;
        carrierStoreId?: string;
        senderName?: string;
        senderPhone?: string;
        provinceCode?: string;
        districtCode?: string;
        wardCode?: string;
        address?: string;
    }>;
    settings: {
        defaultServiceCode?: string;
        payer: 'shop' | 'customer';
        autoCompleteOrderOnDelivered: boolean;
        defaultNote?: string;
    };
    history?: any[];
}
declare const ShippingCarrier: mongoose__default.Model<IShippingCarrierDocument>;

interface IWebAuthnCredentialDocument extends mongoose__default.Document {
    user: mongoose__default.Types.ObjectId;
    credentialId: string;
    publicKey: string;
    counter: number;
    transports: string[];
    deviceName?: string;
    aaguid?: string | null;
    createdAt: number;
    lastUsedAt?: number | null;
}
declare const WebAuthnCredential: mongoose__default.Model<IWebAuthnCredentialDocument>;

export { DocumentTemplate, History, HistorySchema, type IDocumentTemplateDocument, type IHistoryDocument, type IQuotationDocument, type IShipmentDocument, type IShippingCarrierDocument, type IWebAuthnCredentialDocument, Quotation, Shipment, ShippingCarrier, WebAuthnCredential };
