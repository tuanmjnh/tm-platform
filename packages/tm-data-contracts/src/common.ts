import { z } from 'zod'

export const DATA_CONTRACT_SCHEMA_VERSION = '1.1.0' as const

const RESERVED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Validated safe key for persisted localized records. Prevents prototype pollution.
 */
export const SafeLocaleKeySchema = z
  .string()
  .trim()
  .min(1)
  .refine((v) => !RESERVED_KEYS.has(v), 'Reserved prototype key')

/**
 * Accepts persisted Map<string, string> (from un-leaned Mongoose Docs) or plain JSON objects
 * and normalizes into a safe `Record<string, string>`.
 */
export const PersistedLocalizedRecordSchema = z
  .union([z.instanceof(Map), z.record(z.string(), z.unknown())])
  .transform((val) => {
    const out: Record<string, string> = {}
    const entries: Iterable<[unknown, unknown]> =
      val instanceof Map ? val.entries() : Object.entries(val)
    for (const [k, raw] of entries) {
      if (typeof k !== 'string') continue
      const key = k.trim()
      if (!key || RESERVED_KEYS.has(key)) continue
      if (typeof raw === 'string') {
        out[key] = raw
      } else if (typeof raw === 'number' || typeof raw === 'boolean') {
        out[key] = String(raw)
      }
    }
    return out
  })

export type PersistedLocalizedRecord = Record<string, string>

/**
 * Accepts MongoDB ObjectId instances, string IDs, or objects implementing `toString()`
 * and normalizes `_id` across driver / Mongoose `.lean()` boundaries to string.
 */
export const PersistedObjectIdSchema = z.union([
  z.string().trim().min(1),
  z
    .object({ toString: z.unknown() })
    .refine(
      (v) => typeof (v as { toString?: unknown }).toString === 'function',
      'Invalid ObjectId-like value'
    )
    .transform((v) => String((v as { toString(): string }).toString()))
])
export type PersistedObjectId = string

/**
 * Accepts ISO date strings, JS `Date` instances, or epoch timestamps (`Date.now()`)
 * and normalizes to ISO-8601 strings.
 */
export const PersistedTimestampSchema = z.union([
  z.string().min(1),
  z.date().transform((d) => d.toISOString()),
  z.number().finite().transform((ms) => new Date(ms).toISOString())
])
export type PersistedTimestamp = string

export const SlugIndexEntryDocSchema = z.object({
  locale: z.string().trim().min(1),
  value: z.string().trim()
})
export type SlugIndexEntryDoc = z.infer<typeof SlugIndexEntryDocSchema>

export const PersistedSoftDeleteFieldsSchema = z.object({
  isDeleted: z.boolean().optional(),
  deletedAt: PersistedTimestampSchema.nullable().optional(),
  deletedBy: z.string().optional()
})
export type PersistedSoftDeleteFields = z.infer<typeof PersistedSoftDeleteFieldsSchema>

export const DataSensitivitySchema = z.enum([
  'public-safe',
  'internal-mixed',
  'sensitive-restricted'
])
export type DataSensitivity = z.infer<typeof DataSensitivitySchema>

export const SoftDeleteConventionSchema = z.enum([
  'isDeleted_flag',
  'isDeleted_and_deletedAt',
  'none'
])
export type SoftDeleteConvention = z.infer<typeof SoftDeleteConventionSchema>

export interface CollectionIndexSpec {
  fields: Record<string, 1 | -1>
  unique?: boolean
  sparse?: boolean
  notes?: string
}

export interface CollectionContractMeta {
  collectionName: string
  legacyAliases: readonly string[]
  contractSchema: string
  schemaVersion: string
  domain: 'config' | 'navigation' | 'catalog' | 'content' | 'commerce' | 'media'
  priority: 'P0' | 'P1'
  description: string
  ownerApp: 'tm-admin' | 'shared-pending-d5'
  readers: readonly string[]
  writers: readonly string[]
  sensitivity: DataSensitivity
  privateFields: readonly string[]
  softDelete: SoftDeleteConvention
  timestamps: boolean
  objectIdBoundary: string
  references: readonly string[]
  indexes: readonly CollectionIndexSpec[]
  compatibilityNotes: string
}
