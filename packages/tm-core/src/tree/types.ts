export interface SystemRoute {
  id: string
  parentId?: string | null
  sort?: number | null
  children?: SystemRoute[]
  [key: string]: unknown
}

/** The minimum a node needs to be gated and nested by `filterMenuTree`. */
export interface MenuNode {
  /** A capability code; `null`/absent means "any signed-in user". */
  requiredPermission?: string | null
  children?: MenuNode[]
}
