export interface PaginationClampInput {
  page?: unknown
  limit?: unknown
  defaultLimit?: number
  maxLimit?: number
}

export interface ClampedPagination {
  page: number
  limit: number
  skip: number
}

/**
 * Sanitizes public navigation/CTA URLs for shared TM-Admin / TM-Site consumption.
 * Blocks `javascript:`, `data:`, `vbscript:` protocols and protocol-relative `//` URLs.
 */
export function sanitizePublicHref(raw: string): string {
  if (typeof raw !== 'string') return '/'
  const trimmed = raw.trim()
  if (!trimmed || trimmed.startsWith('//')) return '/'
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '/'
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed) ||
    /^tel:/i.test(trimmed)
  ) {
    return trimmed
  }
  if (/^[a-zA-Z0-9][a-zA-Z0-9/_\-.?=&%#]*$/.test(trimmed) && !trimmed.includes(':')) {
    return `/${trimmed}`
  }
  return '/'
}

/**
 * Normalizes a relative source redirect path to start with a single `/` and have no
 * trailing slash (except root `/`). Rejects empty, unparseable, or control-char inputs.
 */
export function normalizeRedirectFromPath(raw: string): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return ''

  let path = trimmed
  if (/^https?:\/\//i.test(path)) {
    try {
      const parsed = new URL(path)
      path = `${parsed.pathname}${parsed.search}`
    } catch {
      return ''
    }
  }
  if (path.startsWith('//')) return ''
  path = path.replace(/^\/+/, '/')
  if (!path.startsWith('/')) {
    path = `/${path}`
  }
  if (path.length > 1 && path.endsWith('/')) {
    path = path.replace(/\/+$/, '')
  }
  return path
}

/**
 * Normalizes a redirect destination path or safe `http(s):` URL.
 * Rejects dangerous protocols and protocol-relative `//`.
 */
export function normalizeRedirectToPath(raw: string): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed || trimmed.startsWith('//') || /[\u0000-\u001f\u007f]/.test(trimmed)) return ''
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return ''
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  let path = trimmed.replace(/^\/+/, '/')
  if (!path.startsWith('/')) {
    path = `/${path}`
  }
  if (path.length > 1 && path.endsWith('/')) {
    path = path.replace(/\/+$/, '')
  }
  return path
}

/**
 * Formats an SEO title using TM-Admin's `%s` template convention (e.g. `'%s | Brand'`).
 */
export function formatSeoTitle(
  title: string,
  titleTemplate = '%s',
  siteShortName = ''
): string {
  const cleanTitle = typeof title === 'string' ? title.trim() : ''
  const cleanTemplate = typeof titleTemplate === 'string' && titleTemplate.trim() ? titleTemplate.trim() : '%s'
  const cleanSite = typeof siteShortName === 'string' ? siteShortName.trim() : ''

  if (!cleanTitle) return cleanSite
  if (cleanTemplate.includes('%s')) {
    return cleanTemplate.replace(/%s/g, cleanTitle)
  }
  return `${cleanTitle} | ${cleanTemplate}`
}

/**
 * Clamps page/limit query parameters safely (`page >= 1`, `1 <= limit <= maxLimit`)
 * and computes zero-based `skip`.
 */
export function clampPagination(input: PaginationClampInput = {}): ClampedPagination {
  const defaultLimit = typeof input.defaultLimit === 'number' && input.defaultLimit >= 1
    ? Math.floor(input.defaultLimit)
    : 20
  const maxLimit = typeof input.maxLimit === 'number' && input.maxLimit >= 1
    ? Math.floor(input.maxLimit)
    : 50

  const parsedPage = Number.parseInt(String(input.page ?? '1'), 10)
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1

  const parsedLimit = Number.parseInt(String(input.limit ?? defaultLimit), 10)
  const rawLimit = Number.isFinite(parsedLimit) && parsedLimit >= 1 ? parsedLimit : defaultLimit
  const limit = Math.min(maxLimit, Math.max(1, rawLimit))

  return {
    page,
    limit,
    skip: (page - 1) * limit
  }
}
