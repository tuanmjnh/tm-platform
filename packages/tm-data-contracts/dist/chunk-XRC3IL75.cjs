"use strict";Object.defineProperty(exports, "__esModule", {value: true});



var _chunk263UX4QMcjs = require('./chunk-263UX4QM.cjs');

// src/config.ts
var _zod = require('zod');
var EditorPreferenceSchema = _zod.z.enum(["tiptap", "tinymce"]);
var UrlStrategySchema = _zod.z.enum([
  "prefix_except_default",
  "prefix_all",
  "query"
]);
var MeasurementUnitSchema = _zod.z.enum(["metric", "imperial"]);
var DateFormatSchema = _zod.z.enum([
  "DD/MM/YYYY",
  "YYYY-MM-DD",
  "MM/DD/YYYY",
  "DD MMM YYYY"
]);
var CurrencyRateItemDocSchema = _zod.z.object({
  code: _zod.z.string().trim().min(1),
  name: _zod.z.string().trim().min(1),
  symbol: _zod.z.string().trim().min(1),
  exchangeRate: _zod.z.number().positive(),
  decimalPlaces: _zod.z.union([_zod.z.literal(0), _zod.z.literal(2)]).default(0),
  enabled: _zod.z.boolean().default(true)
});
var SystemConfigDocSchema = _zod.z.object({
  _id: _chunk263UX4QMcjs.PersistedObjectIdSchema.optional(),
  key: _zod.z.string().default("primary"),
  defaultEditor: EditorPreferenceSchema.default("tiptap"),
  allowEditorSwitch: _zod.z.boolean().default(true),
  publishToWebsite: _zod.z.boolean().default(true),
  seoTitleTemplate: _zod.z.string().default("%s | Sen Tu\u1EA5n Commerce"),
  siteShortName: _zod.z.string().default("SenTuan"),
  timezone: _zod.z.string().default("Asia/Ho_Chi_Minh"),
  localization: _zod.z.object({
    defaultAdminLocale: _zod.z.enum(["vi", "en"]).default("vi"),
    defaultSiteLocale: _zod.z.string().default("vi"),
    fallbackLocale: _zod.z.string().default("vi"),
    autoDetectLocale: _zod.z.boolean().default(true),
    urlStrategy: UrlStrategySchema.default("prefix_except_default"),
    country: _zod.z.string().default("VN"),
    measurementUnit: MeasurementUnitSchema.default("metric")
  }).default(() => ({
    defaultAdminLocale: "vi",
    defaultSiteLocale: "vi",
    fallbackLocale: "vi",
    autoDetectLocale: true,
    urlStrategy: "prefix_except_default",
    country: "VN",
    measurementUnit: "metric"
  })),
  dateTime: _zod.z.object({
    timezone: _zod.z.string().default("Asia/Ho_Chi_Minh"),
    dateFormat: DateFormatSchema.default("DD/MM/YYYY"),
    timeFormat: _zod.z.enum(["24h", "12h"]).default("24h"),
    firstDayOfWeek: _zod.z.enum(["monday", "sunday"]).default("monday"),
    numberFormat: _zod.z.enum(["vi-VN", "en-US", "de-DE", "ja-JP"]).default("vi-VN"),
    relativeTime: _zod.z.boolean().default(true)
  }).default(() => ({
    timezone: "Asia/Ho_Chi_Minh",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24h",
    firstDayOfWeek: "monday",
    numberFormat: "vi-VN",
    relativeTime: true
  })),
  finance: _zod.z.object({
    baseCurrency: _zod.z.string().default("VND"),
    currencyPosition: _zod.z.enum(["suffix", "prefix"]).default("suffix"),
    currencySpace: _zod.z.boolean().default(true),
    decimalPlaces: _zod.z.union([_zod.z.literal(0), _zod.z.literal(2)]).default(0),
    roundingMode: _zod.z.enum(["round", "ceil", "floor"]).default("round"),
    taxEnabled: _zod.z.boolean().default(true),
    taxRate: _zod.z.number().min(0).max(100).default(8),
    taxInclusive: _zod.z.boolean().default(true),
    fiscalYearStartMonth: _zod.z.number().int().min(1).max(12).default(1),
    orderPrefix: _zod.z.string().default("DH-"),
    purchasePrefix: _zod.z.string().default("PO-"),
    financePrefix: _zod.z.string().default("TC-"),
    currencies: _zod.z.array(CurrencyRateItemDocSchema).default([])
  }).default(() => ({
    baseCurrency: "VND",
    currencyPosition: "suffix",
    currencySpace: true,
    decimalPlaces: 0,
    roundingMode: "round",
    taxEnabled: true,
    taxRate: 8,
    taxInclusive: true,
    fiscalYearStartMonth: 1,
    orderPrefix: "DH-",
    purchasePrefix: "PO-",
    financePrefix: "TC-",
    currencies: []
  })),
  createdAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional()
});
var COMPANY_PRIVATE_FIELDS = ["taxCode", "bankAccounts"];
var CompanyAddressMapEmbedSchema = _zod.z.string().trim().max(2048).url().nullable().optional();
var CompanyAddressDocSchema = _zod.z.object({
  id: _zod.z.string().trim().min(1).max(80).optional(),
  label: _chunk263UX4QMcjs.PersistedLocalizedRecordSchema.optional(),
  address: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  fullAddress: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  phone: _zod.z.string().trim().max(40).optional(),
  email: _zod.z.string().trim().max(160).optional(),
  mapEmbed: CompanyAddressMapEmbedSchema.optional(),
  isDefault: _zod.z.boolean().default(false),
  isActive: _zod.z.boolean().default(true),
  sortOrder: _zod.z.number().int().default(0)
});
var CompanyAddressLegacyItemSchema = _zod.z.object({
  address: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  fullAddress: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  isDefault: _zod.z.boolean().optional(),
  sort: _zod.z.number().optional(),
  sortOrder: _zod.z.number().int().optional(),
  mapEmbed: CompanyAddressMapEmbedSchema.optional()
});
var CompanyDocSchema = _zod.z.object({
  _id: _chunk263UX4QMcjs.PersistedObjectIdSchema.optional(),
  key: _zod.z.string().default("primary"),
  companyName: _chunk263UX4QMcjs.PersistedLocalizedRecordSchema.optional(),
  name: _chunk263UX4QMcjs.PersistedLocalizedRecordSchema.optional(),
  brandName: _zod.z.string().optional(),
  shortName: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  taxCode: _zod.z.string().default(""),
  email: _zod.z.string().default(""),
  phone: _zod.z.string().default(""),
  hotline: _zod.z.string().optional(),
  fax: _zod.z.string().optional(),
  address: _zod.z.union([
    _zod.z.string(),
    _chunk263UX4QMcjs.PersistedLocalizedRecordSchema,
    _zod.z.array(_zod.z.union([_zod.z.string(), CompanyAddressLegacyItemSchema]))
  ]).default(""),
  addresses: _zod.z.array(CompanyAddressDocSchema).optional(),
  about: _chunk263UX4QMcjs.PersistedLocalizedRecordSchema.optional(),
  desc: _chunk263UX4QMcjs.PersistedLocalizedRecordSchema.optional(),
  website: _zod.z.string().optional(),
  logo: _zod.z.string().optional(),
  favicon: _zod.z.string().optional(),
  slogan: _zod.z.union([_zod.z.string(), _chunk263UX4QMcjs.PersistedLocalizedRecordSchema]).optional(),
  banner: _zod.z.string().optional(),
  createdAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional()
});
var LanguageDocSchema = _zod.z.object({
  _id: _chunk263UX4QMcjs.PersistedObjectIdSchema.optional(),
  code: _zod.z.string().trim().min(1).toLowerCase(),
  name: _zod.z.string().trim().min(1),
  nativeName: _zod.z.string().trim().min(1),
  enabled: _zod.z.boolean().default(true),
  isDefault: _zod.z.boolean().default(false),
  isActive: _zod.z.boolean().optional(),
  createdAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional(),
  updatedAt: _chunk263UX4QMcjs.PersistedTimestampSchema.optional()
});














exports.EditorPreferenceSchema = EditorPreferenceSchema; exports.UrlStrategySchema = UrlStrategySchema; exports.MeasurementUnitSchema = MeasurementUnitSchema; exports.DateFormatSchema = DateFormatSchema; exports.CurrencyRateItemDocSchema = CurrencyRateItemDocSchema; exports.SystemConfigDocSchema = SystemConfigDocSchema; exports.COMPANY_PRIVATE_FIELDS = COMPANY_PRIVATE_FIELDS; exports.CompanyAddressMapEmbedSchema = CompanyAddressMapEmbedSchema; exports.CompanyAddressDocSchema = CompanyAddressDocSchema; exports.CompanyAddressLegacyItemSchema = CompanyAddressLegacyItemSchema; exports.CompanyDocSchema = CompanyDocSchema; exports.LanguageDocSchema = LanguageDocSchema;
//# sourceMappingURL=chunk-XRC3IL75.cjs.map