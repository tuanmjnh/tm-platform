import mongoose__default, { Schema, Connection, Model } from 'mongoose';
export { AddressSchema, BankAccountSchema, ChangeDataSchema, IFileAttach, INVENTORY_REF_MODELS_ENUM, INVENTORY_TRANSACTION_TYPES_ENUM, LocalizedString, LocalizedStringArray, ORDER_STATUSES_ENUM, PARTNER_TYPES_ENUM, PAYMENT_GATEWAY_METHODS_ENUM, PAYMENT_GATEWAY_STATUSES_ENUM, PAYMENT_METHODS_ENUM, PAYMENT_STATUSES_ENUM, PAYMENT_TYPES_ENUM, PURCHASE_ORDER_STATUSES_ENUM, ProfileSchema, PushSubscriptionSchema, QUOTATION_STATUSES_ENUM, REF_MODELS_ENUM, SHIPMENT_STATUSES_ENUM, SHIPPING_CARRIERS_ENUM, SeoDataSchema, SocialLinkSchema, TRANSACTION_SOURCES_ENUM, TRANSACTION_STATUSES_ENUM, TRANSACTION_TYPES_ENUM, TagSchema } from './schemas.cjs';
export { CreateUserModelOptions, IUserDocument, PasswordHasher, createUserModel, createUserSchema } from './user.cjs';
import 'mongodb';

/**
 * Safely returns an existing compiled model on the given connection (or default
 * mongoose instance) or compiles and registers a new one. Prevents OverwriteModelError
 * in serverless / HMR runtimes.
 */
declare function getOrCreateModel<T>(name: string, schema: Schema<T>, connection?: Connection): Model<T>;
/**
 * Normalizes Vietnamese/Unicode text to lowercase ASCII for search fields.
 */
declare function toNormalize(input: string): string;
/**
 * Converts a string into a URL-safe slug.
 */
declare function toSlug(input: string): string;

interface IAttendanceDocument extends Omit<Record<string, any>, '_id' | 'userId' | 'warehouseId'>, mongoose__default.Document {
    userId: mongoose__default.Types.ObjectId;
    warehouseId?: mongoose__default.Types.ObjectId;
}
declare const Attendance: mongoose__default.Model<IAttendanceDocument>;

interface ICartDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Cart: mongoose__default.Model<ICartDocument>;

interface IConnectDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Connect: mongoose__default.Model<IConnectDocument>;

interface ICounter {
    counterName: string;
    seq: number;
    period?: string;
}
declare const Counter: mongoose__default.Model<ICounter>;

interface ICustomerDocument extends Omit<Record<string, any>, '_id' | 'userId'>, mongoose__default.Document {
    userId: mongoose__default.Types.ObjectId | string;
    code: string;
}
declare const Customer: mongoose__default.Model<ICustomerDocument>;

interface ICustomerSegmentDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const CustomerSegment: mongoose__default.Model<ICustomerSegmentDocument>;

interface IKeywordsDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Keywords: mongoose__default.Model<IKeywordsDocument>;

interface IMediaDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Media: mongoose__default.Model<IMediaDocument>;

interface IMenuDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
    searchString?: string;
}
declare const Menu: mongoose__default.Model<IMenuDocument>;

interface IMenuItemDocument extends Omit<Record<string, any>, '_id' | 'menu' | 'pid' | 'refId' | 'tags' | 'permission'>, mongoose__default.Document {
    menu: mongoose__default.Types.ObjectId;
    pid: mongoose__default.Types.ObjectId | null;
    refId: mongoose__default.Types.ObjectId | null;
    tags: mongoose__default.Types.ObjectId[];
    permission: {
        type: Record<string, any>;
        roles: mongoose__default.Types.ObjectId[];
    };
}
declare const MenuItem: mongoose__default.Model<IMenuItemDocument>;

interface IOptionDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Option: mongoose__default.Model<IOptionDocument>;

interface IPaymentDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
    code: string;
}
declare const Payment: mongoose__default.Model<IPaymentDocument>;

interface IPaymentTransaction extends Omit<Record<string, any>, '_id' | 'referenceId' | 'partnerId' | 'createdBy'>, mongoose__default.Document {
    referenceId?: mongoose__default.Types.ObjectId;
    partnerId?: mongoose__default.Types.ObjectId;
    createdBy?: mongoose__default.Types.ObjectId;
}
declare const PaymentTransaction: mongoose__default.Model<IPaymentTransaction>;

interface IPayrollDocument extends Omit<Record<string, any>, '_id' | 'userId'>, mongoose__default.Document {
    userId: mongoose__default.Types.ObjectId;
}
declare const Payroll: mongoose__default.Model<IPayrollDocument>;

interface IPurchaseOrderDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
    code: string;
    orderedTotalAmount?: number;
    paidAmount?: number;
    paymentMethod?: string;
    bankingDetails?: {
        bankName?: string;
        number?: string;
        owner?: string;
        qrCode?: any;
    };
}
declare const PurchaseOrder: mongoose__default.Model<IPurchaseOrderDocument>;

interface ISalaryConfigDocument extends Omit<Record<string, any>, '_id' | 'userId'>, mongoose__default.Document {
    userId: mongoose__default.Types.ObjectId;
}
declare const SalaryConfig: mongoose__default.Model<ISalaryConfigDocument>;

interface IStaffProfileDocument extends Omit<Record<string, any>, '_id' | 'userId'>, mongoose__default.Document {
    userId: mongoose__default.Types.ObjectId;
}
declare const StaffProfile: mongoose__default.Model<IStaffProfileDocument>;

interface ISupplierDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Supplier: mongoose__default.Model<ISupplierDocument>;

interface ISystemConfigDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const SystemConfig: mongoose__default.Model<ISystemConfigDocument>;

interface ISystemDataDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const SystemData: mongoose__default.Model<ISystemDataDocument>;

interface ISystemRouteDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const SystemRoute: mongoose__default.Model<ISystemRouteDocument>;

interface IWarehouseDocument extends Omit<Record<string, any>, '_id'>, mongoose__default.Document {
}
declare const Warehouse: mongoose__default.Model<IWarehouseDocument>;

export { Attendance, Cart, Connect, Counter, Customer, CustomerSegment, type IAttendanceDocument, type ICartDocument, type IConnectDocument, type ICounter, type ICustomerDocument, type ICustomerSegmentDocument, type IKeywordsDocument, type IMediaDocument, type IMenuDocument, type IMenuItemDocument, type IOptionDocument, type IPaymentDocument, type IPaymentTransaction, type IPayrollDocument, type IPurchaseOrderDocument, type ISalaryConfigDocument, type IStaffProfileDocument, type ISupplierDocument, type ISystemConfigDocument, type ISystemDataDocument, type ISystemRouteDocument, type IWarehouseDocument, Keywords, Media, Menu, MenuItem, Option, Payment, PaymentTransaction, Payroll, PurchaseOrder, SalaryConfig, StaffProfile, Supplier, SystemConfig, SystemData, SystemRoute, Warehouse, getOrCreateModel, toNormalize, toSlug };
