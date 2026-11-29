import type { ComputedRef, MaybeRef } from 'vue'
import type { MenuNode } from '@tuanmjnh/tm-core'

export declare function useMenuTree<T extends MenuNode>(
  nodes: MaybeRef<T[]>,
  hasPermission: (capability: string) => boolean
): ComputedRef<T[]>
