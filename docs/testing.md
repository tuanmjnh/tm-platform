# Testing

What is tested, at which level, and how to run it. The rule the whole strategy
follows: **a green run that exercises nothing is worse than a red one.**

## Layers

| Layer | Runs | Catches |
|---|---|---|
| Unit (`packages/*/tests`, `node --test`) | every CI push | A wrong branch, a wrong sort, a wrong alias |
| Purity/boundary (`tm-cut-core` `check`) | every CI push | A host API leaking into a pure engine |
| Tarball (`scripts/pack-verify.mjs`) | every CI push | A packed package missing its entry point, or importing an app alias |
| App specs (`tests/` in each app) | per app | Server policy, seed projection, request shapes |
| Typecheck (`pnpm typecheck`) | every CI push | A public type drifting from its implementation |
| Build (`pnpm build`) | every CI push | A package that cannot be consumed |
| Example build (`examples/nuxt4-app`) | every CI push | The registry consumer stops building |

There is **no integration harness** that boots a Nuxt app and drives the UI.
Verification for that is manual: `pnpm dev`, click through the page. Do not claim
a UI change is verified on the strength of unit tests.

## Commands

In `tm-platform`:

```bash
pnpm test                       # every package
pnpm typecheck                  # every package
pnpm build                      # every package, writes dist/
pnpm pack:verify                # pack, extract, import every tarball
pnpm --filter @tuanmjnh/tm-core test
pnpm --dir packages/tm-cut-core run check     # host-API ban
```

In an app:

```bash
pnpm typecheck
pnpm test                       # or test:app, per the app
```

## `tm-core` cases worth knowing

The behaviour most likely to break is the shared evaluator, so it has the
densest tests:

| File | Asserts |
|---|---|
| `tests/rbac.test.mjs` | wildcard, exact, alias, flatten/group round trip, route projection |
| `tests/authorization.test.mjs` | both root spellings, any/all, cross-app, custom alias table |
| `tests/tree-build.test.mjs` | sibling sort order, parent nesting, orphan-to-root, `children: []` |
| `tests/tree-menu.test.mjs` | a group survives only through a surviving child |

When you change a permission rule, add the assertion **here**, not in an app.
One assertion covers every consumer; an app-level test only proves one app.

## What "done" means for a change

- The unit test for the behaviour you changed exists and passes.
- `pnpm typecheck` is clean in the package and in every app that consumes it.
- If a public export changed shape, the version moved and `dist/` was rebuilt in
  the same commit — a GitHub install ships `dist/`, not `src/`.
- If behaviour changed for a role, you can name the role that now behaves
  differently. "No behaviour change" is a claim that needs the diff to back it.

## Pre-existing failures

`tm-trading`'s `test:app` has two failures that predate the platform work and
fail on a stashed tree too:

- `every literal t() key is a non-empty string in en AND vi`
- `exchanges a refresh token for fresh tokens`

Neither is caused by a platform package. Do not "fix" them by loosening an
assertion; find out whether the i18n key or the refresh fixture is stale first.

## Not covered

- No coverage threshold is enforced. A threshold on a package with three
  functions is theatre; the value is in the case, not the percentage.
- No browser-side test of `useMenuTree`'s reactivity. It is a one-line wrapper;
  the risk lives in the caller's `hasPermission`.
- The tarball gate proves an entry point imports; it does not exercise what the
  export does. A behavioural test still belongs next to the code.
