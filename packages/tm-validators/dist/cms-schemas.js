// src/cms-schemas/common.ts
import { z } from "zod";
var LocalizedStringSchema = z.record(z.string(), z.string()).default({});
var TagSchema = z.union([
  z.string(),
  z.object({
    title: z.string(),
    slug: z.string()
  })
]);
var createAddressSchema = (t) => z.object({
  title: z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  recipientName: z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  phone: z.string().min(1, t("error.required")).max(20, t("error.max_chars", { max: 20 })),
  street: z.string().min(1, t("error.required")).max(255, t("error.max_chars", { max: 255 })),
  ward: z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z.literal("")),
  // district: z.string().max(100, t('error.max_chars', { max: 100 })).optional().or(z.literal('')),
  city: z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  country: z.string().max(100, t("error.max_chars", { max: 100 })).default("Vietnam"),
  isDefault: z.boolean().default(false),
  sort: z.number().default(0)
});
var createSocialLinkSchema = (t) => z.object({
  platform: z.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  url: z.string().url(t("error.invalid_url")).min(1, t("error.required")).max(255, t("error.max_chars", { max: 255 })),
  icon: z.string().optional(),
  color: z.string().optional(),
  sort: z.number().default(0),
  showInFloat: z.boolean().optional().default(false)
});
var FileAttachSchema = z.object({
  public_id: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  thumbnail_url: z.string().nullable().optional(),
  format: z.string().nullable().optional(),
  bytes: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  created_at: z.number().optional()
});
var ImageSchema = z.union([z.string(), FileAttachSchema, z.null()]).optional();
var Model3DAnnotationSchema = z.object({
  id: z.string().optional(),
  label: z.string().default(""),
  description: z.string().optional().default(""),
  position: z.tuple([z.number(), z.number(), z.number()])
});
var Model3DSchema = z.object({
  url: z.string().default(""),
  format: z.enum(["glb", "gltf"]).default("glb"),
  poster: z.string().optional().nullable(),
  autoRotate: z.boolean().default(true),
  exposure: z.coerce.number().min(0.1).max(5).default(1),
  scale: z.coerce.number().min(0.1).max(10).default(1),
  backgroundColor: z.string().optional().nullable(),
  annotations: z.array(Model3DAnnotationSchema).default([])
}).nullable().optional();
var createBankAccountSchema = (t) => z.object({
  bankName: z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z.literal("")),
  number: z.string().max(50, t("error.max_chars", { max: 50 })).optional().or(z.literal("")),
  owner: z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z.literal("")),
  qrCode: ImageSchema,
  isActive: z.boolean().default(true),
  isDefault: z.boolean().default(false),
  sort: z.number().default(0)
});
var createProfileSchema = (t) => z.object({
  fullName: z.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  phone: z.string().max(20, t("error.max_chars", { max: 20 })).optional().or(z.literal("")),
  avatar: ImageSchema,
  gender: z.enum(["male", "female", "other"]).optional(),
  birthday: z.coerce.number().optional(),
  address: z.string().max(255, t("error.max_chars", { max: 255 })).optional().or(z.literal("")),
  bio: z.string().max(500, t("error.max_chars", { max: 500 })).optional().or(z.literal("")),
  city: z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z.literal("")),
  country: z.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z.literal("")),
  social: z.array(createSocialLinkSchema(t)).optional(),
  bankAccounts: z.array(createBankAccountSchema(t)).optional()
});
var createRequiredLocalizedStringSchema = (t, max) => z.record(z.string(), z.string()).superRefine((data, ctx) => {
  if (!Object.values(data).some((val) => val && val.trim().length > 0)) {
    Object.keys(data).forEach((key) => {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("error.required"),
        path: [key]
      });
    });
    if (Object.keys(data).length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("error.required")
      });
    }
  }
  if (max) {
    Object.entries(data).forEach(([key, val]) => {
      if (val && val.length > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("error.max_chars", { max }),
          path: [key]
        });
      }
    });
  }
}).default({});
var LocalizedArraySchema = z.record(z.string(), z.array(z.string())).default({});
var createLocalizedStringSchema = (t, max) => z.record(z.string(), z.string()).superRefine((data, ctx) => {
  if (max) {
    Object.entries(data).forEach(([key, val]) => {
      if (val && val.length > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("error.max_chars", { max }),
          path: [key]
        });
      }
    });
  }
}).default({});
var AuthorSnapshotSchema = z.object({
  userId: z.string(),
  name: z.string(),
  avatar: z.string().optional().nullable(),
  url: z.string().optional().nullable()
});
var SourceSchema = z.object({
  name: z.string(),
  url: z.string().optional(),
  license: z.string().optional()
});
var PushSubscriptionSchema = z.object({
  endpoint: z.string().optional(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string()
  }).optional(),
  fcmToken: z.string().optional(),
  deviceType: z.string().optional(),
  createdAt: z.number().optional()
});

// src/cms-schemas/attribute.ts
import { z as z2 } from "zod";
var createAttributeSchema = (t) => z2.object({
  _id: z2.string().optional(),
  title: z2.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  slug: z2.string().optional(),
  type: z2.string().default("content"),
  // z.enum(AttributeType).default('content'),
  values: z2.array(z2.string().max(100, t("error.max_chars", { max: 100 }))).default([]).refine((vals) => vals.some((v) => v.trim() !== ""), t("error.required")),
  sort: z2.number().default(0),
  isDeleted: z2.boolean().default(false)
});
var createAttributeValueSchema = (t) => z2.object({
  k: z2.string(),
  v: z2.string(),
  g: z2.string().optional()
});

// src/cms-schemas/connect.ts
import { z as z3 } from "zod";
var createConnectSchema = (t) => z3.object({
  title: z3.string().min(1, t("error.required")),
  key: z3.string().min(1, t("error.required")),
  provider: z3.string().min(1, t("error.required")),
  clientID: z3.string().optional().nullable(),
  credentials: z3.record(z3.string(), z3.any()).optional().nullable(),
  authUri: z3.string().optional().nullable(),
  redirectUris: z3.array(z3.string()).default([]),
  profile: z3.record(z3.string(), z3.any()).optional().nullable(),
  config: z3.record(z3.string(), z3.any()).optional().nullable(),
  sort: z3.coerce.number().default(0)
});

// src/cms-schemas/contentCategory.ts
import { z as z4 } from "zod";
var createContentCategorySchema = (t) => z4.object({
  _id: z4.string().optional(),
  title: createRequiredLocalizedStringSchema(t, 200),
  description: createLocalizedStringSchema(t, 500),
  slug: createLocalizedStringSchema(t, 255),
  fullPath: LocalizedStringSchema.optional(),
  tenantId: z4.string().default("default"),
  // Media
  image: z4.any().optional(),
  banner: z4.any().optional(),
  thumbnail: z4.any().optional(),
  gallery: z4.array(z4.any()).default([]),
  // Hierarchy
  pid: z4.string().optional().nullable(),
  sort: z4.coerce.number().default(0),
  type: z4.string().default("post"),
  // 'post', 'page', etc.
  attributes: z4.array(createAttributeValueSchema(t)).default([]),
  tags: z4.array(TagSchema).optional().default([]),
  // SEO
  seo: z4.object({
    title: LocalizedStringSchema.optional(),
    description: LocalizedStringSchema.optional(),
    keywords: LocalizedArraySchema.optional(),
    image: z4.any().optional(),
    ogType: z4.string().optional(),
    robots: z4.string().optional()
  }).optional(),
  // System
  isDeleted: z4.boolean().default(false),
  createdAt: z4.coerce.number().optional(),
  updatedAt: z4.coerce.number().optional()
});

// src/cms-schemas/customer.ts
import { z as z5 } from "zod";
var createCustomerSchema = (t) => z5.object({
  _id: z5.string().optional(),
  code: z5.string().optional(),
  // Often generated on backend
  // Profile / Auth Fields (mapped to User in backend)
  email: z5.string().min(1, t("error.required")).max(150, t("error.max_chars", { max: 150 })).email(t("error.invalid_email")),
  fullName: z5.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  phone: z5.string().max(15, t("error.max_chars", { max: 15 })).optional().or(z5.literal("")),
  gender: z5.enum(["male", "female", "other"]).default("other"),
  birthday: z5.coerce.number().optional(),
  avatar: z5.any().optional(),
  bio: z5.string().max(500, t("error.max_chars", { max: 500 })).optional().or(z5.literal("")),
  address: z5.string().max(255, t("error.max_chars", { max: 255 })).optional().or(z5.literal("")),
  city: z5.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z5.literal("")),
  country: z5.string().max(100, t("error.max_chars", { max: 100 })).default("Vietnam"),
  // eCommerce / Customer Fields
  customerSegment: z5.string().nullable().optional(),
  loyaltyPoints: z5.coerce.number().default(0),
  addresses: z5.array(createAddressSchema(t)).default([]),
  bankAccounts: z5.array(z5.any()).optional(),
  social: z5.array(z5.any()).optional(),
  // Status
  userId: z5.string().nullable().optional(),
  isActive: z5.boolean().default(true),
  note: z5.string().max(500, t("error.max_chars", { max: 500 })).optional().or(z5.literal(""))
});

// src/cms-schemas/customerSegment.ts
import { z as z6 } from "zod";
var createCustomerSegmentSchema = (t) => z6.object({
  _id: z6.string().optional(),
  title: z6.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: z6.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).toUpperCase(),
  description: z6.string().max(255, t("error.max_chars", { max: 255 })).optional().nullable(),
  defaultDiscountPercent: z6.coerce.number().default(0),
  freeShipping: z6.boolean().default(false),
  thumbnail: z6.any().optional().nullable(),
  gallery: z6.array(z6.any()).default([]),
  autoJoinCriteria: z6.object({
    minSpent: z6.coerce.number().default(0),
    minOrders: z6.coerce.number().default(0)
  }).default({
    minSpent: 0,
    minOrders: 0
  }),
  sort: z6.number().default(0)
});

// src/cms-schemas/history.ts
import { z as z7 } from "zod";
var createHistorySchema = (t) => z7.object({
  _id: z7.string().optional(),
  docId: z7.string().min(1, t("error.required")),
  modelName: z7.string().min(1, t("error.required")),
  appName: z7.string().min(1, t("error.required")),
  ip: z7.string().optional(),
  by: z7.object({
    _id: z7.string().min(1, t("error.required")),
    name: z7.string().optional(),
    username: z7.string().optional(),
    avatar: z7.string().optional()
  }),
  at: z7.number(),
  action: z7.string().min(1, t("error.required")),
  changes: z7.any().optional()
});

// src/cms-schemas/hr.ts
import { z as z8 } from "zod";
var createStaffProfileSchema = (t) => z8.object({
  userId: z8.string().min(1, t("error.required")),
  positionCode: z8.string().min(1, t("error.required")),
  jobDescription: z8.string().optional(),
  workStatus: z8.enum(["probation", "official", "resigned"]).default("probation")
});
var createSalaryConfigSchema = (t) => z8.object({
  userId: z8.string().min(1, t("error.required")),
  baseSalary: z8.number().min(0, t("error.invalid_amount")),
  allowances: z8.array(z8.object({
    title: z8.string().min(1, t("error.required")),
    amount: z8.number().min(0, t("error.invalid_amount"))
  })).default([]),
  effectiveDate: z8.number().default(() => Date.now())
});
var createAttendanceSchema = (t) => z8.object({
  userId: z8.string().min(1, t("error.required")),
  date: z8.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("error.invalid_date")),
  checkIn: z8.number().optional(),
  checkOut: z8.number().optional(),
  status: z8.enum(["present", "late", "leave"]).default("present"),
  warehouseId: z8.string().optional()
});
var createPayrollSchema = (t) => z8.object({
  userId: z8.string().min(1, t("error.required")),
  month: z8.number().min(1).max(12),
  year: z8.number().min(2e3),
  totalWorkDays: z8.number().min(0).default(0),
  calculatedSalary: z8.number().min(0),
  status: z8.enum(["pending", "paid"]).default("pending")
});

// src/cms-schemas/inventory.ts
import { z as z9 } from "zod";
var createInventorySchema = (t) => z9.object({
  _id: z9.string().optional(),
  itemId: z9.string().min(1, t("error.required")),
  variantId: z9.string().optional(),
  warehouseId: z9.string().min(1, t("error.required")),
  sku: z9.string().optional(),
  quantityOnHand: z9.coerce.number().default(0),
  quantityReserved: z9.coerce.number().default(0),
  binLocation: z9.string().max(50, t("error.max_chars", { max: 50 })).optional().or(z9.literal("")),
  lowStockThreshold: z9.coerce.number().default(0)
});
var stockAdjustmentSchema = (t) => z9.object({
  type: z9.enum(["import", "export", "transfer", "adjustment", "damaged", "return_order"]).optional(),
  warehouse: z9.string().min(1, t("error.required")),
  toWarehouse: z9.string().optional(),
  items: z9.array(z9.object({
    item: z9.string().min(1, t("error.required")),
    variant: z9.string().optional().nullable(),
    quantity: z9.coerce.number(t("error.invalid_number")).min(1, t("error.required")),
    unitCost: z9.coerce.number(t("error.invalid_number")).min(0).default(0),
    imeiCodes: z9.array(z9.string()).optional()
  })).min(1, t("error.required")),
  note: z9.string().max(500, t("error.max_chars", { max: 500 })).optional().or(z9.literal("")),
  reference: z9.string().max(100, t("error.max_chars", { max: 100 })).optional().or(z9.literal(""))
}).refine((data) => {
  if (data.type === "transfer" && !data.toWarehouse) return false;
  if (data.type === "transfer" && data.warehouse === data.toWarehouse) return false;
  return true;
}, {
  message: "Invalid destination warehouse",
  path: ["toWarehouse"]
});

// src/cms-schemas/ItemCategory.ts
import { z as z10 } from "zod";
var createItemCategorySchema = (t) => z10.object({
  _id: z10.string().optional(),
  title: createRequiredLocalizedStringSchema(t),
  slug: LocalizedStringSchema.optional(),
  fullPath: LocalizedStringSchema.optional(),
  tenantId: z10.string().default("default"),
  description: LocalizedStringSchema.optional(),
  // Media
  banner: z10.any().optional(),
  thumbnail: z10.any().optional(),
  gallery: z10.array(z10.any()).default([]),
  // Hierarchy
  pid: z10.string().optional().nullable(),
  // Can be string ID or object
  sort: z10.coerce.number().default(0),
  // Relations
  attributes: z10.array(createAttributeValueSchema(t)).default([]),
  tags: z10.array(TagSchema).optional().default([]),
  // SEO
  seo: z10.object({
    title: LocalizedStringSchema.optional(),
    description: LocalizedStringSchema.optional(),
    keywords: z10.union([z10.string(), z10.array(z10.string()), LocalizedArraySchema]).optional(),
    // Sometimes comes as string, sometimes array or object
    image: z10.any().optional(),
    ogType: z10.string().optional(),
    robots: z10.string().optional()
  }).optional(),
  // System
  isDeleted: z10.boolean().default(false),
  createdAt: z10.coerce.number().optional(),
  updatedAt: z10.coerce.number().optional()
});

// src/cms-schemas/keyword.ts
import { z as z11 } from "zod";
var KeywordType = ["tag", "keyword", "hashtag"];
var KeywordScope = ["item", "content", "share"];
var createKeywordSchema = (t) => z11.object({
  _id: z11.string().optional(),
  title: z11.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  slug: z11.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  type: z11.enum(KeywordType).default("tag"),
  scope: z11.enum(KeywordScope).default("share"),
  description: z11.string().max(500, t("error.max_chars", { max: 500 })).optional(),
  color: z11.string().default("#3B82F6"),
  count: z11.coerce.number().default(0),
  isDeleted: z11.boolean().default(false)
});

// src/cms-schemas/media.ts
import { z as z12 } from "zod";
var createMediaSchema = (t) => z12.object({
  filename: z12.string().min(1, t("error.required")),
  path: z12.string().min(1, t("error.required")),
  mimetype: z12.string().min(1, t("error.required")),
  size: z12.coerce.number(),
  type: z12.enum(["image", "video", "document", "other"]).default("other"),
  ownerId: z12.string(),
  metadata: z12.object({
    width: z12.coerce.number().optional(),
    height: z12.coerce.number().optional(),
    duration: z12.coerce.number().optional()
  }).optional(),
  isPublic: z12.boolean().default(false),
  isDeleted: z12.boolean().default(false)
});

// src/cms-schemas/menu.ts
import { z as z13 } from "zod";
var MenuPermissionType = ["public", "guest", "auth", "auth_roles"];
var MenuSettingsSchema = z13.object({
  autoAddPages: z13.boolean().default(false),
  showTitle: z13.boolean().default(false),
  defaultVisible: z13.boolean().default(true),
  permissionType: z13.enum(MenuPermissionType).default("public"),
  defaultRoles: z13.array(z13.string()).default([])
});
var createMenuSchema = (t) => z13.object({
  _id: z13.string().optional(),
  title: createRequiredLocalizedStringSchema(t),
  slug: LocalizedStringSchema.optional(),
  position: z13.string().min(1, t("error.required")),
  isActive: z13.boolean().default(true),
  sort: z13.coerce.number().default(0),
  isDeleted: z13.boolean().default(false),
  settings: MenuSettingsSchema.default({
    autoAddPages: false,
    showTitle: false,
    defaultVisible: true,
    permissionType: "public",
    defaultRoles: []
  }),
  items: z13.array(z13.any()).optional()
  // Types for items can be complex, using any for now or specific MenuItemSchema later
});
var createMenuItemSchema = (t) => z13.object({
  _id: z13.string().optional(),
  menu: z13.string().optional(),
  pid: z13.string().nullable().optional(),
  // Parent ID
  title: createRequiredLocalizedStringSchema(t),
  type: z13.string().default("url"),
  url: LocalizedStringSchema.optional(),
  refId: z13.string().nullable().optional(),
  tags: z13.array(z13.string()).optional(),
  target: z13.string().default("_self"),
  icon: z13.string().optional(),
  cssClass: z13.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  sort: z13.coerce.number().default(0),
  isVisible: z13.boolean().default(true),
  permission: z13.object({
    type: z13.enum(MenuPermissionType).default("public"),
    roles: z13.array(z13.string()).default([])
  }).default({ type: "public", roles: [] })
});

// src/cms-schemas/notification.ts
import { z as z14 } from "zod";
var broadcastNotificationSchema = (t) => z14.object({
  title: z14.string().min(1, t("error.required")).max(150, t("error.max_chars", { max: 150 })),
  message: z14.string().min(1, t("error.required")).max(1e3, t("error.max_chars", { max: 1e3 })),
  type: z14.string().default("system"),
  priority: z14.enum(["low", "normal", "high"]).default("normal"),
  actionUrl: z14.string().max(255, t("error.max_chars", { max: 255 })).optional().or(z14.literal("")),
  recipientType: z14.enum(["all", "role", "users"]).default("all"),
  roles: z14.array(z14.string()).optional(),
  userIds: z14.string().optional(),
  excludeUserIds: z14.string().optional(),
  data: z14.any().optional(),
  correlationId: z14.string().optional(),
  expiresAt: z14.number().optional()
}).superRefine((data, ctx) => {
  if (data.recipientType === "role" && (!data.roles || data.roles.length === 0)) {
    ctx.addIssue({
      code: z14.ZodIssueCode.custom,
      message: t("error.required"),
      path: ["roles"]
    });
  }
  if (data.recipientType === "users" && !data.userIds) {
    ctx.addIssue({
      code: z14.ZodIssueCode.custom,
      message: t("error.required"),
      path: ["userIds"]
    });
  }
});

// src/cms-schemas/option.ts
import { z as z15 } from "zod";
var createOptionSchema = (t) => z15.object({
  title: z15.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: z15.string().max(50, t("error.max_chars", { max: 50 })).optional(),
  ui_type: z15.enum(["text", "color", "image", "dropdown", "radio", "checkbox"]).default("text"),
  values: z15.array(z15.object({
    label: z15.string().min(1, t("error.required")),
    value: z15.string().min(1, t("error.required")),
    meta: z15.string().optional()
  })).default([])
});

// src/cms-schemas/page.ts
import { z as z16 } from "zod";
var PageStatus = ["draft", "published", "scheduled", "archived"];
var createPageSchema = (t) => z16.object({
  _id: z16.string().optional(),
  // Localized Fields
  title: createRequiredLocalizedStringSchema(t, 255),
  slug: createLocalizedStringSchema(t, 255),
  fullPath: LocalizedStringSchema.optional(),
  tenantId: z16.string().default("default"),
  content: createLocalizedStringSchema(t),
  excerpt: createLocalizedStringSchema(t, 500),
  // System
  type: z16.literal("page").default("page"),
  status: z16.enum(PageStatus).default("draft"),
  template: z16.string().default("default"),
  author: AuthorSnapshotSchema.optional(),
  source: SourceSchema.optional().nullable(),
  // Hierarchy
  parent: z16.any().optional().nullable(),
  // ID or Object
  sort: z16.coerce.number().default(0),
  // SEO
  seo: z16.object({
    title: LocalizedStringSchema.optional(),
    description: LocalizedStringSchema.optional(),
    keywords: z16.union([z16.string(), z16.array(z16.string()), LocalizedArraySchema]).optional(),
    image: z16.any().optional(),
    ogType: z16.string().optional(),
    robots: z16.string().optional()
  }).default({}),
  // Display Options
  display: z16.object({
    flags: z16.array(z16.string()).default([]),
    priority: z16.coerce.number().default(0),
    showOnHome: z16.boolean().default(false)
  }).default({
    flags: [],
    priority: 0,
    showOnHome: false
  }),
  // Relations & Tags
  tags: z16.array(z16.string()).default([]),
  attributes: z16.array(createAttributeValueSchema(t)).default([]),
  // Media
  thumbnail: z16.any().optional(),
  gallery: z16.array(z16.any()).default([]),
  // Metrics
  views: z16.coerce.number().default(0),
  // Dates
  createdAt: z16.union([z16.number(), z16.string(), z16.date()]).optional(),
  updatedAt: z16.union([z16.number(), z16.string(), z16.date()]).optional(),
  publishedAt: z16.union([z16.number(), z16.string(), z16.date()]).optional()
}).strip();

// src/cms-schemas/purchaseOrder.ts
import { z as z17 } from "zod";
var createPurchaseOrderSchema = (t) => z17.object({
  _id: z17.string().optional(),
  supplierId: z17.string().min(1, t("error.required")),
  warehouseId: z17.string().min(1, t("error.required")),
  items: z17.array(z17.object({
    itemId: z17.string().min(1),
    variantId: z17.string().optional(),
    sku: z17.string().optional(),
    quantity: z17.coerce.number().min(1),
    purchasePrice: z17.coerce.number().min(0)
  })).min(1, t("error.one_item_required")).default([]),
  reconcileNote: z17.string().optional(),
  totalAmount: z17.coerce.number().default(0),
  paidAmount: z17.coerce.number().default(0),
  paymentMethod: z17.string().optional(),
  bankingDetails: z17.object({
    bankName: z17.string().optional(),
    number: z17.string().optional(),
    owner: z17.string().optional(),
    qrCode: z17.any().optional()
  }).optional(),
  status: z17.enum(["draft", "ordered", "receiving", "pending", "completed", "cancelled"]).default("draft"),
  paymentStatus: z17.enum(["unpaid", "paid", "partial", "refunded"]).default("unpaid"),
  expectedDeliveryDate: z17.coerce.number().optional(),
  isDeleted: z17.boolean().default(false)
});

// src/cms-schemas/quotation.ts
import { z as z18 } from "zod";
var quotationItemInputSchema = (t) => z18.object({
  _id: z18.string().optional(),
  itemId: z18.string().min(1, t("error.required", "Item is required")),
  variantId: z18.string().nullable().optional(),
  supplierId: z18.string().nullable().optional(),
  itemName: z18.string().nullish(),
  sku: z18.string().nullish(),
  attributes: z18.union([z18.record(z18.string(), z18.any()), z18.array(z18.any())]).nullish(),
  thumbnail: z18.preprocess((value) => {
    if (value === null || value === void 0) return void 0;
    if (typeof value === "string") return value;
    if (typeof value === "object") return value.url || value.secure_url || void 0;
    return void 0;
  }, z18.string().optional()),
  uom: z18.string().nullish(),
  importPrice: z18.coerce.number().min(0).optional(),
  basePrice: z18.coerce.number().min(0).optional(),
  quotedPrice: z18.coerce.number().min(0).optional(),
  requestedPrice: z18.coerce.number().min(0).nullable().optional(),
  quantity: z18.coerce.number().min(1, t("error.min_quantity", "Quantity must be at least 1")).default(1),
  note: z18.string().nullish()
});
var quotationAddressSchema = () => z18.object({
  fullName: z18.string().default(""),
  phone: z18.string().default(""),
  street: z18.string().default(""),
  ward: z18.string().default(""),
  district: z18.string().default(""),
  city: z18.string().default(""),
  country: z18.string().default("Vietnam")
}).optional();
var createAdminQuotationSchema = (t) => z18.object({
  customerId: z18.string().min(1, t("error.required", "Customer is required")),
  assignedStaffId: z18.string().nullable().optional(),
  warehouseId: z18.string().nullable().optional(),
  validUntil: z18.coerce.number().nullable().optional(),
  items: z18.array(quotationItemInputSchema(t)).min(1, t("error.one_item_required", "At least one item is required")),
  discountAmount: z18.coerce.number().min(0).default(0),
  shippingFee: z18.coerce.number().min(0).default(0),
  shippingAddress: quotationAddressSchema(),
  customerNote: z18.string().optional().default(""),
  adminNote: z18.string().optional().default(""),
  internalNote: z18.string().optional().default(""),
  action: z18.enum(["draft", "send_quote", "confirm"]).optional().default("draft")
});
var updateAdminQuotationSchema = (t) => z18.object({
  customerId: z18.string().optional(),
  assignedStaffId: z18.string().nullable().optional(),
  warehouseId: z18.string().nullable().optional(),
  validUntil: z18.coerce.number().nullable().optional(),
  items: z18.array(quotationItemInputSchema(t)).optional(),
  discountAmount: z18.coerce.number().min(0).optional(),
  shippingFee: z18.coerce.number().min(0).optional(),
  shippingAddress: quotationAddressSchema(),
  customerNote: z18.string().optional(),
  adminNote: z18.string().optional(),
  internalNote: z18.string().optional(),
  action: z18.enum(["save", "send_quote", "confirm", "reject", "cancel"]).optional()
});
var createCustomerQuotationSchema = (t) => z18.object({
  warehouseId: z18.string().nullable().optional(),
  items: z18.array(z18.object({
    itemId: z18.string().min(1, t("error.required", "Item is required")),
    variantId: z18.string().nullable().optional(),
    quantity: z18.coerce.number().min(1).default(1),
    requestedPrice: z18.coerce.number().min(0).nullable().optional(),
    note: z18.string().optional()
  })).min(1, t("error.one_item_required", "At least one item is required")),
  shippingAddress: quotationAddressSchema(),
  customerNote: z18.string().optional().default(""),
  action: z18.enum(["draft", "submit"]).optional().default("submit")
});
var updateCustomerQuotationSchema = (t) => z18.object({
  items: z18.array(z18.object({
    _id: z18.string().optional(),
    itemId: z18.string().min(1),
    variantId: z18.string().nullable().optional(),
    quantity: z18.coerce.number().min(1).default(1),
    requestedPrice: z18.coerce.number().min(0).nullable().optional(),
    note: z18.string().optional()
  })).optional(),
  shippingAddress: quotationAddressSchema(),
  customerNote: z18.string().optional(),
  action: z18.enum(["draft", "submit", "request_revision", "confirm", "cancel"]).optional()
});

// src/cms-schemas/role.ts
import { z as z19 } from "zod";
var createRoleSchema = (t) => z19.object({
  _id: z19.string().optional(),
  code: z19.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).trim().toUpperCase(),
  title: z19.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).trim(),
  description: z19.string().max(255, t("error.max_chars", { max: 255 })).optional().default(""),
  color: z19.string().default("#3b82f6"),
  icon: z19.string().default("i-lucide-shield"),
  allowedRoutes: z19.array(z19.string()).default([]),
  types: z19.array(z19.string()).default([]),
  sort: z19.number().default(0),
  isDefault: z19.boolean().default(false),
  isDeleted: z19.boolean().default(false),
  createdAt: z19.number().optional(),
  updatedAt: z19.number().optional()
});

// src/cms-schemas/supplier.ts
import { z as z20 } from "zod";
var createSupplierSchema = (t, opts) => z20.object({
  title: z20.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: opts?.checkCode ? z20.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })).refine(async (val) => {
    const exists = await opts.checkCode(val);
    return !exists;
  }, { message: t("error.exist_code") }) : z20.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  contactPerson: z20.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  email: z20.string().email().optional().or(z20.literal("")),
  phone: z20.string().max(15, t("error.max_chars", { max: 15 })).optional(),
  address: z20.string().max(255, t("error.max_chars", { max: 255 })).optional(),
  description: z20.string().max(500, t("error.max_chars", { max: 500 })).optional(),
  avatar: z20.any().optional(),
  rating: z20.number().min(0).max(5).default(0).optional(),
  status: z20.enum(["active", "inactive"]).default("active"),
  itemsSupplied: z20.array(
    z20.union([
      z20.string(),
      z20.object({ _id: z20.string() }).passthrough()
    ])
  ).default([]),
  sort: z20.number().default(0),
  isDeleted: z20.boolean().default(false)
});

// src/cms-schemas/systemConfig.ts
import { z as z21 } from "zod";
var createSystemConfigSchema = (t) => z21.object({
  key: z21.string().min(1, t("error.required")),
  value: z21.any(),
  type: z21.enum(["string", "number", "boolean", "json"]).default("string"),
  isPublic: z21.boolean().default(false),
  description: z21.string().optional(),
  group: z21.string().default("general")
});

// src/cms-schemas/systemRoute.ts
import { z as z22 } from "zod";
var createSystemRouteSchema = (t) => z22.object({
  path: z22.string().min(1, t("error.required")).max(255, t("error.max_chars", { max: 255 })),
  name: z22.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  label: z22.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  icon: z22.string().optional(),
  permissions: z22.array(z22.string()).default([]),
  sort: z22.coerce.number().default(0),
  isVisible: z22.boolean().default(true),
  parent: z22.string().optional(),
  isDeleted: z22.boolean().default(false)
});

// src/cms-schemas/warehouse.ts
import { z as z23 } from "zod";
var createWarehouseSchema = (t) => z23.object({
  title: z23.string().min(1, t("error.required")).max(100, t("error.max_chars", { max: 100 })),
  code: z23.string().min(1, t("error.required")).max(50, t("error.max_chars", { max: 50 })),
  address: z23.string().max(255, t("error.max_chars", { max: 255 })).optional(),
  avatar: z23.any().optional(),
  manager: z23.string().max(100, t("error.max_chars", { max: 100 })).optional(),
  managerId: z23.union([
    z23.string(),
    z23.object({ _id: z23.string() }).passthrough()
  ]).optional().nullable(),
  phone: z23.string().max(15, t("error.max_chars", { max: 15 })).optional(),
  description: z23.string().max(500, t("error.max_chars", { max: 500 })).optional(),
  status: z23.enum(["active", "inactive"]).default("active"),
  sort: z23.number().default(0),
  isDeleted: z23.boolean().default(false)
});
export {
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
};
//# sourceMappingURL=cms-schemas.js.map