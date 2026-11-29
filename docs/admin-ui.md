# Admin UI

**Status: not a platform package.** There is no `@tuanmjnh/tm-admin`. Each app
owns its administration pages, and this document says what that means and what
`tm-ui` does provide.

## What actually exists

`tm-ui` ships **primitives**, not admin features:

| Export | Use |
|---|---|
| `Page`, `SettingsPage`, `SectionNav` | page shell, settings shell, section tabs |
| `HeaderActions`, `RowActions`, `ViewModeToggle` | toolbars and per-row menus |
| `GridList`, `Table` | list surface |
| `ResponsiveModal`, `ResponsiveSlideover`, `ConfirmModal`, `FormModal` | overlays |
| `FilterPopover`, `EmptyState`, `StatusBadge`, `ListFooter` | filters, empty/error states, status, counts |
| `AIConnectionsEditor`, `ModelSelect`, `StatusBadge` (AI set) | the AI connection surface |
| `HeTreeMenu` | hierarchical menu editing |
| `useMenuTree`, `useMobileBar`, `breakpoints`, `gridView` | composables |

Everything else — a users table, a role editor, a routes page — is app code. The
hub's `app/pages/administration/*` is the reference implementation; a satellite's
copy is smaller because that app has fewer admin surfaces.

## What an admin surface must do

Three rules that are policy, not styling. Breaking them is a security bug:

1. **The page hides, the server refuses.** A hidden button is not a check. Every
   action behind an admin page must call a server guard; see
   [`rbac.md`](./rbac.md#menu-visibility-is-not-authorization).
2. **A secret is write-only.** A connection or config form accepts a key and
   submits it; the read path returns `apiKeyCipher` or a masked value, never the
   plaintext. There is no "show" control because there is nothing to show.
3. **A destructive action confirms and names its target.** Hard delete is
   root-only in the hub; an admin may toggle status. The confirmation says what
   will be deleted, not "Are you sure?".

## Extension points that exist

- **Config modules**: a row's `module` (`general`, `mail`, `firebase`, …) groups
  it on a settings page. Adding a module means adding rows plus a form section in
  the app that owns it.
- **Connection providers**: `AIConnectionsEditor` renders from a provider
  catalog, so a new provider appears without a new component.
- **Route catalog**: the hub's routes page reads `system_routes`, which is a
  projection of the app's nav file. Add a menu node in code, re-seed, and the page
  shows it.

## Extension points that do not exist

**Planned:** a declarative admin schema ("this table, these columns, these
actions") that would let an app register a CRUD page without writing one.

It is not built because the three apps' admin surfaces differ in authorization,
not just layout: one is root-only, another is per-app scoped, the third has no
admin surface at all. A generic CRUD generator would need to express that
permission model again, and expressing it badly is how the "hidden but reachable"
class of bug returns.

## Styling and conventions

An app's own `AGENTS.md` is authoritative for its UI rules (button variants,
`BasePage` wrapper, lazy components, i18n keys). Two that apply platform-wide
because they affect correctness:

- **Icon-only controls carry a label** (`:title`/`:aria-label`); color is never
  the only signal on a status badge.
- **Text is an i18n key**, defined in both locales. An admin page is not exempt.
