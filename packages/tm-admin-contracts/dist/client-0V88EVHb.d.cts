import { z } from 'zod';

declare const PublicBootstrapQuerySchema: z.ZodObject<{
    locale: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicBootstrapQuery = z.infer<typeof PublicBootstrapQuerySchema>;
declare const PublicLanguageSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    nativeName: z.ZodString;
    isDefault: z.ZodBoolean;
}, z.core.$strip>;
type PublicLanguage = z.infer<typeof PublicLanguageSchema>;
declare const PublicCompanyInfoSchema: z.ZodObject<{
    companyName: z.ZodString;
    brandName: z.ZodString;
    email: z.ZodString;
    phone: z.ZodString;
    address: z.ZodString;
    about: z.ZodString;
    website: z.ZodOptional<z.ZodString>;
    hotline: z.ZodOptional<z.ZodString>;
    logo: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicCompanyInfo = z.infer<typeof PublicCompanyInfoSchema>;
declare const PublicSeoConfigSchema: z.ZodObject<{
    titleTemplate: z.ZodString;
    siteShortName: z.ZodString;
}, z.core.$strip>;
type PublicSeoConfig = z.infer<typeof PublicSeoConfigSchema>;
declare const PublicUrlStrategySchema: z.ZodEnum<{
    prefix_except_default: "prefix_except_default";
    prefix_all: "prefix_all";
    query: "query";
}>;
type PublicUrlStrategy = z.infer<typeof PublicUrlStrategySchema>;
declare const PublicMeasurementUnitSchema: z.ZodEnum<{
    metric: "metric";
    imperial: "imperial";
}>;
type PublicMeasurementUnit = z.infer<typeof PublicMeasurementUnitSchema>;
declare const PublicLocalizationConfigSchema: z.ZodObject<{
    fallbackLocale: z.ZodString;
    autoDetectLocale: z.ZodBoolean;
    urlStrategy: z.ZodEnum<{
        prefix_except_default: "prefix_except_default";
        prefix_all: "prefix_all";
        query: "query";
    }>;
    country: z.ZodString;
    measurementUnit: z.ZodEnum<{
        metric: "metric";
        imperial: "imperial";
    }>;
}, z.core.$strip>;
type PublicLocalizationConfig = z.infer<typeof PublicLocalizationConfigSchema>;
declare const PublicDateFormatSchema: z.ZodEnum<{
    "DD/MM/YYYY": "DD/MM/YYYY";
    "YYYY-MM-DD": "YYYY-MM-DD";
    "MM/DD/YYYY": "MM/DD/YYYY";
    "DD MMM YYYY": "DD MMM YYYY";
}>;
type PublicDateFormat = z.infer<typeof PublicDateFormatSchema>;
declare const PublicTimeFormatSchema: z.ZodEnum<{
    "24h": "24h";
    "12h": "12h";
}>;
type PublicTimeFormat = z.infer<typeof PublicTimeFormatSchema>;
declare const PublicFirstDayOfWeekSchema: z.ZodEnum<{
    monday: "monday";
    sunday: "sunday";
}>;
type PublicFirstDayOfWeek = z.infer<typeof PublicFirstDayOfWeekSchema>;
declare const PublicNumberFormatSchema: z.ZodEnum<{
    "vi-VN": "vi-VN";
    "en-US": "en-US";
    "de-DE": "de-DE";
    "ja-JP": "ja-JP";
}>;
type PublicNumberFormat = z.infer<typeof PublicNumberFormatSchema>;
declare const PublicDateTimeConfigSchema: z.ZodObject<{
    timezone: z.ZodString;
    dateFormat: z.ZodEnum<{
        "DD/MM/YYYY": "DD/MM/YYYY";
        "YYYY-MM-DD": "YYYY-MM-DD";
        "MM/DD/YYYY": "MM/DD/YYYY";
        "DD MMM YYYY": "DD MMM YYYY";
    }>;
    timeFormat: z.ZodEnum<{
        "24h": "24h";
        "12h": "12h";
    }>;
    firstDayOfWeek: z.ZodEnum<{
        monday: "monday";
        sunday: "sunday";
    }>;
    numberFormat: z.ZodEnum<{
        "vi-VN": "vi-VN";
        "en-US": "en-US";
        "de-DE": "de-DE";
        "ja-JP": "ja-JP";
    }>;
}, z.core.$strip>;
type PublicDateTimeConfig = z.infer<typeof PublicDateTimeConfigSchema>;
declare const PublicCurrencyRateSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    symbol: z.ZodString;
    exchangeRate: z.ZodNumber;
    decimalPlaces: z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>;
}, z.core.$strip>;
type PublicCurrencyRate = z.infer<typeof PublicCurrencyRateSchema>;
declare const PublicCurrencyConfigSchema: z.ZodObject<{
    baseCurrency: z.ZodString;
    currencyPosition: z.ZodEnum<{
        suffix: "suffix";
        prefix: "prefix";
    }>;
    currencySpace: z.ZodBoolean;
    decimalPlaces: z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>;
    taxEnabled: z.ZodBoolean;
    taxRate: z.ZodNumber;
    taxInclusive: z.ZodBoolean;
    currencies: z.ZodArray<z.ZodObject<{
        code: z.ZodString;
        name: z.ZodString;
        symbol: z.ZodString;
        exchangeRate: z.ZodNumber;
        decimalPlaces: z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicCurrencyConfig = z.infer<typeof PublicCurrencyConfigSchema>;
declare const PublicMenuLocationSchema: z.ZodEnum<{
    header: "header";
    footer: "footer";
    quick: "quick";
}>;
type PublicMenuLocation = z.infer<typeof PublicMenuLocationSchema>;
declare const PublicMenuLinkTypeSchema: z.ZodEnum<{
    internal: "internal";
    category: "category";
    external: "external";
}>;
type PublicMenuLinkType = z.infer<typeof PublicMenuLinkTypeSchema>;
declare const PublicMenuItemSchema: z.ZodObject<{
    id: z.ZodString;
    menuId: z.ZodNullable<z.ZodString>;
    location: z.ZodEnum<{
        header: "header";
        footer: "footer";
        quick: "quick";
    }>;
    label: z.ZodString;
    href: z.ZodString;
    linkType: z.ZodEnum<{
        internal: "internal";
        category: "category";
        external: "external";
    }>;
    parentId: z.ZodNullable<z.ZodString>;
    openInNewTab: z.ZodBoolean;
    sortOrder: z.ZodNumber;
}, z.core.$strip>;
type PublicMenuItem = z.infer<typeof PublicMenuItemSchema>;
declare const PublicMenusByLocationSchema: z.ZodObject<{
    header: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        menuId: z.ZodNullable<z.ZodString>;
        location: z.ZodEnum<{
            header: "header";
            footer: "footer";
            quick: "quick";
        }>;
        label: z.ZodString;
        href: z.ZodString;
        linkType: z.ZodEnum<{
            internal: "internal";
            category: "category";
            external: "external";
        }>;
        parentId: z.ZodNullable<z.ZodString>;
        openInNewTab: z.ZodBoolean;
        sortOrder: z.ZodNumber;
    }, z.core.$strip>>;
    footer: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        menuId: z.ZodNullable<z.ZodString>;
        location: z.ZodEnum<{
            header: "header";
            footer: "footer";
            quick: "quick";
        }>;
        label: z.ZodString;
        href: z.ZodString;
        linkType: z.ZodEnum<{
            internal: "internal";
            category: "category";
            external: "external";
        }>;
        parentId: z.ZodNullable<z.ZodString>;
        openInNewTab: z.ZodBoolean;
        sortOrder: z.ZodNumber;
    }, z.core.$strip>>;
    quick: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        menuId: z.ZodNullable<z.ZodString>;
        location: z.ZodEnum<{
            header: "header";
            footer: "footer";
            quick: "quick";
        }>;
        label: z.ZodString;
        href: z.ZodString;
        linkType: z.ZodEnum<{
            internal: "internal";
            category: "category";
            external: "external";
        }>;
        parentId: z.ZodNullable<z.ZodString>;
        openInNewTab: z.ZodBoolean;
        sortOrder: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicMenusByLocation = z.infer<typeof PublicMenusByLocationSchema>;
declare const PublicCategorySchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<{
        product: "product";
        post: "post";
    }>;
    parentId: z.ZodNullable<z.ZodString>;
    name: z.ZodString;
    slug: z.ZodString;
}, z.core.$strip>;
type PublicCategory = z.infer<typeof PublicCategorySchema>;
/**
 * Response contract for `GET /api/v1/public/bootstrap`.
 */
declare const PublicBootstrapResponseSchema: z.ZodObject<{
    locale: z.ZodString;
    defaultLocale: z.ZodString;
    languages: z.ZodArray<z.ZodObject<{
        code: z.ZodString;
        name: z.ZodString;
        nativeName: z.ZodString;
        isDefault: z.ZodBoolean;
    }, z.core.$strip>>;
    company: z.ZodNullable<z.ZodObject<{
        companyName: z.ZodString;
        brandName: z.ZodString;
        email: z.ZodString;
        phone: z.ZodString;
        address: z.ZodString;
        about: z.ZodString;
        website: z.ZodOptional<z.ZodString>;
        hotline: z.ZodOptional<z.ZodString>;
        logo: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    seo: z.ZodObject<{
        titleTemplate: z.ZodString;
        siteShortName: z.ZodString;
    }, z.core.$strip>;
    localization: z.ZodObject<{
        fallbackLocale: z.ZodString;
        autoDetectLocale: z.ZodBoolean;
        urlStrategy: z.ZodEnum<{
            prefix_except_default: "prefix_except_default";
            prefix_all: "prefix_all";
            query: "query";
        }>;
        country: z.ZodString;
        measurementUnit: z.ZodEnum<{
            metric: "metric";
            imperial: "imperial";
        }>;
    }, z.core.$strip>;
    dateTime: z.ZodObject<{
        timezone: z.ZodString;
        dateFormat: z.ZodEnum<{
            "DD/MM/YYYY": "DD/MM/YYYY";
            "YYYY-MM-DD": "YYYY-MM-DD";
            "MM/DD/YYYY": "MM/DD/YYYY";
            "DD MMM YYYY": "DD MMM YYYY";
        }>;
        timeFormat: z.ZodEnum<{
            "24h": "24h";
            "12h": "12h";
        }>;
        firstDayOfWeek: z.ZodEnum<{
            monday: "monday";
            sunday: "sunday";
        }>;
        numberFormat: z.ZodEnum<{
            "vi-VN": "vi-VN";
            "en-US": "en-US";
            "de-DE": "de-DE";
            "ja-JP": "ja-JP";
        }>;
    }, z.core.$strip>;
    currency: z.ZodObject<{
        baseCurrency: z.ZodString;
        currencyPosition: z.ZodEnum<{
            suffix: "suffix";
            prefix: "prefix";
        }>;
        currencySpace: z.ZodBoolean;
        decimalPlaces: z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>;
        taxEnabled: z.ZodBoolean;
        taxRate: z.ZodNumber;
        taxInclusive: z.ZodBoolean;
        currencies: z.ZodArray<z.ZodObject<{
            code: z.ZodString;
            name: z.ZodString;
            symbol: z.ZodString;
            exchangeRate: z.ZodNumber;
            decimalPlaces: z.ZodUnion<readonly [z.ZodLiteral<0>, z.ZodLiteral<2>]>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    menus: z.ZodObject<{
        header: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            menuId: z.ZodNullable<z.ZodString>;
            location: z.ZodEnum<{
                header: "header";
                footer: "footer";
                quick: "quick";
            }>;
            label: z.ZodString;
            href: z.ZodString;
            linkType: z.ZodEnum<{
                internal: "internal";
                category: "category";
                external: "external";
            }>;
            parentId: z.ZodNullable<z.ZodString>;
            openInNewTab: z.ZodBoolean;
            sortOrder: z.ZodNumber;
        }, z.core.$strip>>;
        footer: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            menuId: z.ZodNullable<z.ZodString>;
            location: z.ZodEnum<{
                header: "header";
                footer: "footer";
                quick: "quick";
            }>;
            label: z.ZodString;
            href: z.ZodString;
            linkType: z.ZodEnum<{
                internal: "internal";
                category: "category";
                external: "external";
            }>;
            parentId: z.ZodNullable<z.ZodString>;
            openInNewTab: z.ZodBoolean;
            sortOrder: z.ZodNumber;
        }, z.core.$strip>>;
        quick: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            menuId: z.ZodNullable<z.ZodString>;
            location: z.ZodEnum<{
                header: "header";
                footer: "footer";
                quick: "quick";
            }>;
            label: z.ZodString;
            href: z.ZodString;
            linkType: z.ZodEnum<{
                internal: "internal";
                category: "category";
                external: "external";
            }>;
            parentId: z.ZodNullable<z.ZodString>;
            openInNewTab: z.ZodBoolean;
            sortOrder: z.ZodNumber;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    categories: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            product: "product";
            post: "post";
        }>;
        parentId: z.ZodNullable<z.ZodString>;
        name: z.ZodString;
        slug: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicBootstrapResponse = z.infer<typeof PublicBootstrapResponseSchema>;

/**
 * Brand metadata returned by `GET /api/v1/public/branding`.
 * Mirrors `tm-admin/lib/brandKit.ts#TenantBrandMeta`.
 */
declare const TenantBrandMetaSchema: z.ZodObject<{
    name: z.ZodString;
    shortName: z.ZodString;
    tagline: z.ZodString;
    description: z.ZodString;
    primaryColor: z.ZodString;
    accentColor: z.ZodString;
    backgroundColor: z.ZodString;
    themeColor: z.ZodString;
    gradientFrom: z.ZodString;
    gradientTo: z.ZodString;
    monogram: z.ZodString;
}, z.core.$strip>;
type TenantBrandMeta = z.infer<typeof TenantBrandMetaSchema>;
/**
 * Resolved tenant branding icon/logo URLs returned by `GET /api/v1/public/branding`.
 * Mirrors `tm-admin/lib/brandKit.ts#TenantBrandAssets`.
 */
declare const TenantBrandAssetsSchema: z.ZodObject<{
    logo: z.ZodString;
    appleTouchIcon: z.ZodString;
    pwa192: z.ZodString;
    pwa384: z.ZodString;
    pwa512: z.ZodString;
    pwaMaskable192: z.ZodString;
    pwaMaskable512: z.ZodString;
}, z.core.$strip>;
type TenantBrandAssets = z.infer<typeof TenantBrandAssetsSchema>;
/**
 * Response contract for `GET /api/v1/public/branding`.
 */
declare const PublicBrandingResponseSchema: z.ZodObject<{
    version: z.ZodLiteral<"v1">;
    tenantCode: z.ZodString;
    brand: z.ZodObject<{
        name: z.ZodString;
        shortName: z.ZodString;
        tagline: z.ZodString;
        description: z.ZodString;
        primaryColor: z.ZodString;
        accentColor: z.ZodString;
        backgroundColor: z.ZodString;
        themeColor: z.ZodString;
        gradientFrom: z.ZodString;
        gradientTo: z.ZodString;
        monogram: z.ZodString;
    }, z.core.$strip>;
    assets: z.ZodObject<{
        logo: z.ZodString;
        appleTouchIcon: z.ZodString;
        pwa192: z.ZodString;
        pwa384: z.ZodString;
        pwa512: z.ZodString;
        pwaMaskable192: z.ZodString;
        pwaMaskable512: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
type PublicBrandingResponse = z.infer<typeof PublicBrandingResponseSchema>;

/**
 * Public Web Push VAPID capability response (`GET /api/v1/public/push-config`).
 * Never exposes `privateKey`.
 */
declare const PublicPushConfigResponseSchema: z.ZodObject<{
    enabled: z.ZodBoolean;
    vapidPublicKey: z.ZodString;
    requestId: z.ZodString;
}, z.core.$strip>;
type PublicPushConfigResponse = z.infer<typeof PublicPushConfigResponseSchema>;

declare const PublicProductsQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    locale: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicProductsQuery = z.infer<typeof PublicProductsQuerySchema>;
declare const PublicProductAttributeSchema: z.ZodObject<{
    k: z.ZodString;
    v: z.ZodString;
    g: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicProductAttribute = z.infer<typeof PublicProductAttributeSchema>;
declare const PublicProductVariantAttributeSchema: z.ZodObject<{
    k: z.ZodString;
    v: z.ZodString;
}, z.core.$strip>;
type PublicProductVariantAttribute = z.infer<typeof PublicProductVariantAttributeSchema>;
declare const PublicProductOptionSchema: z.ZodObject<{
    title: z.ZodString;
    code: z.ZodString;
    values: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
type PublicProductOption = z.infer<typeof PublicProductOptionSchema>;
/**
 * Public variant projection.
 * Deliberately excludes `costPrice` and `lastImportPrice`.
 * `price` / `compareAtPrice` reflect raw TM-Admin numeric values (`R-06` note).
 */
declare const PublicProductVariantSchema: z.ZodObject<{
    sku: z.ZodString;
    barcode: z.ZodString;
    label: z.ZodString;
    attributes: z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
    }, z.core.$strip>>;
    price: z.ZodNumber;
    compareAtPrice: z.ZodNumber;
    inStock: z.ZodBoolean;
    stock: z.ZodNumber;
    thumbnail: z.ZodString;
}, z.core.$strip>;
type PublicProductVariant = z.infer<typeof PublicProductVariantSchema>;
declare const PublicProductSeoSchema: z.ZodObject<{
    metaTitle: z.ZodString;
    metaDescription: z.ZodString;
    keywords: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
type PublicProductSeo = z.infer<typeof PublicProductSeoSchema>;
/**
 * Only `'active'` and `'out_of_stock'` products are publishable; `'draft'` is excluded.
 */
declare const PublicProductStatusSchema: z.ZodEnum<{
    active: "active";
    out_of_stock: "out_of_stock";
}>;
type PublicProductStatus = z.infer<typeof PublicProductStatusSchema>;
/**
 * Public product item contract returned by `GET /api/v1/public/products`.
 * Deliberately excludes internal `costPrice`, `lowStockThreshold`, `slugIndex`, and `editorPreference`.
 */
declare const PublicProductSchema: z.ZodObject<{
    id: z.ZodString;
    sku: z.ZodString;
    barcode: z.ZodString;
    uom: z.ZodString;
    productType: z.ZodEnum<{
        simple: "simple";
        variable: "variable";
    }>;
    name: z.ZodString;
    slug: z.ZodString;
    description: z.ZodString;
    categoryId: z.ZodString;
    categoryName: z.ZodString;
    price: z.ZodNumber;
    compareAtPrice: z.ZodNumber;
    inStock: z.ZodBoolean;
    stock: z.ZodNumber;
    status: z.ZodEnum<{
        active: "active";
        out_of_stock: "out_of_stock";
    }>;
    thumbnail: z.ZodString;
    gallery: z.ZodArray<z.ZodString>;
    tags: z.ZodArray<z.ZodString>;
    attributes: z.ZodArray<z.ZodObject<{
        k: z.ZodString;
        v: z.ZodString;
        g: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    options: z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        code: z.ZodString;
        values: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>;
    variants: z.ZodArray<z.ZodObject<{
        sku: z.ZodString;
        barcode: z.ZodString;
        label: z.ZodString;
        attributes: z.ZodArray<z.ZodObject<{
            k: z.ZodString;
            v: z.ZodString;
        }, z.core.$strip>>;
        price: z.ZodNumber;
        compareAtPrice: z.ZodNumber;
        inStock: z.ZodBoolean;
        stock: z.ZodNumber;
        thumbnail: z.ZodString;
    }, z.core.$strip>>;
    seo: z.ZodObject<{
        metaTitle: z.ZodString;
        metaDescription: z.ZodString;
        keywords: z.ZodArray<z.ZodString>;
    }, z.core.$strip>;
}, z.core.$strip>;
type PublicProduct = z.infer<typeof PublicProductSchema>;
declare const PublicProductsResponseSchema: z.ZodObject<{
    locale: z.ZodString;
    page: z.ZodNumber;
    limit: z.ZodNumber;
    total: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        sku: z.ZodString;
        barcode: z.ZodString;
        uom: z.ZodString;
        productType: z.ZodEnum<{
            simple: "simple";
            variable: "variable";
        }>;
        name: z.ZodString;
        slug: z.ZodString;
        description: z.ZodString;
        categoryId: z.ZodString;
        categoryName: z.ZodString;
        price: z.ZodNumber;
        compareAtPrice: z.ZodNumber;
        inStock: z.ZodBoolean;
        stock: z.ZodNumber;
        status: z.ZodEnum<{
            active: "active";
            out_of_stock: "out_of_stock";
        }>;
        thumbnail: z.ZodString;
        gallery: z.ZodArray<z.ZodString>;
        tags: z.ZodArray<z.ZodString>;
        attributes: z.ZodArray<z.ZodObject<{
            k: z.ZodString;
            v: z.ZodString;
            g: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        options: z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            code: z.ZodString;
            values: z.ZodArray<z.ZodString>;
        }, z.core.$strip>>;
        variants: z.ZodArray<z.ZodObject<{
            sku: z.ZodString;
            barcode: z.ZodString;
            label: z.ZodString;
            attributes: z.ZodArray<z.ZodObject<{
                k: z.ZodString;
                v: z.ZodString;
            }, z.core.$strip>>;
            price: z.ZodNumber;
            compareAtPrice: z.ZodNumber;
            inStock: z.ZodBoolean;
            stock: z.ZodNumber;
            thumbnail: z.ZodString;
        }, z.core.$strip>>;
        seo: z.ZodObject<{
            metaTitle: z.ZodString;
            metaDescription: z.ZodString;
            keywords: z.ZodArray<z.ZodString>;
        }, z.core.$strip>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicProductsResponse = z.infer<typeof PublicProductsResponseSchema>;

declare const PublicPagesQuerySchema: z.ZodObject<{
    locale: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicPagesQuery = z.infer<typeof PublicPagesQuerySchema>;
declare const PublicPageTemplateSchema: z.ZodEnum<{
    standard: "standard";
    landing: "landing";
    policy: "policy";
    contact: "contact";
}>;
type PublicPageTemplate = z.infer<typeof PublicPageTemplateSchema>;
declare const PublicPageSeoSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
}, z.core.$strip>;
type PublicPageSeo = z.infer<typeof PublicPageSeoSchema>;
/**
 * Published static page DTO (`GET /api/v1/public/pages`).
 */
declare const PublicStaticPageSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    slug: z.ZodString;
    body: z.ZodString;
    template: z.ZodEnum<{
        standard: "standard";
        landing: "landing";
        policy: "policy";
        contact: "contact";
    }>;
    showInSitemap: z.ZodBoolean;
    seo: z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
    }, z.core.$strip>;
    updatedAt: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>]>;
}, z.core.$strip>;
type PublicStaticPage = z.infer<typeof PublicStaticPageSchema>;
declare const PublicPagesResponseSchema: z.ZodObject<{
    locale: z.ZodString;
    total: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        slug: z.ZodString;
        body: z.ZodString;
        template: z.ZodEnum<{
            standard: "standard";
            landing: "landing";
            policy: "policy";
            contact: "contact";
        }>;
        showInSitemap: z.ZodBoolean;
        seo: z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
        }, z.core.$strip>;
        updatedAt: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>]>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicPagesResponse = z.infer<typeof PublicPagesResponseSchema>;

declare const PublicPostsQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    locale: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicPostsQuery = z.infer<typeof PublicPostsQuerySchema>;
declare const PublicPostFormatSchema: z.ZodEnum<{
    gallery: "gallery";
    standard: "standard";
    video: "video";
    audio: "audio";
    quote: "quote";
    link: "link";
    dynamic: "dynamic";
}>;
type PublicPostFormat = z.infer<typeof PublicPostFormatSchema>;
/**
 * Published post DTO (`GET /api/v1/public/posts`).
 */
declare const PublicPostSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    slug: z.ZodString;
    excerpt: z.ZodString;
    body: z.ZodString;
    thumbnail: z.ZodString;
    gallery: z.ZodArray<z.ZodString>;
    format: z.ZodEnum<{
        gallery: "gallery";
        standard: "standard";
        video: "video";
        audio: "audio";
        quote: "quote";
        link: "link";
        dynamic: "dynamic";
    }>;
    tags: z.ZodArray<z.ZodString>;
    category: z.ZodString;
    author: z.ZodString;
    updatedAt: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>]>;
}, z.core.$strip>;
type PublicPost = z.infer<typeof PublicPostSchema>;
declare const PublicPostsResponseSchema: z.ZodObject<{
    locale: z.ZodString;
    page: z.ZodNumber;
    limit: z.ZodNumber;
    total: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        slug: z.ZodString;
        excerpt: z.ZodString;
        body: z.ZodString;
        thumbnail: z.ZodString;
        gallery: z.ZodArray<z.ZodString>;
        format: z.ZodEnum<{
            gallery: "gallery";
            standard: "standard";
            video: "video";
            audio: "audio";
            quote: "quote";
            link: "link";
            dynamic: "dynamic";
        }>;
        tags: z.ZodArray<z.ZodString>;
        category: z.ZodString;
        author: z.ZodString;
        updatedAt: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>]>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicPostsResponse = z.infer<typeof PublicPostsResponseSchema>;

declare const PublicRedirectsQuerySchema: z.ZodObject<{
    path: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PublicRedirectsQuery = z.infer<typeof PublicRedirectsQuerySchema>;
declare const RedirectStatusCodeSchema: z.ZodUnion<readonly [z.ZodLiteral<301>, z.ZodLiteral<302>, z.ZodLiteral<307>, z.ZodLiteral<308>]>;
type RedirectStatusCode = z.infer<typeof RedirectStatusCodeSchema>;
declare const RedirectMatchTypeSchema: z.ZodEnum<{
    prefix: "prefix";
    exact: "exact";
}>;
type RedirectMatchType = z.infer<typeof RedirectMatchTypeSchema>;
/**
 * Safe public redirect rule (`GET /api/v1/public/redirects`).
 * Deliberately excludes internal `hits`, `note`, and `legacySource`.
 */
declare const PublicRedirectRuleSchema: z.ZodObject<{
    fromPath: z.ZodString;
    toPath: z.ZodString;
    statusCode: z.ZodUnion<readonly [z.ZodLiteral<301>, z.ZodLiteral<302>, z.ZodLiteral<307>, z.ZodLiteral<308>]>;
    matchType: z.ZodEnum<{
        prefix: "prefix";
        exact: "exact";
    }>;
}, z.core.$strip>;
type PublicRedirectRule = z.infer<typeof PublicRedirectRuleSchema>;
declare const PublicRedirectLookupResponseSchema: z.ZodObject<{
    matched: z.ZodBoolean;
    path: z.ZodString;
    redirect: z.ZodNullable<z.ZodObject<{
        fromPath: z.ZodString;
        toPath: z.ZodString;
        statusCode: z.ZodUnion<readonly [z.ZodLiteral<301>, z.ZodLiteral<302>, z.ZodLiteral<307>, z.ZodLiteral<308>]>;
        matchType: z.ZodEnum<{
            prefix: "prefix";
            exact: "exact";
        }>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicRedirectLookupResponse = z.infer<typeof PublicRedirectLookupResponseSchema>;
declare const PublicRedirectListResponseSchema: z.ZodObject<{
    total: z.ZodNumber;
    items: z.ZodArray<z.ZodObject<{
        fromPath: z.ZodString;
        toPath: z.ZodString;
        statusCode: z.ZodUnion<readonly [z.ZodLiteral<301>, z.ZodLiteral<302>, z.ZodLiteral<307>, z.ZodLiteral<308>]>;
        matchType: z.ZodEnum<{
            prefix: "prefix";
            exact: "exact";
        }>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type PublicRedirectListResponse = z.infer<typeof PublicRedirectListResponseSchema>;

declare const PublicInquiryTypeSchema: z.ZodEnum<{
    contact: "contact";
    wholesale: "wholesale";
    warranty: "warranty";
    support: "support";
}>;
type PublicInquiryType = z.infer<typeof PublicInquiryTypeSchema>;
/**
 * Public inquiry submission payload (`POST /api/v1/public/inquiries`).
 * Strips any client-supplied internal fields (`status`, `priority`, `assignee`, `internalNote`, `source`).
 */
declare const PublicCreateInquiryRequestSchema: z.ZodObject<{
    type: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        contact: "contact";
        wholesale: "wholesale";
        warranty: "warranty";
        support: "support";
    }>>>;
    customerName: z.ZodString;
    phone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    email: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    company: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    subject: z.ZodString;
    message: z.ZodString;
}, z.core.$strip>;
type PublicCreateInquiryRequest = z.infer<typeof PublicCreateInquiryRequestSchema>;
type PublicCreateInquiryInput = z.input<typeof PublicCreateInquiryRequestSchema>;
declare const PublicCreateInquiryResponseSchema: z.ZodObject<{
    ok: z.ZodLiteral<true>;
    ticketCode: z.ZodString;
    status: z.ZodLiteral<"new">;
    createdAt: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>]>;
}, z.core.$strip>;
type PublicCreateInquiryResponse = z.infer<typeof PublicCreateInquiryResponseSchema>;

interface PublicAdminClientOptions {
    /** Base origin (e.g. `https://admin.example.com`). Trailing slashes are trimmed. */
    baseUrl: string;
    /** Optional custom `fetch` implementation (for tests, Next.js `fetch` options, or SSR instrumentation). */
    fetch?: typeof globalThis.fetch;
    /** Default headers attached to every public request (must NOT contain secrets for browser clients). */
    headers?: Record<string, string>;
    /** Default locale passed when per-call locale is omitted. */
    defaultLocale?: string;
}
interface PublicRequestOptions {
    signal?: AbortSignal;
    headers?: Record<string, string>;
}
interface PublicAdminClient {
    getBootstrap(query?: PublicBootstrapQuery, options?: PublicRequestOptions): Promise<PublicBootstrapResponse>;
    getBranding(options?: PublicRequestOptions): Promise<PublicBrandingResponse>;
    getPushConfig(options?: PublicRequestOptions): Promise<PublicPushConfigResponse>;
    getProducts(query?: PublicProductsQuery, options?: PublicRequestOptions): Promise<PublicProductsResponse>;
    getPages(query?: PublicPagesQuery, options?: PublicRequestOptions): Promise<PublicPagesResponse>;
    getPosts(query?: PublicPostsQuery, options?: PublicRequestOptions): Promise<PublicPostsResponse>;
    lookupRedirect(path: string, options?: PublicRequestOptions): Promise<PublicRedirectLookupResponse>;
    listRedirects(options?: PublicRequestOptions): Promise<PublicRedirectListResponse>;
    submitInquiry(input: PublicCreateInquiryInput, options?: PublicRequestOptions): Promise<PublicCreateInquiryResponse>;
}
/**
 * Validates any outgoing or incoming public contract payload against its canonical Zod v1 schema.
 * Useful in both TM-Admin route serializers/tests and TM-Site BFF callers.
 */
declare function parsePublicContract<TSchema extends z.ZodTypeAny>(schema: TSchema, payload: unknown): z.infer<TSchema>;
/**
 * Framework-agnostic, SSR/browser-safe client for TM-Admin `/api/v1/public/*` endpoints.
 * Automatically validates inputs and parses responses using the shared v1 Zod contracts.
 */
declare function createPublicAdminClient(config: PublicAdminClientOptions): PublicAdminClient;

export { type PublicPost as $, type PublicInquiryType as A, PublicInquiryTypeSchema as B, type PublicLanguage as C, PublicLanguageSchema as D, type PublicLocalizationConfig as E, PublicLocalizationConfigSchema as F, type PublicMeasurementUnit as G, PublicMeasurementUnitSchema as H, type PublicMenuItem as I, PublicMenuItemSchema as J, type PublicMenuLinkType as K, PublicMenuLinkTypeSchema as L, type PublicMenuLocation as M, PublicMenuLocationSchema as N, type PublicMenusByLocation as O, type PublicAdminClient as P, PublicMenusByLocationSchema as Q, type PublicNumberFormat as R, PublicNumberFormatSchema as S, type PublicPageSeo as T, PublicPageSeoSchema as U, type PublicPageTemplate as V, PublicPageTemplateSchema as W, type PublicPagesQuery as X, PublicPagesQuerySchema as Y, type PublicPagesResponse as Z, PublicPagesResponseSchema as _, type PublicAdminClientOptions as a, type PublicPostFormat as a0, PublicPostFormatSchema as a1, PublicPostSchema as a2, type PublicPostsQuery as a3, PublicPostsQuerySchema as a4, type PublicPostsResponse as a5, PublicPostsResponseSchema as a6, type PublicProduct as a7, type PublicProductAttribute as a8, PublicProductAttributeSchema as a9, type PublicSeoConfig as aA, PublicSeoConfigSchema as aB, type PublicStaticPage as aC, PublicStaticPageSchema as aD, type PublicTimeFormat as aE, PublicTimeFormatSchema as aF, type PublicUrlStrategy as aG, PublicUrlStrategySchema as aH, type RedirectMatchType as aI, RedirectMatchTypeSchema as aJ, type RedirectStatusCode as aK, RedirectStatusCodeSchema as aL, type TenantBrandAssets as aM, TenantBrandAssetsSchema as aN, type TenantBrandMeta as aO, TenantBrandMetaSchema as aP, createPublicAdminClient as aQ, parsePublicContract as aR, type PublicProductOption as aa, PublicProductOptionSchema as ab, PublicProductSchema as ac, type PublicProductSeo as ad, PublicProductSeoSchema as ae, type PublicProductStatus as af, PublicProductStatusSchema as ag, type PublicProductVariant as ah, type PublicProductVariantAttribute as ai, PublicProductVariantAttributeSchema as aj, PublicProductVariantSchema as ak, type PublicProductsQuery as al, PublicProductsQuerySchema as am, type PublicProductsResponse as an, PublicProductsResponseSchema as ao, type PublicPushConfigResponse as ap, PublicPushConfigResponseSchema as aq, type PublicRedirectListResponse as ar, PublicRedirectListResponseSchema as as, type PublicRedirectLookupResponse as at, PublicRedirectLookupResponseSchema as au, type PublicRedirectRule as av, PublicRedirectRuleSchema as aw, type PublicRedirectsQuery as ax, PublicRedirectsQuerySchema as ay, type PublicRequestOptions as az, type PublicBootstrapQuery as b, PublicBootstrapQuerySchema as c, type PublicBootstrapResponse as d, PublicBootstrapResponseSchema as e, type PublicBrandingResponse as f, PublicBrandingResponseSchema as g, type PublicCategory as h, PublicCategorySchema as i, type PublicCompanyInfo as j, PublicCompanyInfoSchema as k, type PublicCreateInquiryInput as l, type PublicCreateInquiryRequest as m, PublicCreateInquiryRequestSchema as n, type PublicCreateInquiryResponse as o, PublicCreateInquiryResponseSchema as p, type PublicCurrencyConfig as q, PublicCurrencyConfigSchema as r, type PublicCurrencyRate as s, PublicCurrencyRateSchema as t, type PublicDateFormat as u, PublicDateFormatSchema as v, type PublicDateTimeConfig as w, PublicDateTimeConfigSchema as x, type PublicFirstDayOfWeek as y, PublicFirstDayOfWeekSchema as z };
