# @tuanmjnh/tm-ui


## 0.3.0

### Minor Changes

- Add `useMenuTree(nodes, hasPermission)` — a reactive wrapper around `filterMenuTree` from `@tuanmjnh/tm-core`. Accepts a plain array, a ref or a computed, and re-filters whenever either input changes, so a role change updates the sidebar without the app recomputing by hand.
- Widen the `@tuanmjnh/tm-core` peer range to `^0.1.2 || ^0.2.0`: the new minor is additive, and an app still on 0.1.x keeps installing.

## 0.2.1

### Patch Changes

- Rebuild for the next pinned release.
