import { z } from 'zod';

/** Wire version identifier for settled public routes under `/api/v1/public/*`. */
declare const PUBLIC_API_CONTRACT_VERSION: "v1";
/**
 * Validated BCP-47-like lowercase locale code matching TM-Admin `localeCodeSchema`.
 * Rejects prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
 */
declare const LocaleCodeSchema: z.ZodString;
type LocaleCode = z.infer<typeof LocaleCodeSchema>;
declare const LocalizedTextSchema: z.ZodRecord<z.ZodString, z.ZodString>;
type LocalizedText = z.infer<typeof LocalizedTextSchema>;
/**
 * Accepts ISO date strings or Date instances (on the Node producer side) and
 * normalizes Date instances into ISO-8601 strings over JSON.
 */
declare const PublicTimestampSchema: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>]>;
type PublicTimestamp = z.infer<typeof PublicTimestampSchema>;
declare const PublicPaginationQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
type PublicPaginationQuery = z.infer<typeof PublicPaginationQuerySchema>;
/**
 * Standard error body returned by TM-Admin `/api/v1/public/*` endpoints.
 */
declare const PublicApiErrorSchema: z.ZodObject<{
    error: z.ZodString;
    details: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>>;
    enabled: z.ZodOptional<z.ZodBoolean>;
    connected: z.ZodOptional<z.ZodBoolean>;
    found: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
type PublicApiError = z.infer<typeof PublicApiErrorSchema>;
type PublicAdminErrorCode = 'http_error' | 'invalid_json' | 'invalid_response_contract' | 'invalid_request_input';
declare class PublicAdminClientError extends Error {
    readonly status: number;
    readonly code: PublicAdminErrorCode;
    readonly details?: Record<string, string[]>;
    constructor(message: string, options: {
        status: number;
        code: PublicAdminErrorCode;
        details?: Record<string, string[]>;
        cause?: unknown;
    });
}
/**
 * Known internal/sensitive fields that MUST NEVER appear in any public DTO.
 */
declare const FORBIDDEN_PUBLIC_FIELDS: readonly ["costPrice", "lastImportPrice", "unitCost", "lowStockThreshold", "passwordHash", "privateKey", "internalNote", "assignee", "slugIndex", "editorPreference", "isDeleted", "__v"];
type ForbiddenPublicField = (typeof FORBIDDEN_PUBLIC_FIELDS)[number];
/**
 * Recursively scans a candidate payload and returns JSON paths of any forbidden
 * private/internal keys present (used by producer and privacy tests).
 */
declare function findForbiddenPublicFields(payload: unknown, forbiddenKeys?: readonly string[], path?: string): string[];
/**
 * Throws an Error if a payload contains any forbidden internal or sensitive keys.
 */
declare function assertNoPrivatePublicFields(payload: unknown, forbiddenKeys?: readonly string[]): void;

export { FORBIDDEN_PUBLIC_FIELDS, type ForbiddenPublicField, type LocaleCode, LocaleCodeSchema, type LocalizedText, LocalizedTextSchema, PUBLIC_API_CONTRACT_VERSION, PublicAdminClientError, type PublicAdminErrorCode, type PublicApiError, PublicApiErrorSchema, type PublicPaginationQuery, PublicPaginationQuerySchema, type PublicTimestamp, PublicTimestampSchema, assertNoPrivatePublicFields, findForbiddenPublicFields };
