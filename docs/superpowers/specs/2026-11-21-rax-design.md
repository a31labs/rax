# Rax: design spec

Status: approved, 2026-11-21
Package: `@a31labs/rax` (npm, public, MIT)

## 1. Intent

Every new app currently gets its own look, and each look takes several design passes. Rax ends that: one component system that every app installs, so all apps look consistent, professional and recognisably their own family, and an improvement made once ships to every app with a version bump.

Rax defines **shape, type, spacing, states and behaviour**. It does **not** define brand colour: each app supplies its accent (and may tint its neutrals) at runtime.

The system is tuned for readability first: generous controls, a 15px body, clear outlines on everything interactive, and status that never relies on colour alone.

### Goals

- One installable package with CSS, React components and the written rules.
- A docs app that shows every component in every state, so each one can be inspected, polished and regression-checked in isolation.
- Apps can adopt it without rewriting their screens in one go: a compatibility layer for existing token names ships with the package. Migrating the apps themselves is out of scope (see section 7).
- Open source apps can build it with no private registry.

### Non-goals

- Brand colours, logos, marketing pages. The company website keeps its own design.
- A theming engine with many presets. There is one look; the only runtime inputs are accent, mode and density.
- Supporting frameworks other than React 19.

### Anti-goals (failure even if it technically works)

- Apps still drifting apart because the package is easier to bypass than to use.
- A look that reads as a stock component kit or as generated UI.
- Decorative depth: shadows, gradients or glow on in-flow elements.
- Visual changes landing in apps without being visible in the docs app first.

## 2. Approaches

Decided in conversation:

| Option | Trade-off | Outcome |
|---|---|---|
| **A. npm package `@a31labs/rax` (CSS + React + rules)** | One source of truth, version bumps roll out changes; needs a release step | **Chosen** |
| B. Copy-in registry (components copied into each app) | Apps can fork freely, but improvements no longer propagate, which defeats the purpose | Rejected |
| C. CSS-only package | Simple, but complex components (data table, dialogs) would be rebuilt per app | Rejected |

Docs: a **custom docs app** (Vite + React) in the same repo, chosen over Storybook: fewer dependencies, renders in the system's own look, and it can host full in-context screens next to single components.

Builder-level choice made by the author of this spec (can be overridden):

- **Styling delivery: precompiled CSS with component classes, plus a Tailwind v4 theme bridge.** Components render semantic class names (`rax-btn`, `rax-btn--primary`) styled by `@a31labs/rax/styles.css`. Apps do not need to scan `node_modules` with Tailwind, and the CSS works in any build setup. A separate `@a31labs/rax/tailwind.css` maps Rax tokens into the Tailwind theme so app-level layout code can write `bg-surface`, `text-ink-2`, `border-line`, `rounded-panel`.
  Alternative considered: Tailwind utility classes inside the components. It requires every app to add an `@source` for the package and couples apps to Rax's Tailwind version; rejected.

## 3. The look (normative)

These values are the reference implementation of the current prototype (`design/variants/round-8.html`, Machined with Inter, size 15, crisp, roomy, corners 6/10, control edges and status glyphs on).

### 3.1 Typography

| Token | Value | Use |
|---|---|---|
| `--rax-font` | Inter (variable, 400 to 700), system sans fallback | All UI text |
| `--rax-mono` | Red Hat Mono (400, 500), system mono fallback | Code, IDs, keys, shortcuts only |
| `--rax-fs` | 0.9375rem (15px) | Body, controls, labels, table cells |
| `--rax-fs-sm` | 0.875rem (14px) | Secondary text, table headers, hints, badges |
| `--rax-fs-h` | 1.125rem (18px) | Panel titles |
| `--rax-fs-title` | 1.5rem (24px) | Page titles, stat values |

- **Nothing renders below 14px.**
- Line height 1.5 for text, 1.25 for headings.
- Weights: 400 body and cell values; 500 labels; 600 buttons, table headers, primary cell text, badges, active tab and nav item; 700 page title, panel title, stat value, empty-state title.
- Numbers in tables and stats use tabular figures in the UI font. Mono is never used for figures.
- No tracked capitals and no mono labels anywhere.
- Fonts are self-hosted from `@fontsource-variable/inter` and `@fontsource/red-hat-mono` and imported by the package CSS. No third-party font CDN (GDPR).

### 3.2 Size and spacing

| Token | Default | Compact (`data-density="compact"`) | Coarse pointer |
|---|---|---|---|
| `--rax-h-ctl` (control height) | 40px | 30px | 44px |
| `--rax-h-ctl-sm` | 32px | 26px | 40px |
| `--rax-px-ctl` (control side padding) | 16px | 12px | 16px |
| `--rax-row-h` (table row) | 48px | 34px | 48px |
| `--rax-cell-px` (table cell side padding) | 16px | 12px | 16px |

- Panel: head padding 16px 20px, body 20px, footer 16px 20px with 12px gap.
- Field: 8px between label, control and hint. Forms: 20px between fields, single column.
- Key-value lists: 12px row gap, 24px column gap.
- Page: 24px between sections.
- Layout spacing follows a 4px scale; control internals may use 2px steps.

### 3.3 Shape

- Radius: controls 6px (`--rax-r-ctl`), panels and dialogs 10px (`--rax-r-panel`), badges 4px (`--rax-r-badge`), checkbox 3px, switch and avatar fully round.
- Borders are 1px. Three border roles:
  - `--rax-line`: dividers and panel borders (structure, not interactive).
  - `--rax-line-strong`: emphasis lines, segmented control outline, neutral badge outline.
  - `--rax-edge`: the outline of anything you can click or type into. **At least 3:1** against its background.
- **Flat.** No shadows on anything in the page flow. Floating layers (dialog, popover, menu, tooltip, toast) use one shadow token, `--rax-shadow-float`, because they sit above content. *(Author's call: the prototype has no floating-layer shadow defined beyond the dialog; a single soft shadow keeps overlays separable from same-coloured panels, especially on black.)*

### 3.4 Colour roles

Rax ships the **roles**; apps set the **accent**. Neutral values are part of Rax (tinted towards the accent hue with very low chroma).

Runtime inputs an app sets on `:root`:

| Input | Meaning | Example |
|---|---|---|
| `--rax-h` | accent hue (oklch) | `258` |
| `--rax-c` | accent chroma | `0.2` |
| `--rax-al` | accent lightness, light mode | `0.55` |
| `--rax-al-dark` | accent lightness, dark mode | `0.66` |
| `--rax-accent-ink-l` | lightness of text on the accent in light mode (≈0.99 for dark accents, ≈0.16 for light ones such as yellow) | `0.99` |
| `--rax-accent-ink-l-dark` | lightness of text on the accent in dark mode; optional, defaults to `0.16` because dark-mode accents are light | `0.16` |

Roles (light / dark black):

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

Plus `--rax-accent`, `--rax-accent-ink`, `--rax-accent-soft`, `--rax-accent-line`, and status roles `--rax-ok|warn|danger`, each with `-soft` (fill) and `-ink` (text on soft fill, meets 4.5:1) variants.

Contrast rules:

- Body text 4.5:1 minimum (in practice well above).
- **Secondary text that carries meaning uses `--rax-ink-2` (7:1).** `--rax-ink-3` (4.5:1) is for placeholders, empty-cell dashes and disabled hints only.
- Control outlines (`--rax-edge`) and the focus ring 3:1 minimum.
- Few colours: one accent, three statuses, tinted neutrals. Status colour is never decorative.

Mode: `data-mode="light" | "dark"` on `<html>`. Without the attribute Rax follows `prefers-color-scheme`. Light is the documented default for apps. `prefers-contrast: more` raises `ink-2` and `edge` to `ink`.

### 3.5 Motion and feedback

- Colour and border transitions: 100ms. `transform` and `opacity` are the only animated geometry. Never `transition: all`.
- Loading indicators appear only after 100ms (no flash for fast responses).
- Nothing animates for decoration. Under `prefers-reduced-motion: reduce` nothing travels; spinners become static.
- Focus: a 2px ring offset by 2px in `--rax-focus` on every interactive element, shown instantly on `:focus-visible`. Inside tight containers (tabs, nav, list rows) the ring is inset (offset −2px).

## 4. Components

Every component ships as a React component (Base UI underneath where behaviour is non-trivial) and as documented CSS classes. Each component's docs page shows all of: default, hover, focus-visible, active, disabled, loading (where relevant), error (where relevant), compact density, light and dark.

### 4.1 Primitives (`@a31labs/rax/<name>`)

| Component | Rules |
|---|---|
| **Button** | Variants: `primary` (accent fill, accent-ink text), `secondary` (surface fill, `edge` outline), `ghost` (no fill, ink-2, surface-3 on hover), `danger` (danger-soft fill with danger outline; solid danger on hover). Sizes: default, `sm`. Weight 600. Active state shifts 1px down. Disabled at 50% opacity with `not-allowed` cursor. `loading` shows a spinner after 100ms and keeps the width. One primary per view region. |
| **IconButton** | Square button with the same variants. **Requires `label`** (aria-label and tooltip). Icons without words only for universally known actions (close, more, copy, delete with confirm); everything else gets icon plus text. |
| **Input / Textarea** | Surface fill, `edge` outline, hover outline `ink-3`, focus ring per 3.5. Placeholder only shows a format example, never replaces the label. Read-only: surface-2 fill. Disabled: 55% opacity. |
| **Select** | Same shape as Input; Base UI Select for the popup (floating layer rules). |
| **Checkbox / Radio** | 18px, `edge` outline, accent fill when checked, the label is part of the hit area. |
| **Switch** | For immediate on/off settings only; forms that submit use Checkbox. |
| **Field** | Label on top (500, body size), control, hint below in ink-2 at 14px. Error state: danger outline on the control, hint replaced by the error text in danger-ink, weight 500, with the danger glyph in front. Validation runs on blur, then live while the user fixes it. |
| **Badge** | 22px high, 8px side padding, 14px, weight 600, radius 4px. Neutral: surface fill with `line-strong` outline. Status badges (`ok`, `warn`, `danger`, `idle`) always show their glyph (circle check, triangle, octagon cross, empty ring) before the word. `accent` badge for counts and "new". |
| **Tabs** | For switching **views of content**. Underline style: items `h-ctl` high, 14px side padding, ink-2 text; hover gives surface-2 with top-rounded corners; the selected item gets ink text, weight 600 and a 3px bar in `--rax-focus` sitting on the 1px `line` baseline. |
| **SegmentedControl** | For switching **a mode or filter** (preview width, table state, list/grid). Joined buttons in one `line-strong` outline, radius `r-ctl`, dividers between items, selected item surface-3. Never used for navigation. |
| **Panel** (Card) | Surface fill, 1px `line` border, radius 10px, no shadow. Optional head (surface-2 fill, title 700 at 18px, description in ink-2) and footer (surface-2, actions right-aligned, a destructive action left). Never a panel inside a panel. |
| **Dialog** | Only for irreversible or blocking decisions. Floating layer shadow, scrim, focus trapped, Escape closes, initial focus on the least destructive action. |
| **Popover / Menu / Tooltip** | Base UI. Floating layer rules. Tooltips never hold information that is not available elsewhere. |
| **Toast** | Stays until dismissed (close button always present); optional single action (for example "Undo"). Announced via `role="status"`. |
| **Alert** (inline callout) | Status soft fill, glyph, title optional, text in ink. |
| **Kbd, Avatar, Spinner, Skeleton, Separator, Breadcrumbs, Pagination** | Small helpers following the same tokens. Breadcrumb separators are a slash, never a middle dot. |

### 4.2 Patterns (`@a31labs/rax/<name>`)

| Pattern | Rules |
|---|---|
| **AppShell / TopNav** | 56px bar on surface with a bottom `line`. Brand left, nav items styled exactly like Tabs (full-height items, 3px bar on the current page), actions right. |
| **PageHeader** | Breadcrumbs, page title (24px, 700), actions aligned to the title's baseline on the right. |
| **DataTable** | TanStack Table v9. Works client-side by default (sorting, filtering, pagination in the browser); a `manual` mode hands sorting, filtering and pagination state to the app as controlled props for server-loaded data. FilterBar is separate: the app passes its filter value into DataTable (`globalFilter` / `columnFilters`). *(Author's call.)* Header row surface-2, 14px, weight 600, ink-2. Rows `row-h`, divided by `line`, hover surface-2, selected row accent-soft with a 3px accent edge on the left. Text left, numbers right with tabular figures. First column: primary text (600) with an optional subtitle **on the same line** in ink-2 at 14px. Sortable headers are buttons with `aria-sort` and a direction caret. Optional row selection with a header checkbox. Built-in states: loading (skeleton rows), empty (EmptyState), error (Alert with retry). Footer with counts and Pagination. Options: `columnRules` (vertical dividers, default **off**), `density`. Scrolls horizontally inside its panel on narrow screens; the page never scrolls sideways. |
| **FilterBar** | Search input, selects and a SegmentedControl in one row above a table, wrapping on small screens. |
| **EmptyState** | Title (700), one sentence in ink-2, optional primary action. |
| **ConfirmDialog** | Dialog preset for destructive actions: names the object, explains the consequence, danger button labelled with the verb ("Delete service"). |
| **CopyField** | Read-only mono input with a Copy button; confirms with a toast or inline "Copied". |
| **StatGrid / Stat** | Figures in a panel, cells divided by `line`. Label 14px ink-2, value 24px 700 tabular. |
| **KeyValueList** | Two columns, keys in ink-2, values in ink; values may be mono when they are code. |

### 4.3 Interaction rules that apply everywhere

- Never colour alone: status pairs colour with a glyph and a word; errors pair with a glyph and text; selection pairs with a checkbox or edge.
- Targets at least 24px; default controls 40px; 44px on coarse pointers.
- Layout reflows down to 320px width without two-way scrolling.
- Decorative SVGs carry `aria-hidden`. Icons come from `lucide-react` (peer dependency).

## 5. Package and repo

```
a31labs/rax (GitHub org a31labs, public, MIT; local checkout ~/git/a31/rax)
├─ packages/rax/            → published as @a31labs/rax
│  ├─ src/styles/           tokens.css, base.css, one CSS file per component
│  ├─ src/components/       one folder per component (tsx + css)
│  ├─ DESIGN.md             the rules from sections 3 and 4, written for humans and coding agents
│  └─ package.json          "exports" per component subpath
├─ apps/docs/               Vite + React docs app, deployed to GitHub Pages
└─ pnpm workspace, changesets for versioning
```

Consumption in an app:

```css
@import "@a31labs/rax/styles.css";      /* fonts, tokens, base, all component CSS, in @layer rax */
@import "@a31labs/rax/tailwind.css";    /* optional: Tailwind v4 theme mapped to Rax tokens */
:root { --rax-h: 258; --rax-c: 0.2; --rax-al: 0.55; --rax-al-dark: 0.66; }
```

```tsx
import { Button } from "@a31labs/rax/button";
import { DataTable } from "@a31labs/rax/data-table";
```

- Subpath exports per component; the root export re-exports primitives only (keeps TanStack out of apps that do not use the table).
- Peer dependencies: `react@19`, `react-dom@19`, `lucide-react`. Dependencies: `@base-ui/react` (1.x), `@tanstack/react-table` (9.x, only reached via the data-table subpath), the two fontsource packages.
- All CSS sits in `@layer rax`, so app styles override without specificity fights.
- Components accept `className` and forward refs. No style props.
- `DESIGN.md` ships inside the package so apps and coding agents read the rules from `node_modules/@a31labs/rax/DESIGN.md`.

Versioning:

- semver via changesets. Visual polish that keeps the API: patch. New components, options or tokens: minor. Renamed or removed tokens, classes or props: major.
- Every change to a component is reviewed on its docs page in light and dark before release.
- Published from CI with npm provenance.

## 6. Docs app

- One page per primitive and pattern with every state from section 4 laid out at once (not behind a control), plus a code snippet.
- A sticky control bar: light, dark, accent (presets plus a hue slider), compact density. Settings persist per viewer in localStorage.
- Two in-context screens: a workspace screen (shell, page header, stats, data table with all four states, detail panel, form, toast) and an inbox-style split view.
- A tokens page listing every role with its live value and contrast figure against its intended background.
- The rules page renders `DESIGN.md`.

## 7. Migration (follow-up projects, out of scope)

This build ends with the published package, the docs app and the compatibility layer. Each app migrates afterwards in its own plan. The notes below exist so the compatibility layer is built for real targets.

Shared first step for every app: install `@a31labs/rax`, import `styles.css`, set the accent inputs, set `data-mode` on `<html>`.

- **pgKuhl** (Next.js 16, Base UI, shadcn-style components in `src/components/ui`): `@a31labs/rax/compat/shadcn.css` (in scope; verify the mapping against pgKuhl's actual variables in `src/app/globals.css`) which maps the shadcn variable names (`--background`, `--foreground`, `--primary`, `--border`, `--input`, `--ring`, `--muted`, …) onto Rax roles. Existing components pick up the look immediately; then replace `src/components/ui/*` one by one with Rax imports and delete the local copy.
- **1hop** (Vite, hand-written components in `src/components/ui`, Geist fonts): remove the Geist font packages, import Rax, replace `button`, `dialog`, `form`, `feedback` and `layout` with Rax components screen by screen.
- **New app**: starts on Rax from the first commit; no local `components/ui` folder.

Migration is done when an app has no local copies of components that Rax provides and no colour or font literals outside its accent block.

## 8. Lab

`design/variants/` stays as an untouched lab for later experiments (signatures, fonts, traits). It is not part of the package. Ideas from the lab enter Rax only as a normal change reviewed in the docs app.

## 9. Left to the builder

- Exact component APIs (prop names beyond those stated here), file layout inside folders, test setup (at minimum: unit tests for DataTable sorting, filtering and selection; an accessibility check of every docs page).
- Docs app routing and navigation.
- Whether Tooltip, Popover and Menu share one floating-layer wrapper.
- How `tailwind.css` names its theme keys, as long as they mirror the role names.
