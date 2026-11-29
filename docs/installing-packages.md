# Installing the shared packages

The `@tuanmjnh/*` packages reach the apps two ways, and they are not
interchangeable. Pick per app; both are supported.

| Way | What the manifest says | When it updates |
|---|---|---|
| **npm registry** | `"^0.4.2"` | `pnpm update` picks up whatever was published |
| **GitHub, pinned commit** | `git+https://github.com/tuanmjnh/tm-platform.git#<sha>&path:/packages/tm-core` | Only when you change the SHA |
| **GitHub, branch** | `...#main&path:/packages/tm-core` | `pnpm update <pkg>` re-resolves `main` |

The repositories currently use the **pinned commit** form. This document
explains why, and how to move between the three.

## Why `dist/` is committed

pnpm packs a git dependency with no build step, so a package installed from
GitHub can only work if its compiled output is in the tree. `dist/` is therefore
committed rather than ignored.

That choice is not cosmetic. Without a committed `dist/`, pnpm falls back to a
`prepare` script, and a package that also declares a `publish` script gets
**that** one run instead — which calls `npm publish` during install and fails
with `You cannot publish over the previously published versions`.

`node scripts/bump.mjs` rebuilds `dist/` whenever a version changes, so the
committed output always matches the version it is labelled with.

## The layout differs from the npm tarball

This is the one thing that breaks when an app switches install mode, and it
breaks silently until a test reads a package file.

| | npm tarball | GitHub install |
|---|---|---|
| Entry | `node_modules/@tuanmjnh/tm-ui/ModelSelect.js` | `node_modules/@tuanmjnh/tm-ui/dist/ModelSelect.js` |
| `package.json` | published from `dist/`, so paths are flat | repository manifest, `main` points at `./dist/…` |
| Types | `index.d.ts` at the root | `dist/index.d.ts` |

npm publishes the *contents* of `dist/`; GitHub ships the *repository*, where
`dist/` is a subdirectory. No manifest setting changes that —
`publishConfig.directory` only affects the npm tarball.

Code that imports by package name is unaffected. Anything reading a package
file by path must include `dist/`:

- test helpers that slice the bundle (`tests/unit/helpers/core-module.ts`)
- specs that assert on a shipped module's text
- Electron main-process imports, because Vite resolution is not available there
- documentation links into the installed tree

When an app moves between the two modes, search for `node_modules/@tuanmjnh/`
in tests, `electron/` and `docs/` before declaring the switch done.


## Pinned commit (current)

```json
"@tuanmjnh/tm-ui": "git+https://github.com/tuanmjnh/tm-platform.git#af5c29e&path:/packages/tm-ui"
```

`node scripts/pin-apps.mjs` rewrites the manifest of every app in one pass. It
warns when the target commit is not on `origin/main`, because a pin to an
unpushed commit cannot be installed anywhere else.

It edits the manifests rather than printing `pnpm add` lines: pnpm resolves every
git specifier in a manifest before adding one, so adding a single package fails
while a sibling still names a commit it cannot fetch.

Update procedure:

```bash
node scripts/bump.mjs            # bump + rebuild dist for changed packages
git add -A && git commit
git push                         # the SHA must exist on origin
node scripts/pin-apps.mjs        # rewrites each app's package.json
# pnpm install in each changed app, then commit its package.json + lockfile
```

## Branch (`#main`)

Works, but `pnpm install` does **not** refresh it. The lockfile freezes `main`
to the commit that was current when the dependency was added, and keeps using
that commit forever — `pnpm install`, `pnpm install --force` and a bare
`pnpm update` all leave it alone.

The refresh command is `pnpm update <pkg>`:

```bash
pnpm update "@tuanmjnh/tm-ui"     # re-resolves main for that package
pnpm update "@tuanmjnh/*"         # every shared package at once
```

Trade-offs, measured on a test repository:

| | Pinned SHA | `#main` |
|---|---|---|
| Updates on `pnpm install` | no | no |
| Updates on `pnpm update <pkg>` | no (SHA is fixed) | **yes** |
| Reproducible build later | yes | no — main moves |
| Tells you which code is running | yes, from the manifest | no, only the lockfile knows |
| Ships an unbuilt commit by accident | no, you choose the commit | possible |

A pinned commit is the default because the failure mode of `#main` is silent:
somebody pushes a source change without running `bump.mjs`, you run
`pnpm update`, and you get dist from the previous build under the new code.

## Back to npm

The packages are still published to npm; nothing about the GitHub path removes
that. To move an app back to the registry:

```bash
pnpm remove @tuanmjnh/tm-ui && pnpm add @tuanmjnh/tm-ui@^0.3.0
```

Check what is actually published before pinning a range:

```bash
node scripts/release.mjs list     # version / dist / registry state per package
```

## Verifying an app after switching

```bash
pnpm install
node -p "require('@tuanmjnh/tm-core/package.json').version"   # the installed version
pnpm typecheck
```

The version printed must match the one in the manifest; a mismatch means pnpm
served a cached copy of an older commit.
