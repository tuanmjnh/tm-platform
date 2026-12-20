import { z } from 'zod';

declare const LocalizedStringSchema: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
declare const TagSchema: z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
    title: z.ZodString;
    slug: z.ZodString;
}, z.core.$strip>]>;
declare const createAddressSchema: (t: any) => z.ZodObject<{
    title: z.ZodString;
    recipientName: z.ZodString;
    phone: z.ZodString;
    street: z.ZodString;
    ward: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    city: z.ZodString;
    country: z.ZodDefault<z.ZodString>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
    sort: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
type AddressSchemaInput = z.infer<ReturnType<typeof createAddressSchema>>;
declare const createSocialLinkSchema: (t: any) => z.ZodObject<{
    platform: z.ZodString;
    url: z.ZodString;
    icon: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    sort: z.ZodDefault<z.ZodNumber>;
    showInFloat: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
declare const FileAttachSchema: z.ZodObject<{
    public_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    thumbnail_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    format: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    bytes: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    width: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    height: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    created_at: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
declare const ImageSchema: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
    public_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    thumbnail_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    format: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    bytes: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    width: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    height: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    created_at: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>, z.ZodNull]>>;
declare const Model3DAnnotationSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    label: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    position: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
}, z.core.$strip>;
declare const Model3DSchema: z.ZodOptional<z.ZodNullable<z.ZodObject<{
    url: z.ZodDefault<z.ZodString>;
    format: z.ZodDefault<z.ZodEnum<{
        glb: "glb";
        gltf: "gltf";
    }>>;
    poster: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    autoRotate: z.ZodDefault<z.ZodBoolean>;
    exposure: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    scale: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    backgroundColor: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    annotations: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        label: z.ZodDefault<z.ZodString>;
        description: z.ZodDefault<z.ZodOptional<z.ZodString>>;
        position: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    }, z.core.$strip>>>;
}, z.core.$strip>>>;
declare const createBankAccountSchema: (t: any) => z.ZodObject<{
    bankName: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    number: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    owner: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    qrCode: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        public_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        thumbnail_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        format: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        bytes: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        width: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        height: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        created_at: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>, z.ZodNull]>>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
    sort: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
declare const createProfileSchema: (t: any) => z.ZodObject<{
    fullName: z.ZodString;
    phone: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    avatar: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        public_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        thumbnail_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        format: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        bytes: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        width: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        height: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        created_at: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>, z.ZodNull]>>;
    gender: z.ZodOptional<z.ZodEnum<{
        male: "male";
        female: "female";
        other: "other";
    }>>;
    birthday: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    address: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    bio: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    city: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    country: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    social: z.ZodOptional<z.ZodArray<z.ZodObject<{
        platform: z.ZodString;
        url: z.ZodString;
        icon: z.ZodOptional<z.ZodString>;
        color: z.ZodOptional<z.ZodString>;
        sort: z.ZodDefault<z.ZodNumber>;
        showInFloat: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    }, z.core.$strip>>>;
    bankAccounts: z.ZodOptional<z.ZodArray<z.ZodObject<{
        bankName: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        number: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        owner: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        qrCode: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
            public_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            display_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            thumbnail_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            format: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            bytes: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            width: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            height: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            created_at: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>, z.ZodNull]>>;
        isActive: z.ZodDefault<z.ZodBoolean>;
        isDefault: z.ZodDefault<z.ZodBoolean>;
        sort: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
type ProfileSchemaInput = z.infer<ReturnType<typeof createProfileSchema>>;
declare const createRequiredLocalizedStringSchema: (t: any, max?: number) => z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
declare const LocalizedArraySchema: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>;
declare const createLocalizedStringSchema: (t: any, max?: number) => z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
declare const AuthorSnapshotSchema: z.ZodObject<{
    userId: z.ZodString;
    name: z.ZodString;
    avatar: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    url: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
declare const SourceSchema: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodOptional<z.ZodString>;
    license: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const PushSubscriptionSchema: z.ZodObject<{
    endpoint: z.ZodOptional<z.ZodString>;
    keys: z.ZodOptional<z.ZodObject<{
        p256dh: z.ZodString;
        auth: z.ZodString;
    }, z.core.$strip>>;
    fcmToken: z.ZodOptional<z.ZodString>;
    deviceType: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;

declare const createAttributeSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    type: z.ZodDefault<z.ZodString>;
    values: z.ZodDefault<z.ZodArray<z.ZodString>>;
    sort: z.ZodDefault<z.ZodNumber>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type AttributeInput = z.infer<ReturnType<typeof createAttributeSchema>>;
declare const createAttributeValueSchema: (t: any) => z.ZodObject<{
    k: z.ZodString;
    v: z.ZodString;
    g: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;

declare const createConnectSchema: (t: any) => z.ZodObject<{
    title: z.ZodString;
    key: z.ZodString;
    provider: z.ZodString;
    clientID: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    credentials: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    authUri: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    redirectUris: z.ZodDefault<z.ZodArray<z.ZodString>>;
    profile: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    config: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
type ConnectInput = z.infer<ReturnType<typeof createConnectSchema>>;

declare const createContentCategorySchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    description: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    slug: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    fullPath: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    tenantId: z.ZodDefault<z.ZodString>;
    image: z.ZodOptional<z.ZodAny>;
    banner: z.ZodOptional<z.ZodAny>;
    thumbnail: z.ZodOptional<z.ZodAny>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodAny>>;
    pid: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    type: z.ZodDefault<z.ZodString>;
    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
        g: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    tags: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        title: z.ZodString;
        slug: z.ZodString;
    }, z.core.$strip>]>>>>;
    seo: z.ZodOptional<z.ZodObject<{
        title: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
        description: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
        keywords: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>>;
        image: z.ZodOptional<z.ZodAny>;
        ogType: z.ZodOptional<z.ZodString>;
        robots: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    updatedAt: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
type ContentCategoryInput = z.infer<ReturnType<typeof createContentCategorySchema>>;

declare const createCustomerSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    code: z.ZodOptional<z.ZodString>;
    email: z.ZodString;
    fullName: z.ZodString;
    phone: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    gender: z.ZodDefault<z.ZodEnum<{
        male: "male";
        female: "female";
        other: "other";
    }>>;
    birthday: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    avatar: z.ZodOptional<z.ZodAny>;
    bio: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    address: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    city: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    country: z.ZodDefault<z.ZodString>;
    customerSegment: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    loyaltyPoints: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    addresses: z.ZodDefault<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        recipientName: z.ZodString;
        phone: z.ZodString;
        street: z.ZodString;
        ward: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        city: z.ZodString;
        country: z.ZodDefault<z.ZodString>;
        isDefault: z.ZodDefault<z.ZodBoolean>;
        sort: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>>;
    bankAccounts: z.ZodOptional<z.ZodArray<z.ZodAny>>;
    social: z.ZodOptional<z.ZodArray<z.ZodAny>>;
    userId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    note: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
}, z.core.$strip>;
type CustomerInput = z.infer<ReturnType<typeof createCustomerSchema>>;

declare const createCustomerSegmentSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodString;
    code: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    defaultDiscountPercent: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    freeShipping: z.ZodDefault<z.ZodBoolean>;
    thumbnail: z.ZodNullable<z.ZodOptional<z.ZodAny>>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodAny>>;
    autoJoinCriteria: z.ZodDefault<z.ZodObject<{
        minSpent: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        minOrders: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    }, z.core.$strip>>;
    sort: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
type CustomerSegmentInput = z.infer<ReturnType<typeof createCustomerSegmentSchema>>;

declare const createHistorySchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    docId: z.ZodString;
    modelName: z.ZodString;
    appName: z.ZodString;
    ip: z.ZodOptional<z.ZodString>;
    by: z.ZodObject<{
        _id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        username: z.ZodOptional<z.ZodString>;
        avatar: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    at: z.ZodNumber;
    action: z.ZodString;
    changes: z.ZodOptional<z.ZodAny>;
}, z.core.$strip>;
type HistoryInput = z.infer<ReturnType<typeof createHistorySchema>>;

declare const createStaffProfileSchema: (t: any) => z.ZodObject<{
    userId: z.ZodString;
    positionCode: z.ZodString;
    jobDescription: z.ZodOptional<z.ZodString>;
    workStatus: z.ZodDefault<z.ZodEnum<{
        probation: "probation";
        official: "official";
        resigned: "resigned";
    }>>;
}, z.core.$strip>;
type StaffProfileInput = z.infer<ReturnType<typeof createStaffProfileSchema>>;
declare const createSalaryConfigSchema: (t: any) => z.ZodObject<{
    userId: z.ZodString;
    baseSalary: z.ZodNumber;
    allowances: z.ZodDefault<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        amount: z.ZodNumber;
    }, z.core.$strip>>>;
    effectiveDate: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
type SalaryConfigInput = z.infer<ReturnType<typeof createSalaryConfigSchema>>;
declare const createAttendanceSchema: (t: any) => z.ZodObject<{
    userId: z.ZodString;
    date: z.ZodString;
    checkIn: z.ZodOptional<z.ZodNumber>;
    checkOut: z.ZodOptional<z.ZodNumber>;
    status: z.ZodDefault<z.ZodEnum<{
        present: "present";
        late: "late";
        leave: "leave";
    }>>;
    warehouseId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type AttendanceInput = z.infer<ReturnType<typeof createAttendanceSchema>>;
declare const createPayrollSchema: (t: any) => z.ZodObject<{
    userId: z.ZodString;
    month: z.ZodNumber;
    year: z.ZodNumber;
    totalWorkDays: z.ZodDefault<z.ZodNumber>;
    calculatedSalary: z.ZodNumber;
    status: z.ZodDefault<z.ZodEnum<{
        pending: "pending";
        paid: "paid";
    }>>;
}, z.core.$strip>;
type PayrollInput = z.infer<ReturnType<typeof createPayrollSchema>>;

declare const createInventorySchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    itemId: z.ZodString;
    variantId: z.ZodOptional<z.ZodString>;
    warehouseId: z.ZodString;
    sku: z.ZodOptional<z.ZodString>;
    quantityOnHand: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    quantityReserved: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    binLocation: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    lowStockThreshold: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
type InventoryInput = z.infer<ReturnType<typeof createInventorySchema>>;
/**
 * Schema for Stock Adjustment/Movement (Import, Export, Transfer)
 */
declare const stockAdjustmentSchema: (t: any) => z.ZodObject<{
    type: z.ZodOptional<z.ZodEnum<{
        import: "import";
        export: "export";
        transfer: "transfer";
        adjustment: "adjustment";
        damaged: "damaged";
        return_order: "return_order";
    }>>;
    warehouse: z.ZodString;
    toWarehouse: z.ZodOptional<z.ZodString>;
    items: z.ZodArray<z.ZodObject<{
        item: z.ZodString;
        variant: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        quantity: z.ZodCoercedNumber<unknown>;
        unitCost: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        imeiCodes: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
    note: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    reference: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
}, z.core.$strip>;
type StockAdjustmentInput = z.infer<ReturnType<typeof stockAdjustmentSchema>>;

declare const createItemCategorySchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    slug: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    fullPath: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    tenantId: z.ZodDefault<z.ZodString>;
    description: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    banner: z.ZodOptional<z.ZodAny>;
    thumbnail: z.ZodOptional<z.ZodAny>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodAny>>;
    pid: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
        g: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    tags: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        title: z.ZodString;
        slug: z.ZodString;
    }, z.core.$strip>]>>>>;
    seo: z.ZodOptional<z.ZodObject<{
        title: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
        description: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
        keywords: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodArray<z.ZodString>, z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>]>>;
        image: z.ZodOptional<z.ZodAny>;
        ogType: z.ZodOptional<z.ZodString>;
        robots: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    updatedAt: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
type CategoryInput = z.infer<ReturnType<typeof createItemCategorySchema>>;

declare const KeywordType: readonly ["tag", "keyword", "hashtag"];
type KeywordType = typeof KeywordType[number];
declare const KeywordScope: readonly ["item", "content", "share"];
type KeywordScope = typeof KeywordScope[number];
declare const createKeywordSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    type: z.ZodDefault<z.ZodEnum<{
        tag: "tag";
        keyword: "keyword";
        hashtag: "hashtag";
    }>>;
    scope: z.ZodDefault<z.ZodEnum<{
        content: "content";
        item: "item";
        share: "share";
    }>>;
    description: z.ZodOptional<z.ZodString>;
    color: z.ZodDefault<z.ZodString>;
    count: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type KeywordInput = z.infer<ReturnType<typeof createKeywordSchema>>;

declare const createMediaSchema: (t: any) => z.ZodObject<{
    filename: z.ZodString;
    path: z.ZodString;
    mimetype: z.ZodString;
    size: z.ZodCoercedNumber<unknown>;
    type: z.ZodDefault<z.ZodEnum<{
        other: "other";
        image: "image";
        video: "video";
        document: "document";
    }>>;
    ownerId: z.ZodString;
    metadata: z.ZodOptional<z.ZodObject<{
        width: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        height: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        duration: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    }, z.core.$strip>>;
    isPublic: z.ZodDefault<z.ZodBoolean>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type MediaInput = z.infer<ReturnType<typeof createMediaSchema>>;

declare const MenuPermissionType: readonly ["public", "guest", "auth", "auth_roles"];
type MenuPermissionType = typeof MenuPermissionType[number];
declare const MenuSettingsSchema: z.ZodObject<{
    autoAddPages: z.ZodDefault<z.ZodBoolean>;
    showTitle: z.ZodDefault<z.ZodBoolean>;
    defaultVisible: z.ZodDefault<z.ZodBoolean>;
    permissionType: z.ZodDefault<z.ZodEnum<{
        auth: "auth";
        public: "public";
        guest: "guest";
        auth_roles: "auth_roles";
    }>>;
    defaultRoles: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
declare const createMenuSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    slug: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    position: z.ZodString;
    isActive: z.ZodDefault<z.ZodBoolean>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
    settings: z.ZodDefault<z.ZodObject<{
        autoAddPages: z.ZodDefault<z.ZodBoolean>;
        showTitle: z.ZodDefault<z.ZodBoolean>;
        defaultVisible: z.ZodDefault<z.ZodBoolean>;
        permissionType: z.ZodDefault<z.ZodEnum<{
            auth: "auth";
            public: "public";
            guest: "guest";
            auth_roles: "auth_roles";
        }>>;
        defaultRoles: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
    items: z.ZodOptional<z.ZodArray<z.ZodAny>>;
}, z.core.$strip>;
type MenuInput = z.infer<ReturnType<typeof createMenuSchema>>;
declare const createMenuItemSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    menu: z.ZodOptional<z.ZodString>;
    pid: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    title: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    type: z.ZodDefault<z.ZodString>;
    url: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    refId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    target: z.ZodDefault<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    cssClass: z.ZodOptional<z.ZodString>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    isVisible: z.ZodDefault<z.ZodBoolean>;
    permission: z.ZodDefault<z.ZodObject<{
        type: z.ZodDefault<z.ZodEnum<{
            auth: "auth";
            public: "public";
            guest: "guest";
            auth_roles: "auth_roles";
        }>>;
        roles: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type MenuItemInput = z.infer<ReturnType<typeof createMenuItemSchema>>;

declare const broadcastNotificationSchema: (t: any) => z.ZodObject<{
    title: z.ZodString;
    message: z.ZodString;
    type: z.ZodDefault<z.ZodString>;
    priority: z.ZodDefault<z.ZodEnum<{
        low: "low";
        normal: "normal";
        high: "high";
    }>>;
    actionUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    recipientType: z.ZodDefault<z.ZodEnum<{
        all: "all";
        role: "role";
        users: "users";
    }>>;
    roles: z.ZodOptional<z.ZodArray<z.ZodString>>;
    userIds: z.ZodOptional<z.ZodString>;
    excludeUserIds: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodAny>;
    correlationId: z.ZodOptional<z.ZodString>;
    expiresAt: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
type BroadcastNotificationInput = z.infer<ReturnType<typeof broadcastNotificationSchema>>;

declare const createOptionSchema: (t: any) => z.ZodObject<{
    title: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    ui_type: z.ZodDefault<z.ZodEnum<{
        color: "color";
        image: "image";
        text: "text";
        dropdown: "dropdown";
        radio: "radio";
        checkbox: "checkbox";
    }>>;
    values: z.ZodDefault<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        value: z.ZodString;
        meta: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;

declare const PageStatus: readonly ["draft", "published", "scheduled", "archived"];
type PageStatus = typeof PageStatus[number];
declare const createPageSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    title: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    slug: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    fullPath: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
    tenantId: z.ZodDefault<z.ZodString>;
    content: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    excerpt: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    type: z.ZodDefault<z.ZodLiteral<"page">>;
    status: z.ZodDefault<z.ZodEnum<{
        draft: "draft";
        published: "published";
        scheduled: "scheduled";
        archived: "archived";
    }>>;
    template: z.ZodDefault<z.ZodString>;
    author: z.ZodOptional<z.ZodObject<{
        userId: z.ZodString;
        name: z.ZodString;
        avatar: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        url: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    }, z.core.$strip>>;
    source: z.ZodNullable<z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
        url: z.ZodOptional<z.ZodString>;
        license: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    parent: z.ZodNullable<z.ZodOptional<z.ZodAny>>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    seo: z.ZodDefault<z.ZodObject<{
        title: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
        description: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>>;
        keywords: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodArray<z.ZodString>, z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>]>>;
        image: z.ZodOptional<z.ZodAny>;
        ogType: z.ZodOptional<z.ZodString>;
        robots: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    display: z.ZodDefault<z.ZodObject<{
        flags: z.ZodDefault<z.ZodArray<z.ZodString>>;
        priority: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        showOnHome: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString>>;
    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
        g: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    thumbnail: z.ZodOptional<z.ZodAny>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodAny>>;
    views: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString, z.ZodDate]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString, z.ZodDate]>>;
    publishedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString, z.ZodDate]>>;
}, z.core.$strip>;
type PageInput = z.infer<ReturnType<typeof createPageSchema>>;

declare const createPurchaseOrderSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    supplierId: z.ZodString;
    warehouseId: z.ZodString;
    items: z.ZodDefault<z.ZodArray<z.ZodObject<{
        itemId: z.ZodString;
        variantId: z.ZodOptional<z.ZodString>;
        sku: z.ZodOptional<z.ZodString>;
        quantity: z.ZodCoercedNumber<unknown>;
        purchasePrice: z.ZodCoercedNumber<unknown>;
    }, z.core.$strip>>>;
    reconcileNote: z.ZodOptional<z.ZodString>;
    totalAmount: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    paidAmount: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    paymentMethod: z.ZodOptional<z.ZodString>;
    bankingDetails: z.ZodOptional<z.ZodObject<{
        bankName: z.ZodOptional<z.ZodString>;
        number: z.ZodOptional<z.ZodString>;
        owner: z.ZodOptional<z.ZodString>;
        qrCode: z.ZodOptional<z.ZodAny>;
    }, z.core.$strip>>;
    status: z.ZodDefault<z.ZodEnum<{
        pending: "pending";
        draft: "draft";
        ordered: "ordered";
        receiving: "receiving";
        completed: "completed";
        cancelled: "cancelled";
    }>>;
    paymentStatus: z.ZodDefault<z.ZodEnum<{
        paid: "paid";
        unpaid: "unpaid";
        partial: "partial";
        refunded: "refunded";
    }>>;
    expectedDeliveryDate: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type PurchaseOrderInput = z.infer<ReturnType<typeof createPurchaseOrderSchema>>;

declare const quotationItemInputSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    itemId: z.ZodString;
    variantId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    supplierId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    itemName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sku: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    attributes: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodArray<z.ZodAny>]>>>;
    thumbnail: z.ZodPreprocess<z.ZodOptional<z.ZodString>, unknown>;
    uom: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    importPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    basePrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    quotedPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    requestedPrice: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
    quantity: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    note: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
declare const quotationAddressSchema: () => z.ZodOptional<z.ZodObject<{
    fullName: z.ZodDefault<z.ZodString>;
    phone: z.ZodDefault<z.ZodString>;
    street: z.ZodDefault<z.ZodString>;
    ward: z.ZodDefault<z.ZodString>;
    district: z.ZodDefault<z.ZodString>;
    city: z.ZodDefault<z.ZodString>;
    country: z.ZodDefault<z.ZodString>;
}, z.core.$strip>>;
declare const createAdminQuotationSchema: (t: any) => z.ZodObject<{
    customerId: z.ZodString;
    assignedStaffId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    warehouseId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    validUntil: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
    items: z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        itemId: z.ZodString;
        variantId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        supplierId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        itemName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sku: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        attributes: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodArray<z.ZodAny>]>>>;
        thumbnail: z.ZodPreprocess<z.ZodOptional<z.ZodString>, unknown>;
        uom: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        importPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        basePrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        quotedPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        requestedPrice: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
        quantity: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        note: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    discountAmount: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    shippingFee: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        fullName: z.ZodDefault<z.ZodString>;
        phone: z.ZodDefault<z.ZodString>;
        street: z.ZodDefault<z.ZodString>;
        ward: z.ZodDefault<z.ZodString>;
        district: z.ZodDefault<z.ZodString>;
        city: z.ZodDefault<z.ZodString>;
        country: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>;
    customerNote: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    adminNote: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    internalNote: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    action: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        draft: "draft";
        send_quote: "send_quote";
        confirm: "confirm";
    }>>>;
}, z.core.$strip>;
declare const updateAdminQuotationSchema: (t: any) => z.ZodObject<{
    customerId: z.ZodOptional<z.ZodString>;
    assignedStaffId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    warehouseId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    validUntil: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
    items: z.ZodOptional<z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        itemId: z.ZodString;
        variantId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        supplierId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        itemName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sku: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        attributes: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodArray<z.ZodAny>]>>>;
        thumbnail: z.ZodPreprocess<z.ZodOptional<z.ZodString>, unknown>;
        uom: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        importPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        basePrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        quotedPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
        requestedPrice: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
        quantity: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        note: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>>;
    discountAmount: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    shippingFee: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        fullName: z.ZodDefault<z.ZodString>;
        phone: z.ZodDefault<z.ZodString>;
        street: z.ZodDefault<z.ZodString>;
        ward: z.ZodDefault<z.ZodString>;
        district: z.ZodDefault<z.ZodString>;
        city: z.ZodDefault<z.ZodString>;
        country: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>;
    customerNote: z.ZodOptional<z.ZodString>;
    adminNote: z.ZodOptional<z.ZodString>;
    internalNote: z.ZodOptional<z.ZodString>;
    action: z.ZodOptional<z.ZodEnum<{
        send_quote: "send_quote";
        confirm: "confirm";
        save: "save";
        reject: "reject";
        cancel: "cancel";
    }>>;
}, z.core.$strip>;
declare const createCustomerQuotationSchema: (t: any) => z.ZodObject<{
    warehouseId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    items: z.ZodArray<z.ZodObject<{
        itemId: z.ZodString;
        variantId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        quantity: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        requestedPrice: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
        note: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        fullName: z.ZodDefault<z.ZodString>;
        phone: z.ZodDefault<z.ZodString>;
        street: z.ZodDefault<z.ZodString>;
        ward: z.ZodDefault<z.ZodString>;
        district: z.ZodDefault<z.ZodString>;
        city: z.ZodDefault<z.ZodString>;
        country: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>;
    customerNote: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    action: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        draft: "draft";
        submit: "submit";
    }>>>;
}, z.core.$strip>;
declare const updateCustomerQuotationSchema: (t: any) => z.ZodObject<{
    items: z.ZodOptional<z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        itemId: z.ZodString;
        variantId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        quantity: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        requestedPrice: z.ZodOptional<z.ZodNullable<z.ZodCoercedNumber<unknown>>>;
        note: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        fullName: z.ZodDefault<z.ZodString>;
        phone: z.ZodDefault<z.ZodString>;
        street: z.ZodDefault<z.ZodString>;
        ward: z.ZodDefault<z.ZodString>;
        district: z.ZodDefault<z.ZodString>;
        city: z.ZodDefault<z.ZodString>;
        country: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>;
    customerNote: z.ZodOptional<z.ZodString>;
    action: z.ZodOptional<z.ZodEnum<{
        draft: "draft";
        confirm: "confirm";
        cancel: "cancel";
        submit: "submit";
        request_revision: "request_revision";
    }>>;
}, z.core.$strip>;

declare const createRoleSchema: (t: any) => z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    code: z.ZodString;
    title: z.ZodString;
    description: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    color: z.ZodDefault<z.ZodString>;
    icon: z.ZodDefault<z.ZodString>;
    allowedRoutes: z.ZodDefault<z.ZodArray<z.ZodString>>;
    types: z.ZodDefault<z.ZodArray<z.ZodString>>;
    sort: z.ZodDefault<z.ZodNumber>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodNumber>;
    updatedAt: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
type RoleInput = z.infer<ReturnType<typeof createRoleSchema>>;

declare const createSupplierSchema: (t: any, opts?: {
    checkCode?: (code: string) => Promise<boolean>;
}) => z.ZodObject<{
    title: z.ZodString;
    code: z.ZodString;
    contactPerson: z.ZodOptional<z.ZodString>;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    phone: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    avatar: z.ZodOptional<z.ZodAny>;
    rating: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>>;
    itemsSupplied: z.ZodDefault<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        _id: z.ZodString;
    }, z.core.$loose>]>>>;
    sort: z.ZodDefault<z.ZodNumber>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type SupplierInput = z.infer<ReturnType<typeof createSupplierSchema>>;

declare const createSystemConfigSchema: (t: any) => z.ZodObject<{
    key: z.ZodString;
    value: z.ZodAny;
    type: z.ZodDefault<z.ZodEnum<{
        string: "string";
        number: "number";
        boolean: "boolean";
        json: "json";
    }>>;
    isPublic: z.ZodDefault<z.ZodBoolean>;
    description: z.ZodOptional<z.ZodString>;
    group: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
type SystemConfigInput = z.infer<ReturnType<typeof createSystemConfigSchema>>;

declare const createSystemRouteSchema: (t: any) => z.ZodObject<{
    path: z.ZodString;
    name: z.ZodString;
    label: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    permissions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    sort: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    isVisible: z.ZodDefault<z.ZodBoolean>;
    parent: z.ZodOptional<z.ZodString>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type SystemRouteInput = z.infer<ReturnType<typeof createSystemRouteSchema>>;

declare const createWarehouseSchema: (t: any) => z.ZodObject<{
    title: z.ZodString;
    code: z.ZodString;
    address: z.ZodOptional<z.ZodString>;
    avatar: z.ZodOptional<z.ZodAny>;
    manager: z.ZodOptional<z.ZodString>;
    managerId: z.ZodNullable<z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        _id: z.ZodString;
    }, z.core.$loose>]>>>;
    phone: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
    }>>;
    sort: z.ZodDefault<z.ZodNumber>;
    isDeleted: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type WarehouseInput = z.infer<ReturnType<typeof createWarehouseSchema>>;

export { type AddressSchemaInput, type AttendanceInput, type AttributeInput, AuthorSnapshotSchema, type BroadcastNotificationInput, type CategoryInput, type ConnectInput, type ContentCategoryInput, type CustomerInput, type CustomerSegmentInput, FileAttachSchema, type HistoryInput, ImageSchema, type InventoryInput, type KeywordInput, KeywordScope, KeywordType, LocalizedArraySchema, LocalizedStringSchema, type MediaInput, type MenuInput, type MenuItemInput, MenuPermissionType, MenuSettingsSchema, Model3DAnnotationSchema, Model3DSchema, type PageInput, PageStatus, type PayrollInput, type ProfileSchemaInput, type PurchaseOrderInput, PushSubscriptionSchema, type RoleInput, type SalaryConfigInput, SourceSchema, type StaffProfileInput, type StockAdjustmentInput, type SupplierInput, type SystemConfigInput, type SystemRouteInput, TagSchema, type WarehouseInput, broadcastNotificationSchema, createAddressSchema, createAdminQuotationSchema, createAttendanceSchema, createAttributeSchema, createAttributeValueSchema, createBankAccountSchema, createConnectSchema, createContentCategorySchema, createCustomerQuotationSchema, createCustomerSchema, createCustomerSegmentSchema, createHistorySchema, createInventorySchema, createItemCategorySchema, createKeywordSchema, createLocalizedStringSchema, createMediaSchema, createMenuItemSchema, createMenuSchema, createOptionSchema, createPageSchema, createPayrollSchema, createProfileSchema, createPurchaseOrderSchema, createRequiredLocalizedStringSchema, createRoleSchema, createSalaryConfigSchema, createSocialLinkSchema, createStaffProfileSchema, createSupplierSchema, createSystemConfigSchema, createSystemRouteSchema, createWarehouseSchema, quotationAddressSchema, quotationItemInputSchema, stockAdjustmentSchema, updateAdminQuotationSchema, updateCustomerQuotationSchema };
