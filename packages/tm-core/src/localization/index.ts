const RESERVED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const LOCALE_KEY_RE = /^[a-z]{2,8}(?:-[a-z0-9]{2,8})?$/i
const POSITIONAL_LOCALE_ORDER = ['vi', 'en', 'zh', 'ja', 'ko', 'fr', 'de', 'th'] as const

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

function unwrapLeafText(val: unknown): string {
  if (typeof val === 'string') return val.trim()
  if (typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>
    for (const key of ['vi', 'en', 'title', 'name', 'label', 'text', 'value', 'slug']) {
      const candidate = obj[key]
      if (typeof candidate === 'string' && candidate.trim()) {
        return candidate.trim()
      }
    }
  }
  return ''
}

/**
 * Normalizes a localized field (`Map<string, unknown>`, plain object, JSON string,
 * positional array `[vi, en, ...]`, or legacy numeric-key object `{ "0": "vi" }`)
 * into a plain safe `Record<string, string>` while stripping prototype-pollution keys.
 */
export function normalizeLocalizedRecord(input: unknown): LocalizedTextMap {
  const out: LocalizedTextMap = {}
  if (input === null || input === undefined) return out

  if (typeof input === 'string') {
    const trimmed = input.trim()
    if (trimmed) out.vi = trimmed
    return out
  }

  if (Array.isArray(input)) {
    input.forEach((item, idx) => {
      const text = unwrapLeafText(item)
      if (text) {
        const localeKey = POSITIONAL_LOCALE_ORDER[idx] ?? `lang_${idx}`
        out[localeKey] = text
      }
    })
    return out
  }

  if (typeof input !== 'object') return out

  const entries: [unknown, unknown][] =
    input instanceof Map ? Array.from(input.entries()) : Object.entries(input as Record<string, unknown>)

  const nonMeta = entries.filter(([k, v]) => {
    if (typeof k !== 'string') return false
    const trimmed = k.trim()
    if (!trimmed || RESERVED_KEYS.has(trimmed) || trimmed.startsWith('$') || trimmed.startsWith('_')) {
      return false
    }
    return v !== undefined && v !== null
  })

  if (nonMeta.length === 0) return out

  const allNumericKeys = nonMeta.every(([k]) => /^\d+$/.test(String(k).trim()))
  if (allNumericKeys) {
    nonMeta
      .sort(([a], [b]) => Number(a) - Number(b))
      .forEach(([k, v]) => {
        const idx = Number(k)
        const text = unwrapLeafText(v)
        if (text) {
          const localeKey = POSITIONAL_LOCALE_ORDER[idx] ?? `lang_${idx}`
          out[localeKey] = text
        }
      })
    return out
  }

  for (const [rawKey, rawVal] of nonMeta) {
    const key = String(rawKey).trim().toLowerCase()
    if (!isSafeLocaleKey(key)) continue
    if (typeof rawVal === 'string') {
      out[key] = rawVal
    } else if (typeof rawVal === 'number' || typeof rawVal === 'boolean') {
      out[key] = String(rawVal)
    } else {
      const leaf = unwrapLeafText(rawVal)
      if (leaf) out[key] = leaf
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
