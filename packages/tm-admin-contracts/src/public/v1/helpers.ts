import { z } from 'zod'
import type {
  PublicCategory,
  PublicLocalizationConfig,
  PublicMenuItem
} from './bootstrap.js'

export interface PublicMenuTreeInput extends PublicMenuItem {
  active?: boolean
  isVisible?: boolean
}

export interface PublicMenuTreeNode extends PublicMenuItem {
  children: PublicMenuTreeNode[]
}

export interface BuildPublicMenuTreeOptions {
  /** Include items marked `active: false` or `isVisible: false`. Defaults to `false`. */
  includeDisabled?: boolean
}

export interface PublicCategoryTreeNode extends PublicCategory {
  children: PublicCategoryTreeNode[]
}

export const PublicSitemapEntrySchema = z.object({
  url: z.string().min(1),
  lastModified: z.string().optional(),
  locale: z.string().optional()
})
export type PublicSitemapEntry = z.infer<typeof PublicSitemapEntrySchema>

function sanitizeSafeMenuHref(raw: string): string {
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

function breaksCycle<T extends { id: string; parentId: string | null }>(
  startId: string,
  byId: Map<string, T>
): boolean {
  const seen = new Set<string>([startId])
  let cursor = byId.get(startId)?.parentId ?? null
  while (cursor) {
    if (seen.has(cursor)) return true
    seen.add(cursor)
    cursor = byId.get(cursor)?.parentId ?? null
  }
  return false
}

/**
 * Converts a flat list of `PublicMenuItem` rows from `/api/v1/public/bootstrap`
 * into a sorted, cycle-free hierarchy using `parentId` and `sortOrder`.
 * - Filters out disabled items (`active === false` / `isVisible === false`) and their subtrees by default.
 * - Promotes orphan nodes (unknown `parentId`) safely to root.
 * - Sanitizes `href` values against `javascript:`, `data:`, `vbscript:`, and `//`.
 */
export function buildPublicMenuTree(
  items: readonly PublicMenuTreeInput[],
  options: BuildPublicMenuTreeOptions = {}
): PublicMenuTreeNode[] {
  if (!Array.isArray(items) || items.length === 0) return []
  const includeDisabled = options.includeDisabled === true

  const disabledIds = new Set<string>()
  const allById = new Map<string, PublicMenuTreeInput>()
  for (const item of items) {
    allById.set(item.id, item)
    if (!includeDisabled && (item.active === false || item.isVisible === false)) {
      disabledIds.add(item.id)
    }
  }

  // Cascade disabled status to descendants so children never re-attach as orphans under a hidden parent
  const isDisabledOrUnderDisabled = (item: PublicMenuTreeInput): boolean => {
    if (disabledIds.has(item.id)) return true
    const visited = new Set<string>([item.id])
    let cursor = item.parentId
    while (cursor) {
      if (disabledIds.has(cursor)) return true
      if (visited.has(cursor)) break
      visited.add(cursor)
      cursor = allById.get(cursor)?.parentId ?? null
    }
    return false
  }

  const ordered = [...items]
    .filter((item) => includeDisabled || !isDisabledOrUnderDisabled(item))
    .sort((a, b) => a.sortOrder - b.sortOrder)

  const nodes = new Map<string, PublicMenuTreeNode>()
  for (const item of ordered) {
    const cleanNode: PublicMenuTreeNode = {
      id: item.id,
      menuId: item.menuId,
      location: item.location,
      label: item.label,
      href: sanitizeSafeMenuHref(item.href),
      linkType: item.linkType,
      parentId: item.parentId,
      openInNewTab: item.openInNewTab,
      sortOrder: item.sortOrder,
      children: []
    }
    nodes.set(item.id, cleanNode)
  }

  const roots: PublicMenuTreeNode[] = []
  for (const item of ordered) {
    const node = nodes.get(item.id)!
    const hasParent =
      Boolean(item.parentId) &&
      item.parentId !== item.id &&
      nodes.has(item.parentId!) &&
      !breaksCycle(item.id, nodes)

    if (hasParent) {
      nodes.get(item.parentId!)!.children.push(node)
    } else {
      roots.push(node)
    }
  }

  const sortTree = (branch: PublicMenuTreeNode[]) => {
    branch.sort((a, b) => a.sortOrder - b.sortOrder)
    for (const child of branch) {
      if (child.children.length > 0) sortTree(child.children)
    }
  }
  sortTree(roots)

  return roots
}

/**
 * Converts flat `bootstrap.categories` into a parent/child cycle-free tree, optionally filtered
 * by `'product' | 'post'`. Orphan nodes are safely promoted to root.
 */
export function buildPublicCategoryTree(
  categories: readonly PublicCategory[],
  type?: 'product' | 'post'
): PublicCategoryTreeNode[] {
  const filtered = type ? categories.filter((c) => c.type === type) : categories
  const nodes = new Map<string, PublicCategoryTreeNode>()

  for (const cat of filtered) {
    nodes.set(cat.id, { ...cat, children: [] })
  }

  const roots: PublicCategoryTreeNode[] = []
  for (const cat of filtered) {
    const node = nodes.get(cat.id)!
    const hasParent =
      Boolean(cat.parentId) &&
      cat.parentId !== cat.id &&
      nodes.has(cat.parentId!) &&
      !breaksCycle(cat.id, nodes)

    if (hasParent) {
      nodes.get(cat.parentId!)!.children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}

/**
 * Builds a canonical storefront path respecting TM-Admin's configured `urlStrategy`
 * (`prefix_except_default`, `prefix_all`, or `query`).
 */
export function buildLocalizedPath(
  slugOrPath: string,
  locale: string,
  defaultLocale: string,
  urlStrategy: PublicLocalizationConfig['urlStrategy'] = 'prefix_except_default'
): string {
  const cleanRaw = slugOrPath.trim()
  const basePath =
    cleanRaw === '' || cleanRaw === '/'
      ? '/'
      : cleanRaw.startsWith('/')
        ? cleanRaw
        : `/${cleanRaw}`

  const cleanLocale = locale.trim().toLowerCase()
  const cleanDefault = defaultLocale.trim().toLowerCase()

  if (!cleanLocale) return basePath

  if (urlStrategy === 'query') {
    if (cleanLocale === cleanDefault) return basePath
    const sep = basePath.includes('?') ? '&' : '?'
    return `${basePath}${sep}locale=${encodeURIComponent(cleanLocale)}`
  }

  if (urlStrategy === 'prefix_all') {
    return basePath === '/' ? `/${cleanLocale}` : `/${cleanLocale}${basePath}`
  }

  // prefix_except_default
  if (cleanLocale === cleanDefault) return basePath
  return basePath === '/' ? `/${cleanLocale}` : `/${cleanLocale}${basePath}`
}
