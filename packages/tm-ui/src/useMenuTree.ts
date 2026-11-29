import { computed, unref } from 'vue'
import type { ComputedRef, MaybeRef } from 'vue'
import { filterMenuTree } from '@tuanmjnh/tm-core'
import type { MenuNode } from '@tuanmjnh/tm-core'

/**
 * A menu that reacts to the session.
 *
 * The filtering itself is `filterMenuTree` in `@tuanmjnh/tm-core`; this only
 * re-runs it when the tree or the permission source changes, so an app does not
 * have to remember to recompute after a role change.
 */
export function useMenuTree<T extends MenuNode>(
  nodes: MaybeRef<T[]>,
  hasPermission: (capability: string) => boolean
): ComputedRef<T[]> {
  return computed(() => filterMenuTree(unref(nodes), hasPermission))
}
