import {
  PersistedLocalizedRecordSchema,
  PersistedObjectIdSchema,
  PersistedTimestampSchema
} from "./chunk-HHOUC2V5.js";

// src/config.ts
import { z } from "zod";
var EditorPreferenceSchema = z.enum(["tiptap", "tinymce"]);
var UrlStrategySchema = z.enum([
  "prefix_except_default",
  "prefix_all",
  "query"
]);
var MeasurementUnitSchema = z.enum(["metric", "imperial"]);
var DateFormatSchema = z.enum([
  "DD/MM/YYYY",
  "YYYY-MM-DD",
  "MM/DD/YYYY",
  "DD MMM YYYY"
]);
var CurrencyRateItemDocSchema = z.object({
  code: z.string().trim().min(1),
  name: z.string().trim().min(1),
  symbol: z.string().trim().min(1),
  exchangeRate: z.number().positive(),
  decimalPlaces: z.union([z.literal(0), z.literal(2)]).default(0),
  enabled: z.boolean().default(true)
});
var SystemConfigDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  key: z.string().default("primary"),
  defaultEditor: EditorPreferenceSchema.default("tiptap"),
  allowEditorSwitch: z.boolean().default(true),
  publishToWebsite: z.boolean().default(true),
  seoTitleTemplate: z.string().default("%s | Sen Tu\u1EA5n Commerce"),
  siteShortName: z.string().default("SenTuan"),
  timezone: z.string().default("Asia/Ho_Chi_Minh"),
  localization: z.object({
    defaultAdminLocale: z.enum(["vi", "en"]).default("vi"),
    defaultSiteLocale: z.string().default("vi"),
    fallbackLocale: z.string().default("vi"),
    autoDetectLocale: z.boolean().default(true),
    urlStrategy: UrlStrategySchema.default("prefix_except_default"),
    country: z.string().default("VN"),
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
  dateTime: z.object({
    timezone: z.string().default("Asia/Ho_Chi_Minh"),
    dateFormat: DateFormatSchema.default("DD/MM/YYYY"),
    timeFormat: z.enum(["24h", "12h"]).default("24h"),
    firstDayOfWeek: z.enum(["monday", "sunday"]).default("monday"),
    numberFormat: z.enum(["vi-VN", "en-US", "de-DE", "ja-JP"]).default("vi-VN"),
    relativeTime: z.boolean().default(true)
  }).default(() => ({
    timezone: "Asia/Ho_Chi_Minh",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24h",
    firstDayOfWeek: "monday",
    numberFormat: "vi-VN",
    relativeTime: true
  })),
  finance: z.object({
    baseCurrency: z.string().default("VND"),
    currencyPosition: z.enum(["suffix", "prefix"]).default("suffix"),
    currencySpace: z.boolean().default(true),
    decimalPlaces: z.union([z.literal(0), z.literal(2)]).default(0),
    roundingMode: z.enum(["round", "ceil", "floor"]).default("round"),
    taxEnabled: z.boolean().default(true),
    taxRate: z.number().min(0).max(100).default(8),
    taxInclusive: z.boolean().default(true),
    fiscalYearStartMonth: z.number().int().min(1).max(12).default(1),
    orderPrefix: z.string().default("DH-"),
    purchasePrefix: z.string().default("PO-"),
    financePrefix: z.string().default("TC-"),
    currencies: z.array(CurrencyRateItemDocSchema).default([])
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
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var COMPANY_PRIVATE_FIELDS = ["taxCode", "bankAccounts"];
var CompanyAddressMapEmbedSchema = z.string().trim().max(2048).url().nullable().optional();
var CompanyAddressDocSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  label: PersistedLocalizedRecordSchema.optional(),
  address: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  fullAddress: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().max(160).optional(),
  mapEmbed: CompanyAddressMapEmbedSchema.optional(),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0)
});
var CompanyAddressLegacyItemSchema = z.object({
  address: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  fullAddress: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  isDefault: z.boolean().optional(),
  sort: z.number().optional(),
  sortOrder: z.number().int().optional(),
  mapEmbed: CompanyAddressMapEmbedSchema.optional()
});
var CompanyDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  key: z.string().default("primary"),
  companyName: PersistedLocalizedRecordSchema.optional(),
  name: PersistedLocalizedRecordSchema.optional(),
  brandName: z.string().optional(),
  shortName: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  taxCode: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  hotline: z.string().optional(),
  fax: z.string().optional(),
  address: z.union([
    z.string(),
    PersistedLocalizedRecordSchema,
    z.array(z.union([z.string(), CompanyAddressLegacyItemSchema]))
  ]).default(""),
  addresses: z.array(CompanyAddressDocSchema).optional(),
  about: PersistedLocalizedRecordSchema.optional(),
  desc: PersistedLocalizedRecordSchema.optional(),
  website: z.string().optional(),
  logo: z.string().optional(),
  favicon: z.string().optional(),
  slogan: z.union([z.string(), PersistedLocalizedRecordSchema]).optional(),
  banner: z.string().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});
var LanguageDocSchema = z.object({
  _id: PersistedObjectIdSchema.optional(),
  code: z.string().trim().min(1).toLowerCase(),
  name: z.string().trim().min(1),
  nativeName: z.string().trim().min(1),
  enabled: z.boolean().default(true),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().optional(),
  createdAt: PersistedTimestampSchema.optional(),
  updatedAt: PersistedTimestampSchema.optional()
});

export {
  EditorPreferenceSchema,
  UrlStrategySchema,
  MeasurementUnitSchema,
  DateFormatSchema,
  CurrencyRateItemDocSchema,
  SystemConfigDocSchema,
  COMPANY_PRIVATE_FIELDS,
  CompanyAddressMapEmbedSchema,
  CompanyAddressDocSchema,
  CompanyAddressLegacyItemSchema,
  CompanyDocSchema,
  LanguageDocSchema
};
//# sourceMappingURL=chunk-RZ22S6PX.js.map