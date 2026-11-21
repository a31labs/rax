# Rax design rules

Rax is a small design system for dense, data-heavy web apps: flat surfaces, strong text contrast, one accent colour you choose, light and dark modes. This file is the rule set. People and coding agents should read it before building UI with `@a31labs/rax`. It ships in the package at `node_modules/@a31labs/rax/DESIGN.md`.

## Setup

```sh
pnpm add @a31labs/rax react react-dom lucide-react
```

Peer dependencies: `react@^19`, `react-dom@^19`, `lucide-react@^1`.

Import the CSS once, at the top of your app's main stylesheet, in this order:

```css
@import "@a31labs/rax/styles.css";    /* first: fonts, tokens, base, every component, all inside @layer rax */
@import "tailwindcss";                /* only in apps that use Tailwind v4 */
@import "@a31labs/rax/tailwind.css";  /* optional: Tailwind theme mapped to Rax tokens */

:root { --rax-h: 258; --rax-c: 0.2; --rax-al: 0.55; --rax-al-dark: 0.66; }
```

Rax must come first. `styles.css` begins with `@layer theme, base, rax, components, utilities;`, and the first layer statement the browser sees fixes the order. With Rax first it sits below Tailwind's components and utilities, so your utility classes always win. If `tailwindcss` came first, `rax` would be appended as the last layer and override your utilities. Without Tailwind the layer still keeps your own CSS ahead of Rax whenever it is unlayered.

Import components from a subpath, one per component:

```tsx
import { Button } from "@a31labs/rax/button";
import { DataTable } from "@a31labs/rax/data-table";
```

The root export `@a31labs/rax` re-exports the primitives and `cx` (a class join helper), and never reaches `@tanstack/react-table`. Patterns (AppShell, PageHeader, Stat, KeyValueList, EmptyState, DataTable, FilterBar, Pagination) are subpath-only.

### Accent inputs

Rax ships the colour roles; the app sets the accent on `:root` with these inputs:

| Input | Meaning | Default |
|---|---|---|
| `--rax-h` | accent hue (oklch) | `258` |
| `--rax-c` | accent chroma | `0.2` |
| `--rax-al` | accent lightness, light mode | `0.55` |
| `--rax-al-dark` | accent lightness, dark mode | `0.66` |
| `--rax-accent-ink-l` | lightness of text on the accent, light mode (about 0.99 for dark accents, about 0.16 for light ones such as yellow) | `0.99` |
| `--rax-accent-ink-l-dark` | lightness of text on the accent, dark mode | `0.16` |

Pick values so text on the accent reaches 4.5:1 and the focus ring 3:1 in both modes. Presets verified by the contrast tests (inputs not listed keep their defaults):

| Preset | Inputs |
|---|---|
| blue (the defaults) | `--rax-h: 258; --rax-c: 0.2; --rax-al: 0.55; --rax-al-dark: 0.66` |
| teal | `--rax-h: 175; --rax-c: 0.13; --rax-al: 0.5; --rax-al-dark: 0.72` (`0.5`, not `0.55`: white on a lighter teal falls below 4.5:1) |
| yellow | `--rax-h: 88; --rax-c: 0.16; --rax-al: 0.8; --rax-al-dark: 0.82; --rax-accent-ink-l: 0.16` |
| graphite | `--rax-h: 260; --rax-c: 0; --rax-al: 0.25; --rax-al-dark: 0.9` |

### Mode

Set `data-mode="light"` or `data-mode="dark"` on `<html>` (or on any element, to scope a region; scopes nest and every derived colour recomputes inside them). The class `.dark` is also supported for apps that already toggle it. Without either, Rax follows the system setting (`prefers-color-scheme`), so set `data-mode` explicitly when your app has its own theme switch. Each mode scope also sets `color-scheme`, so native scrollbars and form controls match. `prefers-contrast: more` raises `--rax-ink-2` and `--rax-edge` to `--rax-ink` in every mode and nested scope.

### Density

`data-density="default"` or `data-density="compact"` on any element. Compact shrinks controls and table rows. An explicit `data-density="default"` on a descendant overrides a compact ancestor. On coarse pointers (touch) the coarse sizes win over every density, so compact tables are larger on touch devices.

## Foundations

All custom properties are prefixed `--rax-`; all classes `rax-`. No colour or font family is written anywhere outside `tokens.css`. Do not write raw colours in app code either; use the roles.

### Typography

| Token | Value | Use |
|---|---|---|
| `--rax-font` | Inter Variable, system sans fallback | All UI text |
| `--rax-mono` | Red Hat Mono (400, 500), system mono fallback | Code, IDs, keys, shortcuts only |
| `--rax-fs` | 0.9375rem (15px) | Body, controls, labels, table cells |
| `--rax-fs-sm` | 0.875rem (14px) | Secondary text, table headers, hints, badges |
| `--rax-fs-h` | 1.125rem (18px) | Panel titles |
| `--rax-fs-title` | 1.5rem (24px) | Page titles, stat values |

- Nothing renders below 14px.
- Line height 1.5 for text, 1.25 for headings.
- Weights: 400 body and cell values; 500 labels; 600 buttons, table headers, primary cell text, badges, active tab and nav item; 700 page title, panel title, stat value, empty-state title.
- Numbers in tables and stats use tabular figures in the UI font. Mono is never used for figures.
- No tracked capitals and no mono labels.
- Fonts are self-hosted through `@fontsource-variable/inter` and `@fontsource/red-hat-mono` and imported by `styles.css`. No third-party font CDN.

### Size and spacing

| Token | Default | Compact | Coarse pointer |
|---|---|---|---|
| `--rax-h-ctl` (control height) | 40px | 30px | 44px |
| `--rax-h-ctl-sm` | 32px | 26px | 40px |
| `--rax-px-ctl` (control side padding) | 16px | 12px | 16px |
| `--rax-row-h` (table row) | 48px | 34px | 48px |
| `--rax-cell-px` (table cell side padding) | 16px | 12px | 16px |

- Panel: head padding 16px 20px, body 20px, footer 16px 20px with a 12px gap.
- Field: 8px between label, control and hint. Forms: 20px between fields, one column.
- Key-value lists: 12px row gap, 24px column gap. Page: 24px between sections.
- Spacing follows a 4px scale; control internals may use 2px steps.

### Shape

- Radius: controls 6px (`--rax-r-ctl`), panels and dialogs 10px (`--rax-r-panel`), badges 4px (`--rax-r-badge`), checkbox 3px (`--rax-r-check`); switch and avatar are fully round.
- Borders are 1px with three roles: `--rax-line` for dividers and panel borders (structure), `--rax-line-strong` for emphasis lines, the segmented control outline and the neutral badge outline, `--rax-edge` for the outline of anything you can click or type into (at least 3:1 against its background).
- Flat. No shadows on in-flow elements. Floating layers (dialog, popover, menu, tooltip, toast) use `--rax-shadow-float` only. `--rax-scrim` is the dialog backdrop.

### Colour roles

| Role | Light | Dark |
|---|---|---|
| `--rax-bg` | oklch(0.968 0.005 h) | oklch(0 0 0) |
| `--rax-surface` | oklch(1 0 0) | oklch(0.10 0.004 h) |
| `--rax-surface-2` | oklch(0.958 0.006 h) | oklch(0.155 0.006 h) |
| `--rax-surface-3` | oklch(0.925 0.008 h) | oklch(0.20 0.008 h) |
| `--rax-line` | oklch(0.885 0.008 h) | oklch(0.25 0.008 h) |
| `--rax-line-strong` | oklch(0.80 0.01 h) | oklch(0.34 0.01 h) |
| `--rax-edge` | oklch(0.60 0.014 h) | oklch(0.55 0.012 h) |
| `--rax-ink` | oklch(0.19 0.02 h) | oklch(0.97 0.004 h) |
| `--rax-ink-2` | oklch(0.40 0.016 h) | oklch(0.80 0.01 h) |
| `--rax-ink-3` | oklch(0.48 0.014 h) | oklch(0.68 0.01 h) |
| `--rax-focus` | oklch(0.46 max(c, 0.08) h) | oklch(0.82 max(c, 0.06) h) |

Also: `--rax-accent`, `--rax-accent-ink`, `--rax-accent-soft`, `--rax-accent-line`, and the status roles `--rax-ok`, `--rax-warn`, `--rax-danger`, each with `-soft` (fill) and `-ink` (text on the soft fill, 4.5:1). `--rax-g-ok|warn|danger|info|idle` are the status glyph masks used by badges, alerts and field errors.

Contrast rules:

- Body text 4.5:1 minimum.
- Secondary text that carries meaning uses `--rax-ink-2` (7:1). `--rax-ink-3` (4.5:1) is for placeholders, empty-cell dashes and disabled hints only.
- Control outlines (`--rax-edge`) and the focus ring 3:1 minimum.
- Few colours: one accent, three statuses, tinted neutrals. Status colour is never decorative.

### Motion and feedback

- Colour and border transitions are 100ms. `transform` and `opacity` are the only animated geometry. Never `transition: all`.
- Loading indicators appear only after 100ms, so fast responses never flash a spinner.
- Nothing animates for decoration. Under `prefers-reduced-motion: reduce` nothing travels and spinners are static.
- Focus: `outline: 2px solid var(--rax-focus); outline-offset: 2px` on `:focus-visible`, shown instantly. Inside tabs, nav, list rows and table rows the offset is `-2px` (inset).

### Tailwind bridge

With `@a31labs/rax/tailwind.css` imported, layout code can use `bg-surface`, `text-ink-2`, `border-line`, `rounded-panel` and the other mapped names. The bridge maps tokens only; components keep their own classes.

## Components

Every component takes `className`, passes `ref` as a regular prop (React 19) and spreads remaining native props. There are no style props. Components with item configs (Tabs, SegmentedControl, Breadcrumbs, AppShell nav) accept an `attrs` object of `data-*` attributes per item, spread on that item's element. Decorative icons use `lucide-react` with `aria-hidden`.

### Primitives

#### Button, `@a31labs/rax/button`
Props: `variant` (`primary` | `secondary` default | `ghost` | `danger`), `size` (`default` | `sm`), `loading`, plus native button props (`type` defaults to `button`). Primary is accent fill; secondary is surface with an `edge` outline; ghost has no fill and ink-2 text; danger is danger-soft with a danger outline, solid on hover. Weight 600, active state moves 1px down, disabled at 50% opacity. `loading` shows a spinner after 100ms, keeps the width, ignores clicks and sets `aria-busy`. A button with `aria-disabled="true"` looks disabled and also ignores clicks (and form submit) while staying focusable. One primary per view region.

#### IconButton, `@a31labs/rax/icon-button`
Props: `label` (required: the aria-label and the native `title` tooltip), `icon`, plus Button props except `children`. Icons without words only for universally known actions (close, more, copy, delete with confirm); everything else gets icon plus text.

#### Spinner, `@a31labs/rax/spinner`
Prop `delay` (ms, default 100). Hidden until the delay passes; static under reduced motion.

#### Field, `@a31labs/rax/field`
Props: `label`, `hint`, `error`, `className`, `ref` (root element), one control as the child (Input, Textarea, Select, ...). Label on top (500), hint below in ink-2 at 14px. With `error` the control gets a danger outline and the hint is replaced by the error text in danger-ink, weight 500, with the danger glyph in front. The hook `useBlurValidation(value, validate)` returns `{ error, onBlur }`: no error until the first blur, then live while the user fixes it.

#### Input, `@a31labs/rax/input`
Native input props plus `mono`. Surface fill, `edge` outline, hover outline `ink-3`, focus ring. Placeholder only shows a format example and never replaces the label. Read-only: surface-2 fill. Disabled: 55% opacity.

#### Textarea, `@a31labs/rax/textarea`
Native textarea props, styled like Input.

#### Select, `@a31labs/rax/select`
Props: `value`, `onValueChange`, `items` (`{ value, label }`), `placeholder`, `disabled`, `readOnly`, `name`, `required`, `form`, `container`. `ref`, `id`, `onBlur`, `aria-*` and other native button props go to the trigger, so it works inside Field and with `useBlurValidation`; with `name` the value posts in a native form through a hidden input. Same shape as Input; the popup is a floating layer and opens above dialogs.

#### Checkbox, Radio, `@a31labs/rax/checkbox` and `@a31labs/rax/radio`
Props: `label` plus the Base UI root props; Radio comes with `RadioGroup`. 18px, `edge` outline, accent fill when checked, the label is part of the hit area.

#### Switch, `@a31labs/rax/switch`
Props: `label` plus Base UI switch props. For immediate on/off settings only; forms that submit use Checkbox.

#### Badge, `@a31labs/rax/badge`
Prop `tone`: `neutral` | `accent` | `ok` | `warn` | `danger` | `idle`. 22px high, 14px, weight 600, radius 4px. Neutral has a `line-strong` outline. Status tones always show their glyph (circle check, triangle, octagon cross, empty ring) before the word. `accent` is for counts and "new".

#### Kbd, `@a31labs/rax/kbd`
A `kbd` element in the mono font.

#### Avatar, `@a31labs/rax/avatar`
Prop `name` (initials, fully round).

#### Skeleton, `@a31labs/rax/skeleton`
Prop `width`. Placeholder bar; static under reduced motion.

#### Separator, `@a31labs/rax/separator`
A 1px `line` divider, horizontal or vertical.

#### Alert, `@a31labs/rax/alert`
Props: `tone` (`info` | `ok` | `warn` | `danger`), `title`, children, plus native div props. Status soft fill, glyph, text in ink. The role is `alert` for danger and `status` otherwise; pass `role` to override it.

#### Tabs, `@a31labs/rax/tabs`
Props: `value`, `onValueChange`, `items` (`{ value, label, attrs }`), children (`TabPanel value=...`). For switching views of content. Underline style: items `h-ctl` high, hover surface-2, selected item ink text, weight 600 and a 3px bar in `--rax-focus` on the 1px `line` baseline.

#### SegmentedControl, `@a31labs/rax/segmented-control`
Props: `value`, `onValueChange`, `items` (`{ value, label, ariaLabel, attrs }`), `label`. For switching a mode or filter (preview width, table state, list or grid). Joined buttons in one `line-strong` outline, selected item surface-3. Never used for navigation.

#### Breadcrumbs, `@a31labs/rax/breadcrumbs`
Prop `items` (`{ label, href, attrs }`; the last has no `href`). Separators are a slash.

#### Dialog, `@a31labs/rax/dialog`
Props: `open`, `onOpenChange`, `title`, `description`, children, `footer`, `modal` (default true), `container`; `className` and `ref` go to the dialog box. Only for irreversible or blocking decisions. Floating shadow, scrim, focus trapped, Escape closes. The dialog never grows taller than the viewport minus 32px; the body scrolls instead.

#### ConfirmDialog, `@a31labs/rax/confirm-dialog`
Props: `open`, `onOpenChange`, `title`, `description`, `confirmLabel`, `onConfirm` (may be async), `container`. Initial focus is on Cancel, the least destructive action. While `onConfirm` runs the danger button shows loading; a rejection keeps the dialog open and shows the error. Name the object, explain the consequence, label the danger button with the verb ("Delete service").

#### Popover, Menu, Tooltip, `@a31labs/rax/popover`, `@a31labs/rax/menu`, `@a31labs/rax/tooltip`
Popover: `trigger`, children, `side`, controlled or default open. Menu: `trigger`, `items` (`{ label, onSelect, danger }`). Tooltip: `content`, one child. All three take `container`, and `className` and `ref` for the floating popup. Tooltips never hold information that is not available elsewhere.

#### Toast, `@a31labs/rax/toast`
Wrap the app in `ToastProvider`, call `useToast().show({ title, description, tone, action })`. The subpath also exports `Toast`, the presentational toast (`title`, `description`, `tone`, `action`, `onDismiss`, `className`), for static previews; the root export has only `ToastProvider` and `useToast`. Toasts stay until dismissed (close button always present) with an optional single action such as "Undo". The region is announced with `role="status"`. While a modal dialog is open, toasts remain clickable without closing it; keyboard users reach them after the dialog closes.

#### CopyField, `@a31labs/rax/copy-field`
Props: `value`, `label`, plus native div props. Read-only mono input with a Copy button that confirms inline. When the clipboard is blocked it selects the text and shows "Press Ctrl+C or ⌘C to copy".

### Patterns

#### AppShell, `@a31labs/rax/app-shell`
Props: `brand`, `nav` (`{ label, href, current, attrs }`), `actions`, children, `renderLink` (plug in a router link). 56px bar on surface with a bottom `line`; nav items look like Tabs, with a 3px bar on the current page.

#### PageHeader, `@a31labs/rax/page-header`
Props: `title`, `breadcrumbs`, `actions`. Title 24px weight 700, actions aligned to the title baseline on the right.

#### Panel, `@a31labs/rax/panel`
Props: `title`, `description`, `actions`, `footer`, `flush`. Surface fill, 1px `line` border, radius 10px, no shadow. Head and footer on surface-2; footer actions right-aligned, a destructive action left. Never a panel inside a panel.

#### Stat and StatGrid, `@a31labs/rax/stat`
`Stat` takes `label` and `value`; `StatGrid` lays cells in a panel divided by `line`. Label 14px ink-2, value 24px 700 tabular.

#### KeyValueList, `@a31labs/rax/key-value-list`
Prop `items` (`{ key, value, mono }`). Keys in ink-2, values in ink; `mono` for code values.

#### EmptyState, `@a31labs/rax/empty-state`
Props: `title`, `description`, `action`. Title 700, one sentence in ink-2, optional primary action.

#### FilterBar, `@a31labs/rax/filter-bar`
Props: `query`, `onQueryChange`, `placeholder`, children (selects, a SegmentedControl). One row above a table, wrapping on small screens.

#### Pagination, `@a31labs/rax/pagination`
Props: `page` (0-based, like DataTable's `manual.page`; the label shows "Page 1 of 3" for page 0), `pageCount`, `onPageChange` (called with the 0-based target page). Used by DataTable's footer; usable on its own.

#### DataTable, `@a31labs/rax/data-table`
The only component that depends on `@tanstack/react-table` (v9); it is reachable only through this subpath.

Props: `rows`, `columns`, `getRowId`, `label` (accessible name), `state` (`ready` | `loading` | `error`), `error`, `onRetry`, `empty` (`{ title, description, action }`), `selectable` with `selected` and `onSelectedChange` (a `Set` of row ids), `globalFilter` and `filterFn`, `pageSize` (default 25), `columnRules` (default off), `density` (unset by default, so the table inherits the surrounding density), `manual`, plus Panel props (`title`, `description`, `actions`).

A column is `{ id, header, cell, sortValue, numeric, subtitle }`. A `sortValue` makes the column sortable; empty values (`null` or `undefined`) sort last in both directions and render `–` in `--rax-ink-3`. `numeric` right-aligns with tabular figures. `subtitle` (first column only) renders on the same line in ink-2 at 14px.

- Client-side by default: sorting, filtering and paging happen in the browser. The default filter searches columns that have a `sortValue`.
- `manual` hands sorting, paging and totals to the app for server-loaded data: `{ sort, onSortChange, page (0-based), pageCount, onPageChange, total }`. Filtering is then owned by the app, for example through FilterBar.
- Header row surface-2, 14px, weight 600, ink-2. Rows `--rax-row-h`, divided by `line`, hover surface-2, selected rows accent-soft with a 3px accent edge on the left. Sortable headers are buttons with `aria-sort` and a direction caret.
- Selection: a header checkbox selects every row matching the filter across pages (current page only in manual mode). The footer counts selected rows including filtered-out ones ("3 selected, 2 hidden by filter"). In manual mode it counts every id in `selected`, including rows on other server pages. Row checkbox names come from the first column's `sortValue`, falling back to the row id.
- Built-in states: loading (skeleton rows), empty (EmptyState), error (Alert with retry).
- Scrolls horizontally inside its panel on narrow screens; the page never scrolls sideways.

## Interaction rules

- Never colour alone: status pairs colour with a glyph and a word; errors pair with a glyph and text; selection pairs with a checkbox or an edge.
- Targets are at least 24px; default controls 40px; 44px on coarse pointers.
- Layout reflows down to 320px width without two-way scrolling.
- Decorative SVGs carry `aria-hidden`.
- Validate on blur, then live while the user fixes the value.
- Dialogs only for irreversible or blocking decisions; everything else is inline or a toast.
- One primary button per view region.

## Migrating an existing app

1. Install the package and import `@a31labs/rax/styles.css` (and optionally `tailwind.css`) as described in Setup.
2. Set your accent inputs on `:root` (hue, chroma, lightness, ink lightness) and check contrast.
3. Choose how modes are switched: set `data-mode` on `<html>`, or keep an existing `.dark` class, which Rax also honours.
4. Apps with shadcn-style variables (`--background`, `--primary`, `--border`, ...): delete the app's own variable blocks (the `:root { --background: ... }` and `.dark { ... }` rules), then add `@import "@a31labs/rax/compat/shadcn.css";` with the other imports at the top of the stylesheet (an `@import` cannot come after rules). It points those variable names at Rax roles, so existing components pick up the new look without edits.
5. Apps with hand-written components: skip the compat file and replace local components with Rax ones page by page, starting with Button, Field and Input, then tables and overlays. Remove the old CSS as each one goes.
6. Review each migrated page in light and dark.

## Versioning

Rax follows semver, managed with changesets.

- Patch: visual polish that keeps the API.
- Minor: new components, options or tokens.
- Major: renamed or removed tokens, classes or props.

Every component change is reviewed on its docs page in light and dark before release, and releases are published from CI with npm provenance.
