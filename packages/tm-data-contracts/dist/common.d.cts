import { z } from 'zod';

declare const DATA_CONTRACT_SCHEMA_VERSION: "1.2.0";
/**
 * Validated safe key for persisted localized records. Prevents prototype pollution.
 */
declare const SafeLocaleKeySchema: z.ZodString;
/**
 * Accepts persisted Map<string, string> (from un-leaned Mongoose Docs) or plain JSON objects
 * and normalizes into a safe `Record<string, string>`.
 */
declare const PersistedLocalizedRecordSchema: z.ZodPipe<z.ZodUnion<readonly [z.ZodInstanceOf<Map<unknown, unknown>>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>, z.ZodTransform<Record<string, string>, Record<string, unknown> | Map<unknown, unknown>>>;
type PersistedLocalizedRecord = Record<string, string>;
/**
 * Accepts MongoDB ObjectId instances, string IDs, or objects implementing `toString()`
 * and normalizes `_id` across driver / Mongoose `.lean()` boundaries to string.
 */
declare const PersistedObjectIdSchema: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodObject<{
    toString: z.ZodUnknown;
}, z.core.$strip>, z.ZodTransform<string, {
    toString: unknown;
}>>]>;
type PersistedObjectId = string;
/**
 * Accepts ISO date strings, JS `Date` instances, or epoch timestamps (`Date.now()`)
 * and normalizes to ISO-8601 strings.
 */
declare const PersistedTimestampSchema: z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>;
type PersistedTimestamp = string;
declare const SlugIndexEntryDocSchema: z.ZodObject<{
    locale: z.ZodString;
    value: z.ZodString;
}, z.core.$strip>;
type SlugIndexEntryDoc = z.infer<typeof SlugIndexEntryDocSchema>;
declare const PersistedSoftDeleteFieldsSchema: z.ZodObject<{
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    deletedAt: z.ZodOptional<z.ZodNullable<z.ZodUnion<readonly [z.ZodString, z.ZodPipe<z.ZodDate, z.ZodTransform<string, Date>>, z.ZodPipe<z.ZodNumber, z.ZodTransform<string, number>>]>>>;
    deletedBy: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type PersistedSoftDeleteFields = z.infer<typeof PersistedSoftDeleteFieldsSchema>;
declare const DataSensitivitySchema: z.ZodEnum<{
    "public-safe": "public-safe";
    "internal-mixed": "internal-mixed";
    "sensitive-restricted": "sensitive-restricted";
}>;
type DataSensitivity = z.infer<typeof DataSensitivitySchema>;
declare const SoftDeleteConventionSchema: z.ZodEnum<{
    isDeleted_flag: "isDeleted_flag";
    isDeleted_and_deletedAt: "isDeleted_and_deletedAt";
    none: "none";
}>;
type SoftDeleteConvention = z.infer<typeof SoftDeleteConventionSchema>;
interface CollectionIndexSpec {
    fields: Record<string, 1 | -1>;
    unique?: boolean;
    sparse?: boolean;
    notes?: string;
}
interface CollectionContractMeta {
    collectionName: string;
    legacyAliases: readonly string[];
    contractSchema: string;
    schemaVersion: string;
    domain: 'config' | 'navigation' | 'catalog' | 'content' | 'commerce' | 'media';
    priority: 'P0' | 'P1';
    description: string;
    ownerApp: 'tm-admin' | 'shared-pending-d5';
    readers: readonly string[];
    writers: readonly string[];
    sensitivity: DataSensitivity;
    privateFields: readonly string[];
    softDelete: SoftDeleteConvention;
    timestamps: boolean;
    objectIdBoundary: string;
    references: readonly string[];
    indexes: readonly CollectionIndexSpec[];
    compatibilityNotes: string;
}

export { type CollectionContractMeta, type CollectionIndexSpec, DATA_CONTRACT_SCHEMA_VERSION, type DataSensitivity, DataSensitivitySchema, type PersistedLocalizedRecord, PersistedLocalizedRecordSchema, type PersistedObjectId, PersistedObjectIdSchema, type PersistedSoftDeleteFields, PersistedSoftDeleteFieldsSchema, type PersistedTimestamp, PersistedTimestampSchema, SafeLocaleKeySchema, type SlugIndexEntryDoc, SlugIndexEntryDocSchema, type SoftDeleteConvention, SoftDeleteConventionSchema };
