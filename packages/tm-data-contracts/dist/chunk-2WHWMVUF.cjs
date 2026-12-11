"use strict";Object.defineProperty(exports, "__esModule", {value: true});

var _chunkY34GTPH3cjs = require('./chunk-Y34GTPH3.cjs');


var _chunk3YSPIE4Fcjs = require('./chunk-3YSPIE4F.cjs');


var _chunkZESQPSUUcjs = require('./chunk-ZESQPSUU.cjs');




var _chunkXGLV3TI6cjs = require('./chunk-XGLV3TI6.cjs');



var _chunkFTXVOOGUcjs = require('./chunk-FTXVOOGU.cjs');


var _chunkZMR2NFNXcjs = require('./chunk-ZMR2NFNX.cjs');

// src/registry.ts
var COLLECTION_REGISTRY = [
  {
    collectionName: "system_configs",
    legacyAliases: ["settings", "sitesettings", "site_settings", "systemsettings", "configs"],
    contractSchema: "SystemConfigDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "config",
    priority: "P0",
    description: "Primary storefront/ERP localization, SEO, datetime, and finance/currency configuration (`key: primary`)",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: ["allowEditorSwitch", "defaultEditor", "fiscalYearStartMonth", "orderPrefix", "purchasePrefix", "financePrefix"],
    softDelete: "none",
    timestamps: true,
    objectIdBoundary: 'Single primary config keyed by `key: "primary"`',
    references: [],
    indexes: [{ fields: { key: 1 }, unique: true }],
    compatibilityNotes: "tm-admin writes canonical `system_configs`; tm-site still probes legacy `settings`/`sitesettings` key-value aliases."
  },
  {
    collectionName: "companies",
    legacyAliases: ["companyinfos", "company_info", "company"],
    contractSchema: "CompanyDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "config",
    priority: "P0",
    description: "Company identity, localized name/about, contact info, and legacy brand showcase metadata",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: _chunk3YSPIE4Fcjs.COMPANY_PRIVATE_FIELDS,
    softDelete: "none",
    timestamps: true,
    objectIdBoundary: 'Keyed by `key: "primary"` (canonical); `_id` unused externally',
    references: [],
    indexes: [{ fields: { key: 1 }, unique: true }],
    compatibilityNotes: "`address` may be plain string (canonical `Company.ts`) or localized array/object (`legacyCompat` / `tm-site`)."
  },
  {
    collectionName: "languages",
    legacyAliases: ["locales"],
    contractSchema: "LanguageDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "config",
    priority: "P0",
    description: "Enabled site/admin languages and default locale marker",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "public-safe",
    privateFields: [],
    softDelete: "none",
    timestamps: true,
    objectIdBoundary: "Keyed by lowercase `code`",
    references: [],
    indexes: [{ fields: { code: 1 }, unique: true }],
    compatibilityNotes: "`tm-admin` filters `enabled`, while `tm-site` also checks `isActive !== false` for legacy documents."
  },
  {
    collectionName: "menus",
    legacyAliases: [],
    contractSchema: "MenuGroupDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "navigation",
    priority: "P0",
    description: "Navigation menu groups (`header`, `footer`, `quick`)",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "public-safe",
    privateFields: ["isDeleted", "deletedAt"],
    softDelete: "isDeleted_and_deletedAt",
    timestamps: true,
    objectIdBoundary: "`_id` stringified when referenced by `menu_items.menuId`",
    references: [],
    indexes: [{ fields: { sort: 1 }, notes: 'No explicit Mongoose model; written directly via `conn.db.collection("menus")`' }],
    compatibilityNotes: "Legacy documents may store embedded `items[]` read by `tm-site` Strategy B."
  },
  {
    collectionName: "menu_items",
    legacyAliases: [],
    contractSchema: "MenuItemDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "navigation",
    priority: "P0",
    description: "Flat menu items with `parentId`, `location`, `sortOrder`, localized `label` & `href`",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "public-safe",
    privateFields: ["isDeleted"],
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "`_id` serialized to string `id`; `parentId` stored as nullable string",
    references: ["menuId -> menus._id", "parentId -> menu_items._id"],
    indexes: [{ fields: { location: 1, sortOrder: 1 } }],
    compatibilityNotes: "Must filter `active === true` and sanitize `href` before rendering in public storefronts."
  },
  {
    collectionName: "site_menus",
    legacyAliases: [],
    contractSchema: "SiteMenuDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "navigation",
    priority: "P0",
    description: "Storefront hierarchical menus (`header`, `footer`, `quick`) with nested `items[].children`",
    ownerApp: "tm-admin",
    readers: ["tm-site"],
    writers: ["tm-admin"],
    sensitivity: "public-safe",
    privateFields: ["isDeleted", "deletedAt"],
    softDelete: "isDeleted_and_deletedAt",
    timestamps: true,
    objectIdBoundary: "`_id` stringified to `menuId`",
    references: [],
    indexes: [],
    compatibilityNotes: "Preferred by `tm-site` Strategy A when provisioned; flattened to `PublicMenuItem[]` at API boundary."
  },
  {
    collectionName: "categories",
    legacyAliases: [],
    contractSchema: "CategoryDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "catalog",
    priority: "P0",
    description: "Product and editorial post taxonomy nodes with localized names/slugs and `parentId`",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "public-safe",
    privateFields: ["slugIndex", "isDeleted"],
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "`_id` stringified to `id`; `parentId` is nullable string",
    references: ["parentId -> categories._id"],
    indexes: [{ fields: { type: 1, "slugIndex.locale": 1, "slugIndex.value": 1 }, unique: true, sparse: true }],
    compatibilityNotes: "Supports canonical `Map` fields as well as legacy `locales[]` / `title` / `isActive`."
  },
  {
    collectionName: "products",
    legacyAliases: [],
    contractSchema: "ProductDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "catalog",
    priority: "P0",
    description: "Product catalog items with variants, options, attributes, stock, SEO, and internal pricing",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "sensitive-restricted",
    privateFields: _chunkZESQPSUUcjs.PRODUCT_PRIVATE_FIELDS,
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "`_id` stringified to `id`; `categoryId` stored as string (tm-site accepts string or ObjectId)",
    references: ["categoryId -> categories._id", "model3d.assetId -> media_assets._id", "model3d.posterAssetId -> media_assets._id", "model3d.usdzAssetId -> media_assets._id"],
    indexes: [
      { fields: { sku: 1 }, unique: true },
      { fields: { "slugIndex.locale": 1, "slugIndex.value": 1 }, unique: true, sparse: true },
      { fields: { status: 1, updatedAt: -1 } },
      { fields: { categoryId: 1, status: 1, updatedAt: -1 } },
      { fields: { status: 1, stock: 1 } },
      { fields: { barcode: 1 }, sparse: true }
    ],
    compatibilityNotes: 'NEVER expose `costPrice`, `variants[].costPrice`, `lowStockThreshold`, or `status: "draft"` publicly. Money is raw VND (`R-06`).'
  },
  {
    collectionName: "posts",
    legacyAliases: ["articles"],
    contractSchema: "PostDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "content",
    priority: "P1",
    description: "Editorial blog/news posts with multi-locale title/slug/excerpt/body and rich media formats",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: _chunkXGLV3TI6cjs.POST_PRIVATE_FIELDS,
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "`_id` stringified to `id`",
    references: [],
    indexes: [{ fields: { status: 1, updatedAt: -1 } }, { fields: { "slugIndex.locale": 1, "slugIndex.value": 1 } }],
    compatibilityNotes: 'Only `status: "published"` may be exposed on public endpoints.'
  },
  {
    collectionName: "static_pages",
    legacyAliases: ["staticpages", "pages"],
    contractSchema: "StaticPageDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "content",
    priority: "P1",
    description: "Static storefront pages (`standard`, `landing`, `policy`, `contact`) with sitemap visibility and SEO",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: _chunkXGLV3TI6cjs.STATIC_PAGE_PRIVATE_FIELDS,
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "`_id` stringified to `id`",
    references: [],
    indexes: [{ fields: { "slugIndex.locale": 1, "slugIndex.value": 1 } }],
    compatibilityNotes: 'Only `status: "published"` may be exposed publicly; respect `showInSitemap` for `sitemap.xml`.'
  },
  {
    collectionName: "content_redirects",
    legacyAliases: ["redirects", "urlredirects", "url_redirects"],
    contractSchema: "ContentRedirectDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "content",
    priority: "P1",
    description: "SEO URL redirect rules (`exact` or `prefix`) for edge/server routing",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: _chunkXGLV3TI6cjs.REDIRECT_PRIVATE_FIELDS,
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "No ID exposed on public redirect rule DTOs",
    references: [],
    indexes: [{ fields: { fromPath: 1 } }, { fields: { active: 1 } }],
    compatibilityNotes: "Legacy docs may store `from`/`to`/`code`; normalize via `@tuanmjnh/tm-core` redirect path helpers."
  },
  {
    collectionName: "inquiries",
    legacyAliases: ["contacts", "leads"],
    contractSchema: "InquiryDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "commerce",
    priority: "P1",
    description: "Public customer/wholesale/warranty inquiries and ticket tracking codes",
    ownerApp: "tm-admin",
    readers: ["tm-admin"],
    writers: ["tm-admin", "tm-site (create new ticket only)"],
    sensitivity: "sensitive-restricted",
    privateFields: _chunkFTXVOOGUcjs.INQUIRY_PRIVATE_FIELDS,
    softDelete: "none",
    timestamps: true,
    objectIdBoundary: "`ticketCode` is the public reference token; customer PII stays private",
    references: [],
    indexes: [{ fields: { ticketCode: 1 }, unique: true }, { fields: { createdAt: -1 } }],
    compatibilityNotes: 'Public writes must force `status: "new"` and ignore user-supplied `assignee`/`internalNote`/`priority`.'
  },
  {
    collectionName: "promotions",
    legacyAliases: [],
    contractSchema: "PromotionDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "commerce",
    priority: "P1",
    description: "Discount codes and channel rules (`percent`, `fixed`, `free_shipping`)",
    ownerApp: "tm-admin",
    readers: ["tm-admin"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: ["note", "maxUses", "usedCount"],
    softDelete: "none",
    timestamps: true,
    objectIdBoundary: "Keyed by uppercase `code`",
    references: [],
    indexes: [{ fields: { code: 1 }, unique: true }, { fields: { status: 1 } }],
    compatibilityNotes: "UNKNOWN (`D5`): `tm-site` currently validates hardcoded promo codes (`TMSITE10`, `TMSTUDIO10`) instead of reading `promotions`."
  },
  {
    collectionName: "orders",
    legacyAliases: [],
    contractSchema: "OrderAdminDocSchema | OrderSiteCompatDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "commerce",
    priority: "P1",
    description: "Sales orders across POS, website, and wholesale channels",
    ownerApp: "shared-pending-d5",
    readers: ["tm-admin", "tm-site (lookup)"],
    writers: ["tm-admin", "tm-site (checkout pending D5 convergence)"],
    sensitivity: "sensitive-restricted",
    privateFields: _chunkFTXVOOGUcjs.ORDER_PRIVATE_FIELDS,
    softDelete: "none",
    timestamps: true,
    objectIdBoundary: "`orderCode` uppercase business key; `items[].productId` strings `products._id`",
    references: ["items[].productId -> products._id"],
    indexes: [
      { fields: { orderCode: 1 }, unique: true },
      { fields: { status: 1, createdAt: -1 } },
      { fields: { channel: 1, createdAt: -1 } },
      { fields: { paymentStatus: 1, createdAt: -1 } },
      { fields: { customerPhone: 1 }, sparse: true },
      { fields: { idempotencyKey: 1 }, unique: true, sparse: true }
    ],
    compatibilityNotes: "OWNER DECISION REQUIRED (`D5`, `R-06`, `S-08`): `tm-admin` writes `{ channel, discount, paidAmount, items[].productName, items[].lineTotal }`, whereas `tm-site` writes `{ discountAmount, shippingFee, promoCode, paymentMethod, shippingAddress, grandTotal, items[].name }`."
  },
  {
    collectionName: "media_assets",
    legacyAliases: [],
    contractSchema: "MediaAssetDocSchema",
    schemaVersion: _chunkZMR2NFNXcjs.DATA_CONTRACT_SCHEMA_VERSION,
    domain: "media",
    priority: "P1",
    description: "Unified media library assets (image/video/audio/document/3D) with lifecycle and usage metadata",
    ownerApp: "tm-admin",
    readers: ["tm-admin", "tm-site"],
    writers: ["tm-admin"],
    sensitivity: "internal-mixed",
    privateFields: _chunkY34GTPH3cjs.MEDIA_PRIVATE_FIELDS,
    softDelete: "isDeleted_flag",
    timestamps: true,
    objectIdBoundary: "`_id` stringified to `id`",
    references: ["products.model3d.assetId", "products.model3d.posterAssetId", "products.model3d.usdzAssetId"],
    indexes: [
      { fields: { resourceType: 1, folder: 1 } },
      { fields: { checksum: 1 }, sparse: true }
    ],
    compatibilityNotes: "New in 0.2.0; old documents parse with defaults. Storage bytes are never persisted in MongoDB."
  }
];
var COLLECTION_REGISTRY_BY_NAME = Object.fromEntries(COLLECTION_REGISTRY.map((entry) => [entry.collectionName, entry]));
function getCollectionContract(collectionOrAlias) {
  const key = collectionOrAlias.trim().toLowerCase();
  if (key in COLLECTION_REGISTRY_BY_NAME) {
    return COLLECTION_REGISTRY_BY_NAME[key];
  }
  return COLLECTION_REGISTRY.find((c) => c.legacyAliases.includes(key));
}





exports.COLLECTION_REGISTRY = COLLECTION_REGISTRY; exports.COLLECTION_REGISTRY_BY_NAME = COLLECTION_REGISTRY_BY_NAME; exports.getCollectionContract = getCollectionContract;
//# sourceMappingURL=chunk-2WHWMVUF.cjs.map