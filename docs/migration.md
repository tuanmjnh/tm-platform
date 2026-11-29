# Migration and compatibility

Rules for changing a package without breaking the four apps that pin it, and what
to do when a change is unavoidable.

## The constraint that shapes every decision

Each app installs a package **by pinned commit**:

```json
"@tuanmjnh/tm-core": "git+https://github.com/tuanmjnh/tm-platform.git#<sha>&path:/packages/tm-core"
```

Three consequences:

1. **A changed package does not reach an app until the app is re-pinned.** Editing
   `src/` and pushing changes nothing for a consumer.
2. **`dist/` is committed.** A GitHub install runs no build, so a commit with a
   stale `dist/` ships stale code. Bump and rebuild in the same commit.
3. **The order is bump → commit → push → pin → install.** A pin that names a
   commit existing only on your machine cannot be installed by anyone else.

## Compatibility policy

- **Keep package names and public export paths.** `/`, `/package.json`, and for
  `tm-cut-core` also `./generationAdapter` and `./providerAdapter`.
- **Add, do not rename.** A rename is a breaking change even when the old name is
  "worse". Deprecate with a migration path first.
- **A new major requires an ADR** that says who consumes the old shape and how
  they move.
- **Keep peers accurate and optional integrations optional.** A peer range that
  excludes the installed version is a bug, not a warning to ignore.
- **Consumers must not need an immediate change** as a side effect of a platform
  refactor. When a refactor does move logic, keep the app's local function name
  and signature and delegate — that is how the RBAC consolidation reached four
  apps without touching ~60 import sites.

## Semantic versioning, concretely

| Change | Bump |
|---|---|
| A new exported function or type | minor |
| A bug fix with the same signature | patch |
| A field added to an exported interface | minor (it is additive for readers) |
| A required field added to an exported interface | major |
| A field removed, or a signature narrowed | major |
| Removing a member of a public `interface` that apps extend | major |

An index signature added to a public interface counts as a **breaking** change
even though it looks additive: it makes every app interface with named members
stop being assignable. This bit `tm-core`'s `SystemRoute` and was reverted in
`0.3.1`.

## Upgrading one app, step by step

```bash
cd ../tm-platform
node scripts/bump.mjs patch tm-core     # version + dist rebuild
git add -A packages/tm-core && git commit -m "..."
git push origin main                    # the pin names a pushed commit
node scripts/pin-apps.mjs               # writes the specifiers for every app
```

Then, in each app that should adopt it:

```bash
pnpm install
pnpm typecheck
pnpm test
git add package.json pnpm-lock.yaml && git commit
```

`pin-apps.mjs` touches seven consumers. If an app is not part of the change,
revert its manifest before committing — a half-adopted pin is drift with no
benefit. Three consumers (`tm-websites/tm-cms`, `tm-websites cms-base`,
`tm-social-hub`) do not use RBAC and are normally reverted.

## Verifying packed artifacts

CI runs `pnpm build` and `pnpm test`, which proves the workspace builds, and then
`pnpm pack:verify`, which proves what a consumer receives:

```bash
pnpm pack:verify   # npm pack every package, extract, import the entry point
```

It asserts each tarball contains its `main`/`module`/`types` and every declared
export subpath, that the packed entry point imports, and that no package's `src/`
names an app alias. It runs in CI after `pnpm build`.

`docs/installing-packages.md` explains why the tarball layout differs from the
repository layout (`dist/package.json`, not the root manifest).

## Historical documents

`docs/plans/`, `docs/superpowers/`, `docs/phase-0-audit.md` and
`docs/tm-platform-multi-app-upgrade-plan.md` are **historical**. They record why
decisions were made and must not be silently deleted — a later reader needs the
migration context. Where one disagrees with `docs/architecture.md` or
`docs/rbac.md`, the newer page is what the code does.

`docs/tm-platform-modular-foundation-implementation-plan.md` is the live plan: it
carries the phase status and the open decisions. Its §3.2 is the current
measured baseline; if it disagrees with an older plan, §3.2 wins.

## Rolling back

A package rollback is a re-pin, not a revert:

1. find the last known-good commit in `tm-platform`
2. `node scripts/pin-apps.mjs` after checking out that commit, or edit the SHA
3. `pnpm install` and re-run the app's tests

Because `dist/` is committed, the old commit contains a working build. There is
no need to rebuild a historical package to use it.
