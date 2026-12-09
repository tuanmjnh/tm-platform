import { z } from 'zod';

declare const EditorPreferenceSchema: z.ZodEnum<{
    tiptap: "tiptap";
    tinymce: "tinymce";
}>;
type EditorPreference = z.infer<typeof EditorPreferenceSchema>;
declare const UrlStrategySchema: z.ZodEnum<{
    prefix_except_default: "prefix_except_default";
    prefix_all: "prefix_all";
    query: "query";
}>;
type UrlStrategy = z.infer<typeof UrlStrategySchema>;
declare const MeasurementUnitSchema: z.ZodEnum<{
    metric: "metric";
    imperial: "imperial";
}>;
type MeasurementUnit = z.infer<typeof MeasurementUnitSchema>;
declare const DateFormatSchema: z.ZodEnum<{
    "DD/MM/YYYY": "DD/MM/YYYY";
    "YYYY-MM-DD": "YYYY-MM-DD";
    "MM/DD/YYYY": "MM/DD/YYYY";
    "DD MMM YYYY": "DD MMM YYYY";
}>;
type DateFormat = z.infer<typeof DateFormatSchema>;
declare const CurrencyRateItemDocSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    symbol: z.ZodString;
    exchangeRate: z.ZodNumber;
    decimalPlaces: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>>;
    enabled: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type CurrencyRateItemDoc = z.infer<typeof CurrencyRateItemDocSchema>;
/**
 * Canonical persisted shape of `system_configs` collection (`key: 'primary'`).
 * Source verified in `tm-admin/server/models/SystemConfig.ts`.
 */
declare const SystemConfigDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    key: z.ZodDefault<z.ZodString>;
    defaultEditor: z.ZodDefault<z.ZodEnum<{
        tiptap: "tiptap";
        tinymce: "tinymce";
    }>>;
    allowEditorSwitch: z.ZodDefault<z.ZodBoolean>;
    publishToWebsite: z.ZodDefault<z.ZodBoolean>;
    seoTitleTemplate: z.ZodDefault<z.ZodString>;
    siteShortName: z.ZodDefault<z.ZodString>;
    timezone: z.ZodDefault<z.ZodString>;
    localization: z.ZodDefault<z.ZodObject<{
        defaultAdminLocale: z.ZodDefault<z.ZodEnum<{
            vi: "vi";
            en: "en";
        }>>;
        defaultSiteLocale: z.ZodDefault<z.ZodString>;
        fallbackLocale: z.ZodDefault<z.ZodString>;
        autoDetectLocale: z.ZodDefault<z.ZodBoolean>;
        urlStrategy: z.ZodDefault<z.ZodEnum<{
            prefix_except_default: "prefix_except_default";
            prefix_all: "prefix_all";
            query: "query";
        }>>;
        country: z.ZodDefault<z.ZodString>;
        measurementUnit: z.ZodDefault<z.ZodEnum<{
            metric: "metric";
            imperial: "imperial";
        }>>;
    }, z.core.$strip>>;
    dateTime: z.ZodDefault<z.ZodObject<{
        timezone: z.ZodDefault<z.ZodString>;
        dateFormat: z.ZodDefault<z.ZodEnum<{
            "DD/MM/YYYY": "DD/MM/YYYY";
            "YYYY-MM-DD": "YYYY-MM-DD";
            "MM/DD/YYYY": "MM/DD/YYYY";
            "DD MMM YYYY": "DD MMM YYYY";
        }>>;
        timeFormat: z.ZodDefault<z.ZodEnum<{
            "24h": "24h";
            "12h": "12h";
        }>>;
        firstDayOfWeek: z.ZodDefault<z.ZodEnum<{
            monday: "monday";
            sunday: "sunday";
        }>>;
        numberFormat: z.ZodDefault<z.ZodEnum<{
            "vi-VN": "vi-VN";
            "en-US": "en-US";
            "de-DE": "de-DE";
            "ja-JP": "ja-JP";
        }>>;
        relativeTime: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>;
    finance: z.ZodDefault<z.ZodObject<{
        baseCurrency: z.ZodDefault<z.ZodString>;
        currencyPosition: z.ZodDefault<z.ZodEnum<{
            suffix: "suffix";
            prefix: "prefix";
        }>>;
        currencySpace: z.ZodDefault<z.ZodBoolean>;
        decimalPlaces: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>>;
        roundingMode: z.ZodDefault<z.ZodEnum<{
            round: "round";
            ceil: "ceil";
            floor: "floor";
        }>>;
        taxEnabled: z.ZodDefault<z.ZodBoolean>;
        taxRate: z.ZodDefault<z.ZodNumber>;
        taxInclusive: z.ZodDefault<z.ZodBoolean>;
        fiscalYearStartMonth: z.ZodDefault<z.ZodNumber>;
        orderPrefix: z.ZodDefault<z.ZodString>;
        purchasePrefix: z.ZodDefault<z.ZodString>;
        financePrefix: z.ZodDefault<z.ZodString>;
        currencies: z.ZodDefault<z.ZodArray<z.ZodObject<{
            code: z.ZodString;
            name: z.ZodString;
            symbol: z.ZodString;
            exchangeRate: z.ZodNumber;
            decimalPlaces: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>>;
            enabled: z.ZodDefault<z.ZodBoolean>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type SystemConfigDoc = z.infer<typeof SystemConfigDocSchema>;
declare const COMPANY_PRIVATE_FIELDS: readonly ["taxCode", "bankAccounts"];
declare const CompanyAddressMapEmbedSchema: z.ZodOptional<z.ZodNullable<z.ZodString>>;
type CompanyAddressMapEmbed = z.infer<typeof CompanyAddressMapEmbedSchema>;
declare const CompanyAddressDocSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    label: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    address: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    fullAddress: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    phone: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    mapEmbed: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
type CompanyAddressDoc = z.infer<typeof CompanyAddressDocSchema>;
declare const CompanyAddressLegacyItemSchema: z.ZodObject<{
    address: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    fullAddress: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    isDefault: z.ZodOptional<z.ZodBoolean>;
    sort: z.ZodOptional<z.ZodNumber>;
    sortOrder: z.ZodOptional<z.ZodNumber>;
    mapEmbed: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
}, z.core.$strip>;
/**
 * Canonical persisted shape of `companies` collection.
 * Supports canonical `tm-admin` fields (`key: 'primary'`, `companyName`, `address: string`)
 * plus verified legacy aliases (`name`, `shortName`, `desc`, `address[]`) read by `legacyCompat` & `tm-site`.
 */
declare const CompanyDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    key: z.ZodDefault<z.ZodString>;
    companyName: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    name: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    brandName: z.ZodOptional<z.ZodString>;
    shortName: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    taxCode: z.ZodDefault<z.ZodString>;
    email: z.ZodDefault<z.ZodString>;
    phone: z.ZodDefault<z.ZodString>;
    hotline: z.ZodOptional<z.ZodString>;
    fax: z.ZodOptional<z.ZodString>;
    address: z.ZodDefault<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>, z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        address: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
        fullAddress: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
        isDefault: z.ZodOptional<z.ZodBoolean>;
        sort: z.ZodOptional<z.ZodNumber>;
        sortOrder: z.ZodOptional<z.ZodNumber>;
        mapEmbed: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    }, z.core.$strip>]>>]>>;
    addresses: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        label: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
        address: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
        fullAddress: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
        phone: z.ZodOptional<z.ZodString>;
        email: z.ZodOptional<z.ZodString>;
        mapEmbed: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
        isDefault: z.ZodDefault<z.ZodBoolean>;
        isActive: z.ZodDefault<z.ZodBoolean>;
        sortOrder: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>>;
    about: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    desc: z.ZodOptional<z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>>;
    website: z.ZodOptional<z.ZodString>;
    logo: z.ZodOptional<z.ZodString>;
    favicon: z.ZodOptional<z.ZodString>;
    slogan: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>]>>;
    banner: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type CompanyDoc = z.infer<typeof CompanyDocSchema>;
/**
 * Canonical persisted shape of `languages` collection (alias: `locales`).
 * Source verified in `tm-admin/server/models/Language.ts`.
 */
declare const LanguageDocSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
        toString: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<string, {
        toString: unknown;
    }>>]>>;
    code: z.ZodString;
    name: z.ZodString;
    nativeName: z.ZodString;
    enabled: z.ZodDefault<z.ZodBoolean>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>;
}, z.core.$strip>;
type LanguageDoc = z.infer<typeof LanguageDocSchema>;

export { COMPANY_PRIVATE_FIELDS, type CompanyAddressDoc, CompanyAddressDocSchema, CompanyAddressLegacyItemSchema, type CompanyAddressMapEmbed, CompanyAddressMapEmbedSchema, type CompanyDoc, CompanyDocSchema, type CurrencyRateItemDoc, CurrencyRateItemDocSchema, type DateFormat, DateFormatSchema, type EditorPreference, EditorPreferenceSchema, type LanguageDoc, LanguageDocSchema, type MeasurementUnit, MeasurementUnitSchema, type SystemConfigDoc, SystemConfigDocSchema, type UrlStrategy, UrlStrategySchema };
