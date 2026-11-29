# @tuanmjnh/tm-ui

Shared Nuxt UI components for the TM platform.

## Install

```bash
pnpm add @tuanmjnh/tm-ui
```

`vue` is a peer dependency. `@nuxt/ui` is an optional peer: the components
render Nuxt UI primitives (`UBadge`, `UIcon`, `UTable`, …) through the host app's
auto-imports. Tailwind token classes (`bg-success/10`, `text-muted`, …) come
from the app's theme.

`@tuanmjnh/tm-core` is a **required** peer at `^0.2.0`. `useMenuTree` imports
`filterMenuTree` statically, and that function first appears in 0.2.0 — a 0.1.x
tm-core installs without complaint and then throws on import.

## What is in here

| Group | Components |
|---|---|
| AI surface | `StatusBadge`, `ListFooter`, `ModelSelect` |
| Page chrome | `Page`, `HeaderActions`, `SettingsPage`, `SectionNav` |
| Modals | `ConfirmModal`, `FormModal`, `ResponsiveModal`, `ResponsiveSlideover` |
| List surface | `Table`, `GridList`, `SwipeCard`, `HeTreeMenu`, `EmptyState`, `RowActions`, `ViewModeToggle`, `FilterPopover` |
| Utilities | `UtilitiesToolTabs`, `UtilitiesTextPane`, `UtilitiesTextPanel`, `UtilitiesEncodePanel`, `UtilitiesRandomPanel` |
| Decor | `BentoCard`, `BentoGrid`, `AppBackdrop` |
| Inputs | `PasswordInput` |
| Navigation | `useMenuTree` |

The utilities panels take a `t` function as a prop and emit `copied` /
`copy-error` instead of calling `useToast`. That is what lets the package carry
no i18n and no Nuxt UI composable while the host keeps both the wording and the
acknowledgement. Their generators (`encodeBase64`, `toCamelCase`,
`generatePassword`, …) live in `@tuanmjnh/tm-core`, which tm-ui now depends on.

`RowActions`, `ViewModeToggle`, `FilterPopover` and `EmptyState` used to live
under `src/admin/`. They are ordinary list-page parts — every app uses them on
notifications, resources and document-studio pages — so they sit in `base/` now.
The barrel was always flat, so this changed no import.

The barrel also exports the helpers the components are built on — `useMobileBar`
and `mobileActionLayout`, `gridView` / `breakpoints` storage, `modelCheck`,
`providerIconFor`, `useMenuTree` — plus the prop types.

## App-owned navigation

An app declares its menu in code and lets the session prune it. The app owns the
tree, the Hub owns identity and permission codes, and **no menu is fetched**:

```ts
import { useMenuTree } from '@tuanmjnh/tm-ui'

const menu = useMenuTree(APP_NAV, capability => auth.hasPermission(capability))
```

`useMenuTree` is a thin reactive wrapper; the pruning is `filterMenuTree` from
`@tuanmjnh/tm-core`, which any non-Vue consumer (a script, the Hub's own seed)
can call directly. Rules it enforces:

- a leaf survives when its own `requiredPermission` is granted; `null` or absent
  means "any signed-in user";
- a group survives only while it has a surviving child, so a filtered tree never
  carries an empty parent or an orphaned child;
- the returned tree is a copy — the catalog is never mutated;
- permission resolution is the caller's, because wildcard and legacy-alias
  handling belongs to the owner of the grant table.

Frontend filtering is **not** authorization. Every API still checks the
capability server-side; a stale menu is a UX bug, not a hole.

This replaces fetching `/api/v1/auth/routes` for an app's own sidebar. The
endpoint remains for apps that have not migrated.

**No component calls `useI18n()`, `useNuxtApp()` or `useState()`.** Every
user-visible string arrives as a prop, so the package has no i18n or Nuxt runtime
dependency and a plain Vue consumer can use it. Each app keeps a thin wrapper
that supplies `t(...)`; `tests/i18n-guard.test.mjs` fails the build if a source
file reintroduces one of those calls.

## Styles

The package ships one stylesheet. Import it once from the host:

```css
@source "../../../node_modules/@tuanmjnh/tm-ui";
@import "@tuanmjnh/tm-ui/style.css";
```

`@source` is still required: precompiled modules keep their class strings in
`dist/*.js`, and Tailwind only scans what it is told to. `style.css` carries the
non-utility rules that no `@apply` can express — the glass chrome, the backdrop
layers, the swiped-card geometry — plus the layout rules HeTreeMenu needs.

SFCs are compiled at build time, so consuming apps do not need to transpile
this package.

### Consuming a local checkout

Until a registry release exists, apps link the workspace copy:

```json
"@tuanmjnh/tm-ui": "link:../tm-platform/packages/tm-ui"
```

The symlink points outside the app root, so **three** host settings are required
— without them the components fail silently in dev:

```ts
// nuxt.config.ts — otherwise Vite answers 403 "outside of Vite serving allow list"
vite: { server: { fs: { allow: [fileURLToPath(new URL('../tm-platform/packages/tm-ui', import.meta.url))] } } }
```

```css
/* app/assets/css/main.css — Tailwind does not scan node_modules.
   The path is the package root, not `dist/`: publishing runs
   `npm publish ./dist`, so the installed tree is flat and a `dist`
   suffix matches nothing — silently dropping every package-only class. */
@source "../../../node_modules/@tuanmjnh/tm-ui";
```

```ts
// app/plugins/tm-ui-globals.client.ts — generated by the package build
// (dist/tm-ui-globals.client.ts.txt); copy it, never hand-edit it.
import type { Component } from 'vue'
import { UBadge, UButton, /* … every primitive the package renders */ } from '#components'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('UBadge', UBadge as unknown as Component)
  // …
})
```

`nuxt build` passes even when all three are missing, so verify in the dev server,
not only in a production build. Prefer `link:` over `file:` for iteration:
`file:` copies the package into `.pnpm` and hides source edits behind a
reinstall.

### Why the plugin

This package is published **precompiled** (`dist/*.js`). Nuxt UI v4 resolves
`<UBadge>`, `<USelectMenu>`, … through its **build-time** auto-import, which only
rewrites files the app compiles itself. Inside a precompiled module the
`resolveComponent('UBadge')` call therefore goes to the app's runtime registry;
with nothing registered it silently falls back to the literal tag name.

The failure is invisible to every static gate: the build succeeds, the typecheck
succeeds, and the page renders — with empty `<ubadge>`, `<uselectmenu>` and
`<ubutton>` elements where the UI should be. It was caught by reading
`document.querySelectorAll('*')` in a browser and looking for tag names matching
`/^u[a-z]/`.

Registering the primitives globally fixes it, and since every consuming app is
SPA (`ssr: false`) a `.client` plugin is sufficient. The plugin is **generated**:
the build scans the compiled modules for `resolveComponent('U…')` and writes
`dist/tm-ui-globals.client.ts.txt`, so adding a component cannot leave a
primitive unregistered. After upgrading, copy that file over the app's plugin.

## StatusBadge

```vue
<AdminStatusBadge label="Connected" color="success" icon="i-lucide-circle-check" />

<AdminStatusBadge label="Retry" color="warning" clickable :loading="busy" @click="retry" />
```

| Prop | Type | Default |
|---|---|---|
| `label` | `string` | — (required) |
| `color` | `success \| neutral \| warning \| info \| error \| primary \| secondary` | `neutral` |
| `icon` | `string` | `''` |
| `size` | `xs \| sm` | `xs` |
| `clickable` | `boolean` | `false` |
| `loading` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |

Emits `click` (no payload). Without `clickable` it renders a `UBadge
variant="subtle"`; with it, a real `<button type="button">` whose geometry
matches the pills the apps already ship and whose tones come from semantic
theme tokens, never a fixed shade.

## ListFooter

The list footer shared by the three apps: left/right slots, a record count, a
loading spinner and an optional "no more data" line.

```vue
<SharedListFooter :count="rows.length" :has-more="hasMore" :loading="loading">
  <template #left><FilterBar /></template>
  <template #right><ExportButton /></template>
</SharedListFooter>
```

| Prop | Type | Default |
|---|---|---|
| `count` | `number` | `0` |
| `hasMore` | `boolean` | `false` |
| `loading` | `boolean` | `false` |
| `showNoMore` | `boolean` | `false` |
| `recordsLabel` | `string` | `'Record(s)'` |
| `loadingLabel` | `string` | `'Loading...'` |
| `noMoreLabel` | `string` | `'No more data'` |

Labels are props rather than `useI18n()` calls, so the package carries no i18n
dependency. Each app keeps a thin `shared/ListFooter.vue` wrapper that passes
its translated strings, which leaves every call site untouched.

## ModelSelect

The model picker: searchable, virtualised, paged as you scroll, with an optional
connection check.

```vue
<ModelSelect
  v-model="modelKey"
  :models="models"
  :labels="{ placeholder: t('chat.selectModel') }"
  :check-model="check"
  @check:success="toastOk"
  @check:error="toastFail"
/>
```

| Prop | Type | Default |
|---|---|---|
| `modelValue` | `string` (`connectionId:modelId`) | — |
| `models` | `ModelOption[]` | — |
| `loading` / `disabled` | `boolean` | `false` |
| `widthClass` | `string` | `'w-56 sm:w-72'` |
| `showCheck` | `boolean` | `true` |
| `labels` | `ModelSelectLabels` | built-in English |
| `checkModel` | `(modelKey, { signal }) => Promise<ModelCheckResult>` | — (hides the button) |
| `checkTimeoutMs` | `number` | `10000` |
| `providerIcon` | `(provider) => string` | built-in map |

Emits `update:modelValue`, `check:success`, `check:error`.

**Why it looks like this.** The component carries no `@vueuse/core`, `$fetch`,
`useNotify` or `useI18n`: the app supplies the transport and the labels, and
reacts to the emitted outcomes. That is what lets one implementation serve an app
with a check endpoint and an app without one.

A label entry may be a string template (`{ms}`, `{status}`) **or** a function.
Prefer the function form with `t(key, params)` — it hands the interpolation to
the host's translation engine instead of leaving a placeholder for it to escape.

Two app notes:

- `checkModel` is the only thing that makes the check button appear; omit it and
  the picker is just a picker.
- `providerIconFor` is exported if a host wants the same icons elsewhere.

## Migrating from a local copy

```diff
-import AdminStatusBadge from '~/components/admin/StatusBadge.vue'
+import { StatusBadge as AdminStatusBadge } from '@tuanmjnh/tm-ui'
```

Keep the local component until every call site in the app has moved and the
suite is green.

### When a wrapper is worth keeping

A wrapper earns its place only if it adds something a call site would otherwise
repeat. The line is measurable:

| The wrapper… | Keep it? |
|---|---|
| supplies `t(...)` for label props | **yes** — otherwise every call site repeats the translation |
| injects app state (`useAuth`, `useSettingsNav`, `useMobileBar`) | yes — the package owns no auth |
| sets a prop default the app relies on | yes, while more than one caller benefits |
| only forwards props and slots | **no** — import the component and use its tag |

The last row is why `AppBackdrop`, `BentoCard`, `BentoGrid`, `HeTreeMenu` and
`EmptyState` lost their wrappers: they forwarded everything and added nothing.
Call sites now write the package tag directly, so there is no name mapping to
maintain:

```vue
<script setup lang="ts">
import { AppBackdrop } from '@tuanmjnh/tm-ui'
</script>

<template>
  <AppBackdrop grid />
</template>
```

A pass-through wrapper is also a trap during a refactor: the tag keeps resolving
after the package export is renamed, so the break surfaces somewhere else.

