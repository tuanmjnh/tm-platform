import { z } from 'zod';

declare const PaginationParamsSchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodNumber>;
    limit: z.ZodOptional<z.ZodNumber>;
    sort: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodEnum<{
        asc: "asc";
        desc: "desc";
    }>>;
}, z.core.$strip>;
type PaginationParams = z.infer<typeof PaginationParamsSchema>;
declare const ApiErrorSchema: z.ZodObject<{
    code: z.ZodString;
    message: z.ZodString;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>;
}, z.core.$strip>;
type ApiError = z.infer<typeof ApiErrorSchema>;
declare const ApiResponseSchema: <T extends z.ZodTypeAny>(dataSchema: T) => z.ZodObject<{
    success: z.ZodBoolean;
    data: z.ZodOptional<T>;
    error: z.ZodOptional<z.ZodObject<{
        code: z.ZodString;
        message: z.ZodString;
        details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>;
    }, z.core.$strip>>;
    meta: z.ZodOptional<z.ZodObject<{
        page: z.ZodOptional<z.ZodNumber>;
        limit: z.ZodOptional<z.ZodNumber>;
        total: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type ApiResponse<T> = {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: {
        page?: number;
        limit?: number;
        total?: number;
    };
};

/** Hybrid AI provider contracts (plan §6.3). Metadata only — no secrets. */
declare const AIConnectionModeSchema: z.ZodEnum<{
    hub: "hub";
    app: "app";
    local: "local";
}>;
type AIConnectionMode = z.infer<typeof AIConnectionModeSchema>;
declare const AIProviderProtocolSchema: z.ZodEnum<{
    custom: "custom";
    "openai-compatible": "openai-compatible";
    anthropic: "anthropic";
    google: "google";
}>;
type AIProviderProtocol = z.infer<typeof AIProviderProtocolSchema>;
declare const AIConnectionOwnerTypeSchema: z.ZodEnum<{
    hub: "hub";
    app: "app";
    device: "device";
}>;
type AIConnectionOwnerType = z.infer<typeof AIConnectionOwnerTypeSchema>;
declare const ProviderDefinitionSchema: z.ZodObject<{
    providerId: z.ZodString;
    displayName: z.ZodString;
    protocol: z.ZodEnum<{
        custom: "custom";
        "openai-compatible": "openai-compatible";
        anthropic: "anthropic";
        google: "google";
    }>;
    capabilities: z.ZodArray<z.ZodString>;
    isEnabled: z.ZodBoolean;
}, z.core.$strip>;
type ProviderDefinition = z.infer<typeof ProviderDefinitionSchema>;
declare const ModelDefinitionSchema: z.ZodObject<{
    providerId: z.ZodString;
    modelId: z.ZodString;
    displayName: z.ZodString;
    contextLength: z.ZodOptional<z.ZodNumber>;
    capabilities: z.ZodArray<z.ZodString>;
    metadataVersion: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type ModelDefinition = z.infer<typeof ModelDefinitionSchema>;
declare const AIConnectionMetadataSchema: z.ZodObject<{
    id: z.ZodString;
    ownerType: z.ZodEnum<{
        hub: "hub";
        app: "app";
        device: "device";
    }>;
    ownerId: z.ZodString;
    providerId: z.ZodString;
    mode: z.ZodEnum<{
        hub: "hub";
        app: "app";
        local: "local";
    }>;
    baseUrl: z.ZodOptional<z.ZodString>;
    credentialRef: z.ZodOptional<z.ZodString>;
    isActive: z.ZodBoolean;
}, z.core.$strip>;
type AIConnectionMetadata = z.infer<typeof AIConnectionMetadataSchema>;

declare const ProviderCategorySchema: z.ZodEnum<{
    ai: "ai";
    storage: "storage";
    auth: "auth";
    database: "database";
    notification: "notification";
}>;
declare const ProviderMaturitySchema: z.ZodEnum<{
    stable: "stable";
    beta: "beta";
    experimental: "experimental";
    deprecated: "deprecated";
}>;
declare const ProviderCapabilityValueSchema: z.ZodUnion<readonly [z.ZodBoolean, z.ZodLiteral<"conditional">]>;
declare const ProviderConfigFieldTypeSchema: z.ZodEnum<{
    number: "number";
    boolean: "boolean";
    url: "url";
    text: "text";
    secret: "secret";
    select: "select";
    json: "json";
}>;
declare const ProviderConfigFieldOptionSchema: z.ZodObject<{
    label: z.ZodString;
    value: z.ZodString;
}, z.core.$strip>;
declare const ProviderConfigFieldSchemaValidator: z.ZodObject<{
    key: z.ZodString;
    label: z.ZodString;
    type: z.ZodEnum<{
        number: "number";
        boolean: "boolean";
        url: "url";
        text: "text";
        secret: "secret";
        select: "select";
        json: "json";
    }>;
    required: z.ZodOptional<z.ZodBoolean>;
    secret: z.ZodOptional<z.ZodBoolean>;
    defaultValue: z.ZodOptional<z.ZodUnknown>;
    options: z.ZodOptional<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        value: z.ZodString;
    }, z.core.$strip>>>;
    description: z.ZodOptional<z.ZodString>;
    envVar: z.ZodOptional<z.ZodString>;
    placeholder: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const ProviderDescriptorSchema: z.ZodObject<{
    id: z.ZodString;
    category: z.ZodEnum<{
        ai: "ai";
        storage: "storage";
        auth: "auth";
        database: "database";
        notification: "notification";
    }>;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    website: z.ZodOptional<z.ZodString>;
    docsUrl: z.ZodOptional<z.ZodString>;
    protocol: z.ZodString;
    adapterVersion: z.ZodOptional<z.ZodString>;
    configSchema: z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
        type: z.ZodEnum<{
            number: "number";
            boolean: "boolean";
            url: "url";
            text: "text";
            secret: "secret";
            select: "select";
            json: "json";
        }>;
        required: z.ZodOptional<z.ZodBoolean>;
        secret: z.ZodOptional<z.ZodBoolean>;
        defaultValue: z.ZodOptional<z.ZodUnknown>;
        options: z.ZodOptional<z.ZodArray<z.ZodObject<{
            label: z.ZodString;
            value: z.ZodString;
        }, z.core.$strip>>>;
        description: z.ZodOptional<z.ZodString>;
        envVar: z.ZodOptional<z.ZodString>;
        placeholder: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    capabilities: z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodBoolean, z.ZodLiteral<"conditional">]>>;
    maturity: z.ZodEnum<{
        stable: "stable";
        beta: "beta";
        experimental: "experimental";
        deprecated: "deprecated";
    }>;
    aliases: z.ZodOptional<z.ZodArray<z.ZodString>>;
    deprecatedBy: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const ProviderHealthStatusSchema: z.ZodEnum<{
    configured: "configured";
    credentials_valid: "credentials_valid";
    reachable: "reachable";
    healthy: "healthy";
    capability_verified: "capability_verified";
    degraded: "degraded";
    offline: "offline";
    auth_failed: "auth_failed";
    rate_limited: "rate_limited";
    unconfigured: "unconfigured";
}>;
declare const ProviderDiagnosticsSchema: z.ZodObject<{
    status: z.ZodEnum<{
        configured: "configured";
        credentials_valid: "credentials_valid";
        reachable: "reachable";
        healthy: "healthy";
        capability_verified: "capability_verified";
        degraded: "degraded";
        offline: "offline";
        auth_failed: "auth_failed";
        rate_limited: "rate_limited";
        unconfigured: "unconfigured";
    }>;
    ok: z.ZodBoolean;
    checkedAt: z.ZodString;
    latencyMs: z.ZodOptional<z.ZodNumber>;
    errorCode: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
declare const ConfigTrustLayerSchema: z.ZodEnum<{
    app: "app";
    defaults: "defaults";
    env: "env";
    tenant: "tenant";
    user: "user";
    request: "request";
}>;

export { type AIConnectionMetadata, AIConnectionMetadataSchema, type AIConnectionMode, AIConnectionModeSchema, type AIConnectionOwnerType, AIConnectionOwnerTypeSchema, type AIProviderProtocol, AIProviderProtocolSchema, type ApiError, ApiErrorSchema, type ApiResponse, ApiResponseSchema, ConfigTrustLayerSchema, type ModelDefinition, ModelDefinitionSchema, type PaginationParams, PaginationParamsSchema, ProviderCapabilityValueSchema, ProviderCategorySchema, ProviderConfigFieldOptionSchema, ProviderConfigFieldSchemaValidator, ProviderConfigFieldTypeSchema, type ProviderDefinition, ProviderDefinitionSchema, ProviderDescriptorSchema, ProviderDiagnosticsSchema, ProviderHealthStatusSchema, ProviderMaturitySchema };
