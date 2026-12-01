import type { MenuNode } from './types.js'

const DANGEROUS_URL_PROTOCOL = /^\s*(?:javascript|data|vbscript):/i

/** Validates external/internal menu URLs and rejects dangerous script/data protocols. */
export function isSafeMenuUrl(url: string | null | undefined): boolean {
  if (!url) return true
  return !DANGEROUS_URL_PROTOCOL.test(url)
}

/**
 * Keep only the nodes the user may see.
 *
 * A group survives through its children: no visible child means no group, so a
 * filtered tree never carries an empty parent. A leaf survives through its own
 * gate, and a node without one is public to any signed-in user.
 *
 * `hasPermission` is injected rather than computed here, because resolving a
 * capability (wildcard, legacy alias) belongs to whoever owns the grant table.
 */
export function filterMenuTree<T extends MenuNode>(
  nodes: T[],
  hasPermission: (capability: string) => boolean
): T[] {
  const out: T[] = []

  for (const node of nodes) {
    if (!isSafeMenuUrl((node as MenuNode & { href?: string }).href)) continue

    const children = node.children as T[] | undefined

    if (children?.length) {
      const kept = filterMenuTree(children, hasPermission)
      if (!kept.length) continue
      const copy = { ...node }
      copy.children = kept
      out.push(copy)
    } else if (!node.requiredPermission || hasPermission(node.requiredPermission)) {
      out.push(node)
    }
  }

  return out
}
