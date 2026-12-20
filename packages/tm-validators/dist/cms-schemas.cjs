"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/cms-schemas/index.ts
var cms_schemas_exports = {};
__export(cms_schemas_exports, {
  AuthorSnapshotSchema: () => AuthorSnapshotSchema,
  FileAttachSchema: () => FileAttachSchema,
  ImageSchema: () => ImageSchema,
  KeywordScope: () => KeywordScope,
  KeywordType: () => KeywordType,
  LocalizedArraySchema: () => LocalizedArraySchema,
  LocalizedStringSchema: () => LocalizedStringSchema,
  MenuPermissionType: () => MenuPermissionType,
  MenuSettingsSchema: () => MenuSettingsSchema,
  Model3DAnnotationSchema: () => Model3DAnnotationSchema,
  Model3DSchema: () => Model3DSchema,
  PageStatus: () => PageStatus,
  PushSubscriptionSchema: () => PushSubscriptionSchema,
  SourceSchema: () => SourceSchema,
  TagSchema: () => TagSchema,
  broadcastNotificationSchema: () => broadcastNotificationSchema,
  createAddressSchema: () => createAddressSchema,
  createAdminQuotationSchema: () => createAdminQuotationSchema,
  createAttendanceSchema: () => createAttendanceSchema,
  createAttributeSchema: () => createAttributeSchema,
  createAttributeValueSchema: () => createAttributeValueSchema,
  createBankAccountSchema: () => createBankAccountSchema,
  createConnectSchema: () => createConnectSchema,
  createContentCategorySchema: () => createContentCategorySchema,
  createCustomerQuotationSchema: () => createCustomerQuotationSchema,
  createCustomerSchema: () => createCustomerSchema,
  createCustomerSegmentSchema: () => createCustomerSegmentSchema,
  createHistorySchema: () => createHistorySchema,
  createInventorySchema: () => createInventorySchema,
  createItemCategorySchema: () => createItemCategorySchema,
  createKeywordSchema: () => createKeywordSchema,
  createLocalizedStringSchema: () => createLocalizedStringSchema,
  createMediaSchema: () => createMediaSchema,
  createMenuItemSchema: () => createMenuItemSchema,
  createMenuSchema: () => createMenuSchema,
  createOptionSchema: () => createOptionSchema,
  createPageSchema: () => createPageSchema,
  createPayrollSchema: () => createPayrollSchema,
  createProfileSchema: () => createProfileSchema,
  createPurchaseOrderSchema: () => createPurchaseOrderSchema,
  createRequiredLocalizedStringSchema: () => createRequiredLocalizedStringSchema,
  createRoleSchema: () => createRoleSchema,
  createSalaryConfigSchema: () => createSalaryConfigSchema,
  createSocialLinkSchema: () => createSocialLinkSchema,
  createStaffProfileSchema: () => createStaffProfileSchema,
  createSupplierSchema: () => createSupplierSchema,
  createSystemConfigSchema: () => createSystemConfigSchema,
  createSystemRouteSchema: () => createSystemRouteSchema,
  createWarehouseSchema: () => createWarehouseSchema,
  quotationAddressSchema: () => quotationAddressSchema,
  quotationItemInputSchema: () => quotationItemInputSchema,
  stockAdjustmentSchema: () => stockAdjustmentSchema,
  updateAdminQuotationSchema: () => updateAdminQuotationSchema,
  updateCustomerQuotationSchema: () => updateCustomerQuotationSchema
});
module.exports = __toCommonJS(cms_schemas_exports);

// src/cms-schemas/common.ts
var import_zod = require("zod");
var LocalizedStringSchema = import_zod.z.record(import_zod.z.string(), import_zod.z.string()).default({});
var TagSchema = import_zod.z.union([
  import_zod.z.string(),
  import_zod.z.object({
    title: import_zod.z.string(),
    slug: import_zod.z.string()
  })
]);
var createAddressSchema = (t) => import_zod.z.object({
  title: import_zod.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  recipientName: import_zod.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  phone: import_zod.z.string().min(1, t("error.required")).max(20, t("error.max_chars", { max: 20 })),
  street: import_zod.z.string().min(1, t("error.required")).max(255, t("error.max_chars", { max: 255 })),
  ward: import_zod.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod.z.literal("")),
  // district: z.string().max(100, t('error.max_chars', { max: 100 })).optional().or(z.literal('')),
  city: import_zod.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  country: import_zod.z.string().max(100, t("error.max_chars", { max: 100 })).default("Vietnam"),
  isDefault: import_zod.z.boolean().default(false),
  sort: import_zod.z.number().default(0)
});
var createSocialLinkSchema = (t) => import_zod.z.object({
  platform: import_zod.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  url: import_zod.z.string().url(t("error.invalid_url")).min(1, t("error.required")).max(255, t("error.max_chars", { max: 255 })),
  icon: import_zod.z.string().optional(),
  color: import_zod.z.string().optional(),
  sort: import_zod.z.number().default(0),
  showInFloat: import_zod.z.boolean().optional().default(false)
});
var FileAttachSchema = import_zod.z.object({
  public_id: import_zod.z.string().nullable().optional(),
  display_name: import_zod.z.string().nullable().optional(),
  url: import_zod.z.string().nullable().optional(),
  thumbnail_url: import_zod.z.string().nullable().optional(),
  format: import_zod.z.string().nullable().optional(),
  bytes: import_zod.z.number().nullable().optional(),
  width: import_zod.z.number().nullable().optional(),
  height: import_zod.z.number().nullable().optional(),
  created_at: import_zod.z.number().optional()
});
var ImageSchema = import_zod.z.union([import_zod.z.string(), FileAttachSchema, import_zod.z.null()]).optional();
var Model3DAnnotationSchema = import_zod.z.object({
  id: import_zod.z.string().optional(),
  label: import_zod.z.string().default(""),
  description: import_zod.z.string().optional().default(""),
  position: import_zod.z.tuple([import_zod.z.number(), import_zod.z.number(), import_zod.z.number()])
});
var Model3DSchema = import_zod.z.object({
  url: import_zod.z.string().default(""),
  format: import_zod.z.enum(["glb", "gltf"]).default("glb"),
  poster: import_zod.z.string().optional().nullable(),
  autoRotate: import_zod.z.boolean().default(true),
  exposure: import_zod.z.coerce.number().min(0.1).max(5).default(1),
  scale: import_zod.z.coerce.number().min(0.1).max(10).default(1),
  backgroundColor: import_zod.z.string().optional().nullable(),
  annotations: import_zod.z.array(Model3DAnnotationSchema).default([])
}).nullable().optional();
var createBankAccountSchema = (t) => import_zod.z.object({
  bankName: import_zod.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod.z.literal("")),
  number: import_zod.z.string().max(50, t("error.max_chars", { max: 50 })).optional().or(import_zod.z.literal("")),
  owner: import_zod.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod.z.literal("")),
  qrCode: ImageSchema,
  isActive: import_zod.z.boolean().default(true),
  isDefault: import_zod.z.boolean().default(false),
  sort: import_zod.z.number().default(0)
});
var createProfileSchema = (t) => import_zod.z.object({
  fullName: import_zod.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  phone: import_zod.z.string().max(20, t("error.max_chars", { max: 20 })).optional().or(import_zod.z.literal("")),
  avatar: ImageSchema,
  gender: import_zod.z.enum(["male", "female", "other"]).optional(),
  birthday: import_zod.z.coerce.number().optional(),
  address: import_zod.z.string().max(255, t("error.max_chars", { max: 255 })).optional().or(import_zod.z.literal("")),
  bio: import_zod.z.string().max(500, t("error.max_chars", { max: 500 })).optional().or(import_zod.z.literal("")),
  city: import_zod.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod.z.literal("")),
  country: import_zod.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod.z.literal("")),
  social: import_zod.z.array(createSocialLinkSchema(t)).optional(),
  bankAccounts: import_zod.z.array(createBankAccountSchema(t)).optional()
});
var createRequiredLocalizedStringSchema = (t, max) => import_zod.z.record(import_zod.z.string(), import_zod.z.string()).superRefine((data, ctx) => {
  if (!Object.values(data).some((val) => val && val.trim().length > 0)) {
    Object.keys(data).forEach((key) => {
      ctx.addIssue({
        code: import_zod.z.ZodIssueCode.custom,
        message: t("error.required"),
        path: [key]
      });
    });
    if (Object.keys(data).length === 0) {
      ctx.addIssue({
        code: import_zod.z.ZodIssueCode.custom,
        message: t("error.required")
      });
    }
  }
  if (max) {
    Object.entries(data).forEach(([key, val]) => {
      if (val && val.length > max) {
        ctx.addIssue({
          code: import_zod.z.ZodIssueCode.custom,
          message: t("error.max_chars", { max }),
          path: [key]
        });
      }
    });
  }
}).default({});
var LocalizedArraySchema = import_zod.z.record(import_zod.z.string(), import_zod.z.array(import_zod.z.string())).default({});
var createLocalizedStringSchema = (t, max) => import_zod.z.record(import_zod.z.string(), import_zod.z.string()).superRefine((data, ctx) => {
  if (max) {
    Object.entries(data).forEach(([key, val]) => {
      if (val && val.length > max) {
        ctx.addIssue({
          code: import_zod.z.ZodIssueCode.custom,
          message: t("error.max_chars", { max }),
          path: [key]
        });
      }
    });
  }
}).default({});
var AuthorSnapshotSchema = import_zod.z.object({
  userId: import_zod.z.string(),
  name: import_zod.z.string(),
  avatar: import_zod.z.string().optional().nullable(),
  url: import_zod.z.string().optional().nullable()
});
var SourceSchema = import_zod.z.object({
  name: import_zod.z.string(),
  url: import_zod.z.string().optional(),
  license: import_zod.z.string().optional()
});
var PushSubscriptionSchema = import_zod.z.object({
  endpoint: import_zod.z.string().optional(),
  keys: import_zod.z.object({
    p256dh: import_zod.z.string(),
    auth: import_zod.z.string()
  }).optional(),
  fcmToken: import_zod.z.string().optional(),
  deviceType: import_zod.z.string().optional(),
  createdAt: import_zod.z.number().optional()
});

// src/cms-schemas/attribute.ts
var import_zod2 = require("zod");
var createAttributeSchema = (t) => import_zod2.z.object({
  _id: import_zod2.z.string().optional(),
  title: import_zod2.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  slug: import_zod2.z.string().optional(),
  type: import_zod2.z.string().default("content"),
  // z.enum(AttributeType).default('content'),
  values: import_zod2.z.array(import_zod2.z.string().max(100, t("error.max_chars", { max: 100 }))).default([]).refine((vals) => vals.some((v) => v.trim() !== ""), t("error.required")),
  sort: import_zod2.z.number().default(0),
  isDeleted: import_zod2.z.boolean().default(false)
});
var createAttributeValueSchema = (t) => import_zod2.z.object({
  k: import_zod2.z.string(),
  v: import_zod2.z.string(),
  g: import_zod2.z.string().optional()
});

// src/cms-schemas/connect.ts
var import_zod3 = require("zod");
var createConnectSchema = (t) => import_zod3.z.object({
  title: import_zod3.z.string().min(1, t("error.required")),
  key: import_zod3.z.string().min(1, t("error.required")),
  provider: import_zod3.z.string().min(1, t("error.required")),
  clientID: import_zod3.z.string().optional().nullable(),
  credentials: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.any()).optional().nullable(),
  authUri: import_zod3.z.string().optional().nullable(),
  redirectUris: import_zod3.z.array(import_zod3.z.string()).default([]),
  profile: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.any()).optional().nullable(),
  config: import_zod3.z.record(import_zod3.z.string(), import_zod3.z.any()).optional().nullable(),
  sort: import_zod3.z.coerce.number().default(0)
});

// src/cms-schemas/contentCategory.ts
var import_zod4 = require("zod");
var createContentCategorySchema = (t) => import_zod4.z.object({
  _id: import_zod4.z.string().optional(),
  title: createRequiredLocalizedStringSchema(t, 200),
  description: createLocalizedStringSchema(t, 500),
  slug: createLocalizedStringSchema(t, 255),
  fullPath: LocalizedStringSchema.optional(),
  tenantId: import_zod4.z.string().default("default"),
  // Media
  image: import_zod4.z.any().optional(),
  banner: import_zod4.z.any().optional(),
  thumbnail: import_zod4.z.any().optional(),
  gallery: import_zod4.z.array(import_zod4.z.any()).default([]),
  // Hierarchy
  pid: import_zod4.z.string().optional().nullable(),
  sort: import_zod4.z.coerce.number().default(0),
  type: import_zod4.z.string().default("post"),
  // 'post', 'page', etc.
  attributes: import_zod4.z.array(createAttributeValueSchema(t)).default([]),
  tags: import_zod4.z.array(TagSchema).optional().default([]),
  // SEO
  seo: import_zod4.z.object({
    title: LocalizedStringSchema.optional(),
    description: LocalizedStringSchema.optional(),
    keywords: LocalizedArraySchema.optional(),
    image: import_zod4.z.any().optional(),
    ogType: import_zod4.z.string().optional(),
    robots: import_zod4.z.string().optional()
  }).optional(),
  // System
  isDeleted: import_zod4.z.boolean().default(false),
  createdAt: import_zod4.z.coerce.number().optional(),
  updatedAt: import_zod4.z.coerce.number().optional()
});

// src/cms-schemas/customer.ts
var import_zod5 = require("zod");
var createCustomerSchema = (t) => import_zod5.z.object({
  _id: import_zod5.z.string().optional(),
  code: import_zod5.z.string().optional(),
  // Often generated on backend
  // Profile / Auth Fields (mapped to User in backend)
  email: import_zod5.z.string().min(1, t("error.required")).max(150, t("error.max_chars", { max: 150 })).email(t("error.invalid_email")),
  fullName: import_zod5.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  phone: import_zod5.z.string().max(15, t("error.max_chars", { max: 15 })).optional().or(import_zod5.z.literal("")),
  gender: import_zod5.z.enum(["male", "female", "other"]).default("other"),
  birthday: import_zod5.z.coerce.number().optional(),
  avatar: import_zod5.z.any().optional(),
  bio: import_zod5.z.string().max(500, t("error.max_chars", { max: 500 })).optional().or(import_zod5.z.literal("")),
  address: import_zod5.z.string().max(255, t("error.max_chars", { max: 255 })).optional().or(import_zod5.z.literal("")),
  city: import_zod5.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod5.z.literal("")),
  country: import_zod5.z.string().max(100, t("error.max_chars", { max: 100 })).default("Vietnam"),
  // eCommerce / Customer Fields
  customerSegment: import_zod5.z.string().nullable().optional(),
  loyaltyPoints: import_zod5.z.coerce.number().default(0),
  addresses: import_zod5.z.array(createAddressSchema(t)).default([]),
  bankAccounts: import_zod5.z.array(import_zod5.z.any()).optional(),
  social: import_zod5.z.array(import_zod5.z.any()).optional(),
  // Status
  userId: import_zod5.z.string().nullable().optional(),
  isActive: import_zod5.z.boolean().default(true),
  note: import_zod5.z.string().max(500, t("error.max_chars", { max: 500 })).optional().or(import_zod5.z.literal(""))
});

// src/cms-schemas/customerSegment.ts
var import_zod6 = require("zod");
var createCustomerSegmentSchema = (t) => import_zod6.z.object({
  _id: import_zod6.z.string().optional(),
  title: import_zod6.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: import_zod6.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).toUpperCase(),
  description: import_zod6.z.string().max(255, t("error.max_chars", { max: 255 })).optional().nullable(),
  defaultDiscountPercent: import_zod6.z.coerce.number().default(0),
  freeShipping: import_zod6.z.boolean().default(false),
  thumbnail: import_zod6.z.any().optional().nullable(),
  gallery: import_zod6.z.array(import_zod6.z.any()).default([]),
  autoJoinCriteria: import_zod6.z.object({
    minSpent: import_zod6.z.coerce.number().default(0),
    minOrders: import_zod6.z.coerce.number().default(0)
  }).default({
    minSpent: 0,
    minOrders: 0
  }),
  sort: import_zod6.z.number().default(0)
});

// src/cms-schemas/history.ts
var import_zod7 = require("zod");
var createHistorySchema = (t) => import_zod7.z.object({
  _id: import_zod7.z.string().optional(),
  docId: import_zod7.z.string().min(1, t("error.required")),
  modelName: import_zod7.z.string().min(1, t("error.required")),
  appName: import_zod7.z.string().min(1, t("error.required")),
  ip: import_zod7.z.string().optional(),
  by: import_zod7.z.object({
    _id: import_zod7.z.string().min(1, t("error.required")),
    name: import_zod7.z.string().optional(),
    username: import_zod7.z.string().optional(),
    avatar: import_zod7.z.string().optional()
  }),
  at: import_zod7.z.number(),
  action: import_zod7.z.string().min(1, t("error.required")),
  changes: import_zod7.z.any().optional()
});

// src/cms-schemas/hr.ts
var import_zod8 = require("zod");
var createStaffProfileSchema = (t) => import_zod8.z.object({
  userId: import_zod8.z.string().min(1, t("error.required")),
  positionCode: import_zod8.z.string().min(1, t("error.required")),
  jobDescription: import_zod8.z.string().optional(),
  workStatus: import_zod8.z.enum(["probation", "official", "resigned"]).default("probation")
});
var createSalaryConfigSchema = (t) => import_zod8.z.object({
  userId: import_zod8.z.string().min(1, t("error.required")),
  baseSalary: import_zod8.z.number().min(0, t("error.invalid_amount")),
  allowances: import_zod8.z.array(import_zod8.z.object({
    title: import_zod8.z.string().min(1, t("error.required")),
    amount: import_zod8.z.number().min(0, t("error.invalid_amount"))
  })).default([]),
  effectiveDate: import_zod8.z.number().default(() => Date.now())
});
var createAttendanceSchema = (t) => import_zod8.z.object({
  userId: import_zod8.z.string().min(1, t("error.required")),
  date: import_zod8.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("error.invalid_date")),
  checkIn: import_zod8.z.number().optional(),
  checkOut: import_zod8.z.number().optional(),
  status: import_zod8.z.enum(["present", "late", "leave"]).default("present"),
  warehouseId: import_zod8.z.string().optional()
});
var createPayrollSchema = (t) => import_zod8.z.object({
  userId: import_zod8.z.string().min(1, t("error.required")),
  month: import_zod8.z.number().min(1).max(12),
  year: import_zod8.z.number().min(2e3),
  totalWorkDays: import_zod8.z.number().min(0).default(0),
  calculatedSalary: import_zod8.z.number().min(0),
  status: import_zod8.z.enum(["pending", "paid"]).default("pending")
});

// src/cms-schemas/inventory.ts
var import_zod9 = require("zod");
var createInventorySchema = (t) => import_zod9.z.object({
  _id: import_zod9.z.string().optional(),
  itemId: import_zod9.z.string().min(1, t("error.required")),
  variantId: import_zod9.z.string().optional(),
  warehouseId: import_zod9.z.string().min(1, t("error.required")),
  sku: import_zod9.z.string().optional(),
  quantityOnHand: import_zod9.z.coerce.number().default(0),
  quantityReserved: import_zod9.z.coerce.number().default(0),
  binLocation: import_zod9.z.string().max(50, t("error.max_chars", { max: 50 })).optional().or(import_zod9.z.literal("")),
  lowStockThreshold: import_zod9.z.coerce.number().default(0)
});
var stockAdjustmentSchema = (t) => import_zod9.z.object({
  type: import_zod9.z.enum(["import", "export", "transfer", "adjustment", "damaged", "return_order"]).optional(),
  warehouse: import_zod9.z.string().min(1, t("error.required")),
  toWarehouse: import_zod9.z.string().optional(),
  items: import_zod9.z.array(import_zod9.z.object({
    item: import_zod9.z.string().min(1, t("error.required")),
    variant: import_zod9.z.string().optional().nullable(),
    quantity: import_zod9.z.coerce.number(t("error.invalid_number")).min(1, t("error.required")),
    unitCost: import_zod9.z.coerce.number(t("error.invalid_number")).min(0).default(0),
    imeiCodes: import_zod9.z.array(import_zod9.z.string()).optional()
  })).min(1, t("error.required")),
  note: import_zod9.z.string().max(500, t("error.max_chars", { max: 500 })).optional().or(import_zod9.z.literal("")),
  reference: import_zod9.z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(import_zod9.z.literal(""))
}).refine((data) => {
  if (data.type === "transfer" && !data.toWarehouse) return false;
  if (data.type === "transfer" && data.warehouse === data.toWarehouse) return false;
  return true;
}, {
  message: "Invalid destination warehouse",
  path: ["toWarehouse"]
});

// src/cms-schemas/ItemCategory.ts
var import_zod10 = require("zod");
var createItemCategorySchema = (t) => import_zod10.z.object({
  _id: import_zod10.z.string().optional(),
  title: createRequiredLocalizedStringSchema(t),
  slug: LocalizedStringSchema.optional(),
  fullPath: LocalizedStringSchema.optional(),
  tenantId: import_zod10.z.string().default("default"),
  description: LocalizedStringSchema.optional(),
  // Media
  banner: import_zod10.z.any().optional(),
  thumbnail: import_zod10.z.any().optional(),
  gallery: import_zod10.z.array(import_zod10.z.any()).default([]),
  // Hierarchy
  pid: import_zod10.z.string().optional().nullable(),
  // Can be string ID or object
  sort: import_zod10.z.coerce.number().default(0),
  // Relations
  attributes: import_zod10.z.array(createAttributeValueSchema(t)).default([]),
  tags: import_zod10.z.array(TagSchema).optional().default([]),
  // SEO
  seo: import_zod10.z.object({
    title: LocalizedStringSchema.optional(),
    description: LocalizedStringSchema.optional(),
    keywords: import_zod10.z.union([import_zod10.z.string(), import_zod10.z.array(import_zod10.z.string()), LocalizedArraySchema]).optional(),
    // Sometimes comes as string, sometimes array or object
    image: import_zod10.z.any().optional(),
    ogType: import_zod10.z.string().optional(),
    robots: import_zod10.z.string().optional()
  }).optional(),
  // System
  isDeleted: import_zod10.z.boolean().default(false),
  createdAt: import_zod10.z.coerce.number().optional(),
  updatedAt: import_zod10.z.coerce.number().optional()
});

// src/cms-schemas/keyword.ts
var import_zod11 = require("zod");
var KeywordType = ["tag", "keyword", "hashtag"];
var KeywordScope = ["item", "content", "share"];
var createKeywordSchema = (t) => import_zod11.z.object({
  _id: import_zod11.z.string().optional(),
  title: import_zod11.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  slug: import_zod11.z.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  type: import_zod11.z.enum(KeywordType).default("tag"),
  scope: import_zod11.z.enum(KeywordScope).default("share"),
  description: import_zod11.z.string().max(500, t("error.max_chars", { max: 500 })).optional(),
  color: import_zod11.z.string().default("#3B82F6"),
  count: import_zod11.z.coerce.number().default(0),
  isDeleted: import_zod11.z.boolean().default(false)
});

// src/cms-schemas/media.ts
var import_zod12 = require("zod");
var createMediaSchema = (t) => import_zod12.z.object({
  filename: import_zod12.z.string().min(1, t("error.required")),
  path: import_zod12.z.string().min(1, t("error.required")),
  mimetype: import_zod12.z.string().min(1, t("error.required")),
  size: import_zod12.z.coerce.number(),
  type: import_zod12.z.enum(["image", "video", "document", "other"]).default("other"),
  ownerId: import_zod12.z.string(),
  metadata: import_zod12.z.object({
    width: import_zod12.z.coerce.number().optional(),
    height: import_zod12.z.coerce.number().optional(),
    duration: import_zod12.z.coerce.number().optional()
  }).optional(),
  isPublic: import_zod12.z.boolean().default(false),
  isDeleted: import_zod12.z.boolean().default(false)
});

// src/cms-schemas/menu.ts
var import_zod13 = require("zod");
var MenuPermissionType = ["public", "guest", "auth", "auth_roles"];
var MenuSettingsSchema = import_zod13.z.object({
  autoAddPages: import_zod13.z.boolean().default(false),
  showTitle: import_zod13.z.boolean().default(false),
  defaultVisible: import_zod13.z.boolean().default(true),
  permissionType: import_zod13.z.enum(MenuPermissionType).default("public"),
  defaultRoles: import_zod13.z.array(import_zod13.z.string()).default([])
});
var createMenuSchema = (t) => import_zod13.z.object({
  _id: import_zod13.z.string().optional(),
  title: createRequiredLocalizedStringSchema(t),
  slug: LocalizedStringSchema.optional(),
  position: import_zod13.z.string().min(1, t("error.required")),
  isActive: import_zod13.z.boolean().default(true),
  sort: import_zod13.z.coerce.number().default(0),
  isDeleted: import_zod13.z.boolean().default(false),
  settings: MenuSettingsSchema.default({
    autoAddPages: false,
    showTitle: false,
    defaultVisible: true,
    permissionType: "public",
    defaultRoles: []
  }),
  items: import_zod13.z.array(import_zod13.z.any()).optional()
  // Types for items can be complex, using any for now or specific MenuItemSchema later
});
var createMenuItemSchema = (t) => import_zod13.z.object({
  _id: import_zod13.z.string().optional(),
  menu: import_zod13.z.string().optional(),
  pid: import_zod13.z.string().nullable().optional(),
  // Parent ID
  title: createRequiredLocalizedStringSchema(t),
  type: import_zod13.z.string().default("url"),
  url: LocalizedStringSchema.optional(),
  refId: import_zod13.z.string().nullable().optional(),
  tags: import_zod13.z.array(import_zod13.z.string()).optional(),
  target: import_zod13.z.string().default("_self"),
  icon: import_zod13.z.string().optional(),
  cssClass: import_zod13.z.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  sort: import_zod13.z.coerce.number().default(0),
  isVisible: import_zod13.z.boolean().default(true),
  permission: import_zod13.z.object({
    type: import_zod13.z.enum(MenuPermissionType).default("public"),
    roles: import_zod13.z.array(import_zod13.z.string()).default([])
  }).default({ type: "public", roles: [] })
});

// src/cms-schemas/notification.ts
var import_zod14 = require("zod");
var broadcastNotificationSchema = (t) => import_zod14.z.object({
  title: import_zod14.z.string().min(1, t("error.required")).max(150, t("error.max_chars", { max: 150 })),
  message: import_zod14.z.string().min(1, t("error.required")).max(1e3, t("error.max_chars", { max: 1e3 })),
  type: import_zod14.z.string().default("system"),
  priority: import_zod14.z.enum(["low", "normal", "high"]).default("normal"),
  actionUrl: import_zod14.z.string().max(255, t("error.max_chars", { max: 255 })).optional().or(import_zod14.z.literal("")),
  recipientType: import_zod14.z.enum(["all", "role", "users"]).default("all"),
  roles: import_zod14.z.array(import_zod14.z.string()).optional(),
  userIds: import_zod14.z.string().optional(),
  excludeUserIds: import_zod14.z.string().optional(),
  data: import_zod14.z.any().optional(),
  correlationId: import_zod14.z.string().optional(),
  expiresAt: import_zod14.z.number().optional()
}).superRefine((data, ctx) => {
  if (data.recipientType === "role" && (!data.roles || data.roles.length === 0)) {
    ctx.addIssue({
      code: import_zod14.z.ZodIssueCode.custom,
      message: t("error.required"),
      path: ["roles"]
    });
  }
  if (data.recipientType === "users" && !data.userIds) {
    ctx.addIssue({
      code: import_zod14.z.ZodIssueCode.custom,
      message: t("error.required"),
      path: ["userIds"]
    });
  }
});

// src/cms-schemas/option.ts
var import_zod15 = require("zod");
var createOptionSchema = (t) => import_zod15.z.object({
  title: import_zod15.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: import_zod15.z.string().max(50, t("error.max_chars", { max: 50 })).optional(),
  ui_type: import_zod15.z.enum(["text", "color", "image", "dropdown", "radio", "checkbox"]).default("text"),
  values: import_zod15.z.array(import_zod15.z.object({
    label: import_zod15.z.string().min(1, t("error.required")),
    value: import_zod15.z.string().min(1, t("error.required")),
    meta: import_zod15.z.string().optional()
  })).default([])
});

// src/cms-schemas/page.ts
var import_zod16 = require("zod");
var PageStatus = ["draft", "published", "scheduled", "archived"];
var createPageSchema = (t) => import_zod16.z.object({
  _id: import_zod16.z.string().optional(),
  // Localized Fields
  title: createRequiredLocalizedStringSchema(t, 255),
  slug: createLocalizedStringSchema(t, 255),
  fullPath: LocalizedStringSchema.optional(),
  tenantId: import_zod16.z.string().default("default"),
  content: createLocalizedStringSchema(t),
  excerpt: createLocalizedStringSchema(t, 500),
  // System
  type: import_zod16.z.literal("page").default("page"),
  status: import_zod16.z.enum(PageStatus).default("draft"),
  template: import_zod16.z.string().default("default"),
  author: AuthorSnapshotSchema.optional(),
  source: SourceSchema.optional().nullable(),
  // Hierarchy
  parent: import_zod16.z.any().optional().nullable(),
  // ID or Object
  sort: import_zod16.z.coerce.number().default(0),
  // SEO
  seo: import_zod16.z.object({
    title: LocalizedStringSchema.optional(),
    description: LocalizedStringSchema.optional(),
    keywords: import_zod16.z.union([import_zod16.z.string(), import_zod16.z.array(import_zod16.z.string()), LocalizedArraySchema]).optional(),
    image: import_zod16.z.any().optional(),
    ogType: import_zod16.z.string().optional(),
    robots: import_zod16.z.string().optional()
  }).default({}),
  // Display Options
  display: import_zod16.z.object({
    flags: import_zod16.z.array(import_zod16.z.string()).default([]),
    priority: import_zod16.z.coerce.number().default(0),
    showOnHome: import_zod16.z.boolean().default(false)
  }).default({
    flags: [],
    priority: 0,
    showOnHome: false
  }),
  // Relations & Tags
  tags: import_zod16.z.array(import_zod16.z.string()).default([]),
  attributes: import_zod16.z.array(createAttributeValueSchema(t)).default([]),
  // Media
  thumbnail: import_zod16.z.any().optional(),
  gallery: import_zod16.z.array(import_zod16.z.any()).default([]),
  // Metrics
  views: import_zod16.z.coerce.number().default(0),
  // Dates
  createdAt: import_zod16.z.union([import_zod16.z.number(), import_zod16.z.string(), import_zod16.z.date()]).optional(),
  updatedAt: import_zod16.z.union([import_zod16.z.number(), import_zod16.z.string(), import_zod16.z.date()]).optional(),
  publishedAt: import_zod16.z.union([import_zod16.z.number(), import_zod16.z.string(), import_zod16.z.date()]).optional()
}).strip();

// src/cms-schemas/purchaseOrder.ts
var import_zod17 = require("zod");
var createPurchaseOrderSchema = (t) => import_zod17.z.object({
  _id: import_zod17.z.string().optional(),
  supplierId: import_zod17.z.string().min(1, t("error.required")),
  warehouseId: import_zod17.z.string().min(1, t("error.required")),
  items: import_zod17.z.array(import_zod17.z.object({
    itemId: import_zod17.z.string().min(1),
    variantId: import_zod17.z.string().optional(),
    sku: import_zod17.z.string().optional(),
    quantity: import_zod17.z.coerce.number().min(1),
    purchasePrice: import_zod17.z.coerce.number().min(0)
  })).min(1, t("error.one_item_required")).default([]),
  reconcileNote: import_zod17.z.string().optional(),
  totalAmount: import_zod17.z.coerce.number().default(0),
  paidAmount: import_zod17.z.coerce.number().default(0),
  paymentMethod: import_zod17.z.string().optional(),
  bankingDetails: import_zod17.z.object({
    bankName: import_zod17.z.string().optional(),
    number: import_zod17.z.string().optional(),
    owner: import_zod17.z.string().optional(),
    qrCode: import_zod17.z.any().optional()
  }).optional(),
  status: import_zod17.z.enum(["draft", "ordered", "receiving", "pending", "completed", "cancelled"]).default("draft"),
  paymentStatus: import_zod17.z.enum(["unpaid", "paid", "partial", "refunded"]).default("unpaid"),
  expectedDeliveryDate: import_zod17.z.coerce.number().optional(),
  isDeleted: import_zod17.z.boolean().default(false)
});

// src/cms-schemas/quotation.ts
var import_zod18 = require("zod");
var quotationItemInputSchema = (t) => import_zod18.z.object({
  _id: import_zod18.z.string().optional(),
  itemId: import_zod18.z.string().min(1, t("error.required", "Item is required")),
  variantId: import_zod18.z.string().nullable().optional(),
  supplierId: import_zod18.z.string().nullable().optional(),
  itemName: import_zod18.z.string().nullish(),
  sku: import_zod18.z.string().nullish(),
  attributes: import_zod18.z.union([import_zod18.z.record(import_zod18.z.string(), import_zod18.z.any()), import_zod18.z.array(import_zod18.z.any())]).nullish(),
  thumbnail: import_zod18.z.preprocess((value) => {
    if (value === null || value === void 0) return void 0;
    if (typeof value === "string") return value;
    if (typeof value === "object") return value.url || value.secure_url || void 0;
    return void 0;
  }, import_zod18.z.string().optional()),
  uom: import_zod18.z.string().nullish(),
  importPrice: import_zod18.z.coerce.number().min(0).optional(),
  basePrice: import_zod18.z.coerce.number().min(0).optional(),
  quotedPrice: import_zod18.z.coerce.number().min(0).optional(),
  requestedPrice: import_zod18.z.coerce.number().min(0).nullable().optional(),
  quantity: import_zod18.z.coerce.number().min(1, t("error.min_quantity", "Quantity must be at least 1")).default(1),
  note: import_zod18.z.string().nullish()
});
var quotationAddressSchema = () => import_zod18.z.object({
  fullName: import_zod18.z.string().default(""),
  phone: import_zod18.z.string().default(""),
  street: import_zod18.z.string().default(""),
  ward: import_zod18.z.string().default(""),
  district: import_zod18.z.string().default(""),
  city: import_zod18.z.string().default(""),
  country: import_zod18.z.string().default("Vietnam")
}).optional();
var createAdminQuotationSchema = (t) => import_zod18.z.object({
  customerId: import_zod18.z.string().min(1, t("error.required", "Customer is required")),
  assignedStaffId: import_zod18.z.string().nullable().optional(),
  warehouseId: import_zod18.z.string().nullable().optional(),
  validUntil: import_zod18.z.coerce.number().nullable().optional(),
  items: import_zod18.z.array(quotationItemInputSchema(t)).min(1, t("error.one_item_required", "At least one item is required")),
  discountAmount: import_zod18.z.coerce.number().min(0).default(0),
  shippingFee: import_zod18.z.coerce.number().min(0).default(0),
  shippingAddress: quotationAddressSchema(),
  customerNote: import_zod18.z.string().optional().default(""),
  adminNote: import_zod18.z.string().optional().default(""),
  internalNote: import_zod18.z.string().optional().default(""),
  action: import_zod18.z.enum(["draft", "send_quote", "confirm"]).optional().default("draft")
});
var updateAdminQuotationSchema = (t) => import_zod18.z.object({
  customerId: import_zod18.z.string().optional(),
  assignedStaffId: import_zod18.z.string().nullable().optional(),
  warehouseId: import_zod18.z.string().nullable().optional(),
  validUntil: import_zod18.z.coerce.number().nullable().optional(),
  items: import_zod18.z.array(quotationItemInputSchema(t)).optional(),
  discountAmount: import_zod18.z.coerce.number().min(0).optional(),
  shippingFee: import_zod18.z.coerce.number().min(0).optional(),
  shippingAddress: quotationAddressSchema(),
  customerNote: import_zod18.z.string().optional(),
  adminNote: import_zod18.z.string().optional(),
  internalNote: import_zod18.z.string().optional(),
  action: import_zod18.z.enum(["save", "send_quote", "confirm", "reject", "cancel"]).optional()
});
var createCustomerQuotationSchema = (t) => import_zod18.z.object({
  warehouseId: import_zod18.z.string().nullable().optional(),
  items: import_zod18.z.array(import_zod18.z.object({
    itemId: import_zod18.z.string().min(1, t("error.required", "Item is required")),
    variantId: import_zod18.z.string().nullable().optional(),
    quantity: import_zod18.z.coerce.number().min(1).default(1),
    requestedPrice: import_zod18.z.coerce.number().min(0).nullable().optional(),
    note: import_zod18.z.string().optional()
  })).min(1, t("error.one_item_required", "At least one item is required")),
  shippingAddress: quotationAddressSchema(),
  customerNote: import_zod18.z.string().optional().default(""),
  action: import_zod18.z.enum(["draft", "submit"]).optional().default("submit")
});
var updateCustomerQuotationSchema = (t) => import_zod18.z.object({
  items: import_zod18.z.array(import_zod18.z.object({
    _id: import_zod18.z.string().optional(),
    itemId: import_zod18.z.string().min(1),
    variantId: import_zod18.z.string().nullable().optional(),
    quantity: import_zod18.z.coerce.number().min(1).default(1),
    requestedPrice: import_zod18.z.coerce.number().min(0).nullable().optional(),
    note: import_zod18.z.string().optional()
  })).optional(),
  shippingAddress: quotationAddressSchema(),
  customerNote: import_zod18.z.string().optional(),
  action: import_zod18.z.enum(["draft", "submit", "request_revision", "confirm", "cancel"]).optional()
});

// src/cms-schemas/role.ts
var import_zod19 = require("zod");
var createRoleSchema = (t) => import_zod19.z.object({
  _id: import_zod19.z.string().optional(),
  code: import_zod19.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).trim().toUpperCase(),
  title: import_zod19.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).trim(),
  description: import_zod19.z.string().max(255, t("error.max_chars", { max: 255 })).optional().default(""),
  color: import_zod19.z.string().default("#3b82f6"),
  icon: import_zod19.z.string().default("i-lucide-shield"),
  allowedRoutes: import_zod19.z.array(import_zod19.z.string()).default([]),
  types: import_zod19.z.array(import_zod19.z.string()).default([]),
  sort: import_zod19.z.number().default(0),
  isDefault: import_zod19.z.boolean().default(false),
  isDeleted: import_zod19.z.boolean().default(false),
  createdAt: import_zod19.z.number().optional(),
  updatedAt: import_zod19.z.number().optional()
});

// src/cms-schemas/supplier.ts
var import_zod20 = require("zod");
var createSupplierSchema = (t, opts) => import_zod20.z.object({
  title: import_zod20.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: opts?.checkCode ? import_zod20.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).refine(async (val) => {
    const exists = await opts.checkCode(val);
    return !exists;
  }, { message: t("error.exist_code") }) : import_zod20.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  contactPerson: import_zod20.z.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  email: import_zod20.z.string().email().optional().or(import_zod20.z.literal("")),
  phone: import_zod20.z.string().max(15, t("error.max_chars", { max: 15 })).optional(),
  address: import_zod20.z.string().max(255, t("error.max_chars", { max: 255 })).optional(),
  description: import_zod20.z.string().max(500, t("error.max_chars", { max: 500 })).optional(),
  avatar: import_zod20.z.any().optional(),
  rating: import_zod20.z.number().min(0).max(5).default(0).optional(),
  status: import_zod20.z.enum(["active", "inactive"]).default("active"),
  itemsSupplied: import_zod20.z.array(
    import_zod20.z.union([
      import_zod20.z.string(),
      import_zod20.z.object({ _id: import_zod20.z.string() }).passthrough()
    ])
  ).default([]),
  sort: import_zod20.z.number().default(0),
  isDeleted: import_zod20.z.boolean().default(false)
});

// src/cms-schemas/systemConfig.ts
var import_zod21 = require("zod");
var createSystemConfigSchema = (t) => import_zod21.z.object({
  key: import_zod21.z.string().min(1, t("error.required")),
  value: import_zod21.z.any(),
  type: import_zod21.z.enum(["string", "number", "boolean", "json"]).default("string"),
  isPublic: import_zod21.z.boolean().default(false),
  description: import_zod21.z.string().optional(),
  group: import_zod21.z.string().default("general")
});

// src/cms-schemas/systemRoute.ts
var import_zod22 = require("zod");
var createSystemRouteSchema = (t) => import_zod22.z.object({
  path: import_zod22.z.string().min(1, t("error.required")).max(255, t("error.max_chars", { max: 255 })),
  name: import_zod22.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  label: import_zod22.z.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  icon: import_zod22.z.string().optional(),
  permissions: import_zod22.z.array(import_zod22.z.string()).default([]),
  sort: import_zod22.z.coerce.number().default(0),
  isVisible: import_zod22.z.boolean().default(true),
  parent: import_zod22.z.string().optional(),
  isDeleted: import_zod22.z.boolean().default(false)
});

// src/cms-schemas/warehouse.ts
var import_zod23 = require("zod");
var createWarehouseSchema = (t) => import_zod23.z.object({
  title: import_zod23.z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: import_zod23.z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  address: import_zod23.z.string().max(255, t("error.max_chars", { max: 255 })).optional(),
  avatar: import_zod23.z.any().optional(),
  manager: import_zod23.z.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  managerId: import_zod23.z.union([
    import_zod23.z.string(),
    import_zod23.z.object({ _id: import_zod23.z.string() }).passthrough()
  ]).optional().nullable(),
  phone: import_zod23.z.string().max(15, t("error.max_chars", { max: 15 })).optional(),
  description: import_zod23.z.string().max(500, t("error.max_chars", { max: 500 })).optional(),
  status: import_zod23.z.enum(["active", "inactive"]).default("active"),
  sort: import_zod23.z.number().default(0),
  isDeleted: import_zod23.z.boolean().default(false)
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AuthorSnapshotSchema,
  FileAttachSchema,
  ImageSchema,
  KeywordScope,
  KeywordType,
  LocalizedArraySchema,
  LocalizedStringSchema,
  MenuPermissionType,
  MenuSettingsSchema,
  Model3DAnnotationSchema,
  Model3DSchema,
  PageStatus,
  PushSubscriptionSchema,
  SourceSchema,
  TagSchema,
  broadcastNotificationSchema,
  createAddressSchema,
  createAdminQuotationSchema,
  createAttendanceSchema,
  createAttributeSchema,
  createAttributeValueSchema,
  createBankAccountSchema,
  createConnectSchema,
  createContentCategorySchema,
  createCustomerQuotationSchema,
  createCustomerSchema,
  createCustomerSegmentSchema,
  createHistorySchema,
  createInventorySchema,
  createItemCategorySchema,
  createKeywordSchema,
  createLocalizedStringSchema,
  createMediaSchema,
  createMenuItemSchema,
  createMenuSchema,
  createOptionSchema,
  createPageSchema,
  createPayrollSchema,
  createProfileSchema,
  createPurchaseOrderSchema,
  createRequiredLocalizedStringSchema,
  createRoleSchema,
  createSalaryConfigSchema,
  createSocialLinkSchema,
  createStaffProfileSchema,
  createSupplierSchema,
  createSystemConfigSchema,
  createSystemRouteSchema,
  createWarehouseSchema,
  quotationAddressSchema,
  quotationItemInputSchema,
  stockAdjustmentSchema,
  updateAdminQuotationSchema,
  updateCustomerQuotationSchema
});
//# sourceMappingURL=cms-schemas.cjs.map