# @tuanmjnh/tm-core









## 0.6.1

### Patch Changes

- Rebuild for the next pinned release.

## 0.6.0

### Minor Changes

- Rebuild for the next pinned release.

## 0.5.0

### Minor Changes

- Rebuild for the next pinned release.

## 0.4.0

### Minor Changes

- Rebuild for the next pinned release.

## 0.3.1

### Patch Changes

- Rebuild for the next pinned release.

## 0.3.0

### Minor Changes

- Rebuild for the next pinned release.

## 0.2.0

### Minor Changes

- Add `filterMenuTree(nodes, hasPermission)` in `tree/`. Prunes a nav tree by capability: a leaf passes through its own `requiredPermission` (`null`/absent = any signed-in user), and a group survives only while it has a surviving child, so no empty parent is left behind. The result is a copy — the input tree is never mutated. Permission resolution stays with the caller, because wildcard and legacy-alias handling belongs to the grant table's owner.

## 0.1.4

### Patch Changes

- Rebuild for the next pinned release.

## 0.1.3

### Patch Changes

- Rebuild for the next pinned release.
