import { z } from 'zod'
import type {
  PublicCategory,
  PublicLocalizationConfig,
  PublicMenuItem
} from './bootstrap.js'

export interface PublicMenuTreeNode extends PublicMenuItem {
  children: PublicMenuTreeNode[]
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

/**
 * Converts a flat list of `PublicMenuItem` rows from `/api/v1/public/bootstrap`
 * into a sorted hierarchy using `parentId` and `sortOrder`.
 * Orphan nodes are safely attached to the root list without throwing or looping.
 */
export function buildPublicMenuTree(
  items: readonly PublicMenuItem[]
): PublicMenuTreeNode[] {
  const nodes = new Map<string, PublicMenuTreeNode>()
  const ordered = [...items].sort((a, b) => a.sortOrder - b.sortOrder)

  for (const item of ordered) {
    nodes.set(item.id, { ...item, children: [] })
  }

  const roots: PublicMenuTreeNode[] = []
  for (const item of ordered) {
    const node = nodes.get(item.id)!
    const parent =
      item.parentId && item.parentId !== item.id ? nodes.get(item.parentId) : undefined
    if (parent) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}

/**
 * Converts flat `bootstrap.categories` into a parent/child tree, optionally filtered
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
    const parent =
      cat.parentId && cat.parentId !== cat.id ? nodes.get(cat.parentId) : undefined
    if (parent) {
      parent.children.push(node)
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
