const RESERVED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const LOCALE_KEY_RE = /^[a-z]{2,8}(?:-[a-z0-9]{2,8})?$/i

export type LocalizedTextMap = Record<string, string>

/**
 * Checks whether a key is a syntactically valid locale code and not a prototype-pollution key.
 */
export function isSafeLocaleKey(key: string): boolean {
  if (typeof key !== 'string') return false
  const trimmed = key.trim()
  if (!trimmed || RESERVED_KEYS.has(trimmed)) return false
  return LOCALE_KEY_RE.test(trimmed)
}

/**
 * Normalizes a localized map (`Map<string, unknown>` or plain record) into a plain safe
 * `Record<string, string>` while stripping prototype-pollution keys and trimming keys.
 */
export function normalizeLocalizedRecord(input: unknown): LocalizedTextMap {
  const out: LocalizedTextMap = {}
  if (!input || typeof input !== 'object') return out

  const entries: Iterable<[unknown, unknown]> =
    input instanceof Map ? input.entries() : Object.entries(input as Record<string, unknown>)

  for (const [rawKey, rawVal] of entries) {
    if (typeof rawKey !== 'string') continue
    const key = rawKey.trim().toLowerCase()
    if (!isSafeLocaleKey(key)) continue
    if (typeof rawVal === 'string') {
      out[key] = rawVal
    } else if (rawVal !== null && rawVal !== undefined && (typeof rawVal === 'number' || typeof rawVal === 'boolean')) {
      out[key] = String(rawVal)
    }
  }
  return out
}

/**
 * Deterministic localized text lookup matching TM-Admin fallback chain:
 * requested `locale` -> `defaultLocale` -> first non-empty entry -> `fallback`.
 */
export function resolveLocalized(
  map: LocalizedTextMap | Map<string, string> | string | undefined | null,
  locale: string,
  defaultLocale = 'vi',
  fallback = ''
): string {
  if (typeof map === 'string') return map.trim() || fallback
  if (!map) return fallback

  const record = map instanceof Map ? normalizeLocalizedRecord(map) : map
  const normalizedLocale = locale.trim().toLowerCase()
  const normalizedDefault = defaultLocale.trim().toLowerCase()

  const direct = normalizedLocale ? record[normalizedLocale]?.trim() : ''
  if (direct) return direct

  const def = normalizedDefault ? record[normalizedDefault]?.trim() : ''
  if (def) return def

  for (const [key, val] of Object.entries(record)) {
    if (RESERVED_KEYS.has(key)) continue
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim()
    }
  }

  return fallback
}
