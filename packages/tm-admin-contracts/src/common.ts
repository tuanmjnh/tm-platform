import { z } from 'zod'

/** Wire version identifier for settled public routes under `/api/v1/public/*`. */
export const PUBLIC_API_CONTRACT_VERSION = 'v1' as const

const RESERVED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Validated BCP-47-like lowercase locale code matching TM-Admin `localeCodeSchema`.
 * Rejects prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
 */
export const LocaleCodeSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z]{2,8}(?:-[a-z0-9]{2,8})?$/, 'Invalid locale code')
  .refine((v) => !RESERVED_KEYS.has(v), 'Reserved key')

export type LocaleCode = z.infer<typeof LocaleCodeSchema>

export const LocalizedTextSchema = z.record(LocaleCodeSchema, z.string().max(4000))
export type LocalizedText = z.infer<typeof LocalizedTextSchema>

/**
 * Accepts ISO date strings or Date instances (on the Node producer side) and
 * normalizes Date instances into ISO-8601 strings over JSON.
 */
export const PublicTimestampSchema = z.union([
  z.string().min(1),
  z.date().transform((d) => d.toISOString())
])
export type PublicTimestamp = z.infer<typeof PublicTimestampSchema>

export const PublicPaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
})
export type PublicPaginationQuery = z.infer<typeof PublicPaginationQuerySchema>

/**
 * Standard error body returned by TM-Admin `/api/v1/public/*` endpoints.
 */
export const PublicApiErrorSchema = z.object({
  error: z.string(),
  details: z.record(z.string(), z.array(z.string())).optional(),
  enabled: z.boolean().optional(),
  connected: z.boolean().optional(),
  found: z.boolean().optional()
})
export type PublicApiError = z.infer<typeof PublicApiErrorSchema>

export type PublicAdminErrorCode =
  | 'http_error'
  | 'invalid_json'
  | 'invalid_response_contract'
  | 'invalid_request_input'

export class PublicAdminClientError extends Error {
  readonly status: number
  readonly code: PublicAdminErrorCode
  readonly details?: Record<string, string[]>

  constructor(
    message: string,
    options: {
      status: number
      code: PublicAdminErrorCode
      details?: Record<string, string[]>
      cause?: unknown
    }
  ) {
    super(message, { cause: options.cause })
    this.name = 'PublicAdminClientError'
    this.status = options.status
    this.code = options.code
    this.details = options.details
  }
}

/**
 * Known internal/sensitive fields that MUST NEVER appear in any public DTO.
 */
export const FORBIDDEN_PUBLIC_FIELDS = [
  'costPrice',
  'lastImportPrice',
  'unitCost',
  'lowStockThreshold',
  'passwordHash',
  'privateKey',
  'internalNote',
  'assignee',
  'slugIndex',
  'editorPreference',
  'isDeleted',
  '__v'
] as const

export type ForbiddenPublicField = (typeof FORBIDDEN_PUBLIC_FIELDS)[number]

/**
 * Recursively scans a candidate payload and returns JSON paths of any forbidden
 * private/internal keys present (used by producer and privacy tests).
 */
export function findForbiddenPublicFields(
  payload: unknown,
  forbiddenKeys: readonly string[] = FORBIDDEN_PUBLIC_FIELDS,
  path = '$'
): string[] {
  const hits: string[] = []
  if (!payload || typeof payload !== 'object') return hits

  if (Array.isArray(payload)) {
    for (let i = 0; i < payload.length; i++) {
      hits.push(...findForbiddenPublicFields(payload[i], forbiddenKeys, `${path}[${i}]`))
    }
    return hits
  }

  const forbiddenSet = new Set(forbiddenKeys)
  for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
    const nextPath = `${path}.${key}`
    if (forbiddenSet.has(key)) {
      hits.push(nextPath)
    }
    if (value && typeof value === 'object') {
      hits.push(...findForbiddenPublicFields(value, forbiddenKeys, nextPath))
    }
  }
  return hits
}

/**
 * Throws an Error if a payload contains any forbidden internal or sensitive keys.
 */
export function assertNoPrivatePublicFields(
  payload: unknown,
  forbiddenKeys: readonly string[] = FORBIDDEN_PUBLIC_FIELDS
): void {
  const hits = findForbiddenPublicFields(payload, forbiddenKeys)
  if (hits.length > 0) {
    throw new Error(`Forbidden private fields detected in public payload: ${hits.join(', ')}`)
  }
}
