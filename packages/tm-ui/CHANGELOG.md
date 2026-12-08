# @tuanmjnh/tm-ui




## 0.4.1

### Patch Changes

- Rebuild for the next pinned release.

## 0.4.0

### Minor Changes

- Rebuild for the next pinned release.

## 0.3.0

### Minor Changes

- Add `useMenuTree(nodes, hasPermission)` — a reactive wrapper around `filterMenuTree` from `@tuanmjnh/tm-core`. Accepts a plain array, a ref or a computed, and re-filters whenever either input changes, so a role change updates the sidebar without the app recomputing by hand.
- Require `@tuanmjnh/tm-core@^0.2.0` as a peer. `useMenuTree` imports
  `filterMenuTree` statically, and that function only exists from 0.2.0 — a
  `^0.1.2` range would install cleanly and then throw on import.

## 0.2.1

### Patch Changes

- Rebuild for the next pinned release.
