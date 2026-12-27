# @a31labs/rax

## 0.18.1

### Patch Changes

- 6c26836: SegmentedControl: hover no longer covers the selected item's fill. On touch screens, where hover stays after a tap, the item just selected looked barely selected.

## 0.18.0

### Minor Changes

- f5fd793: Compact density and phones also narrow the padding of panels, stats, table footers and the RailShell page (`--rax-pad-x`, `--rax-pad-y`, `--rax-gap`). Separate stats sit two per row on phones, and Stat has `size="sm"`.
- f5fd793: FilterBar: on phones only the search shows, with a Filters button that opens the other filters; `active` puts a count on it. Active FilterChips stay visible.

## 0.17.3

### Patch Changes

- f42754a: RailShell sets `--rax-shell-bottom` to the height of its tab bar on phones; a sticky SelectionBar uses it and is no longer hidden behind the bar.
- f42754a: Drawer: clicks with the mouse reach every control in the body. Radio tiles (TileGroup) ignored them, because the press started a swipe.
- f42754a: SortableList: a row with long content shrinks instead of making the list wider than its container.
- f42754a: DataTable: a table with row actions no longer makes the whole page wider than the screen, and from 640px the actions stay in view while the table scrolls sideways.

## 0.17.2

### Patch Changes

- f21da7c: RailShell: below 1024px the subnav row no longer has 16px of empty space under its links, left for the footer that is hidden there.

## 0.17.1

### Patch Changes

- afb2c8a: Intl formatters are shared instead of created on every render: RelativeTime, DataTable, Pagination, SelectionBar, BarList and the date pickers format the same output, but a table of 1,000 RelativeTime cells re-renders about 50x faster in formatting.
- 82562ca: Touch screens: text fields (Input, Textarea, Combobox, TagInput, OTPInput and the inputs built on them) use 16px text on coarse pointers, so iOS no longer zooms in on focus; new token `--rax-fs-input`. RailShell: below 640px the bottom tab bar's tabs share its width instead of taking 64px each, so six or seven fit a 360px screen without scrolling sideways.

## 0.17.0

### Minor Changes

- 68af61a: Combobox: async support (`loading`, `filter`, `searchDelay`), item `group` and `disabled`, `renderOption`, `labels`.
- 4b6944b: Field: `description`, `name`, `required`, `optional`, `hideLabel`, `orientation="horizontal"`. New `Form` with Standard Schema validation, async submitting state, errors mapped to `<Field name>` and focus on the first invalid control.
- 86db09f: FileDrop: `name` (native form submit), controlled/uncontrolled `value`/`defaultValue`/`onValueChange` with a file list and remove buttons, `maxFiles`, `onReject`, `invalid`, `uploads` progress rows and `labels`.
  Dialog and Drawer: `dirty` asks "Discard changes?" before Escape, backdrop click or the close button closes (`labels` to translate); Drawer gains `side="bottom"`.
- acc6745: New `@a31labs/rax/labels` entry: `defaultLabels`, `LabelsProvider` (`labels`, `locale`), `useLabels`, `useLocale`. Built-in English strings of Pagination, Spinner, Drawer, Toast, Breadcrumbs, AppShell, RailShell, SidebarShell, ConfirmDialog, CopyField, CodeBlock, CopyButton, DataTable, SearchInput, FilterBar, Combobox, ColorInput, PasswordInput, SelectionBar, FileDrop, BarList and the date pickers can now be translated through the provider or a per-component `labels` prop; string props such as `emptyText` still win. DatePicker, NumberInput, Slider, RelativeTime and BarList use the provider locale unless `locale` is set; BarList and DataTable sorting no longer use the runtime locale.
- e574588: DataTable: `renderExpanded`, `pageSizeOptions` + `onPageSizeChange`, footer row range, `locale`, `labels`. Pagination: unknown-total mode (`hasMore`), item range summary (`totalItems` + `pageSize`), `renderLink`, `locale`, `labels`; `pageCount` is now optional.

### Patch Changes

- 8e45ff9: Add jsx-a11y lint; narrow, documented lint-disable comments in source.
- 4fe56ef: FileDrop: the button name now includes the hint text (WCAG 2.5.3 label in name); only errors stay in the description.

## 0.16.0

### Minor Changes

- c3883b6: Panel: `collapsible` (with `open`, `defaultOpen`, `onOpenChange`) turns the head into a full-width toggle; new `badge` slot after the title and `disabled` for read-only body, actions and footer.
  Alert: optional trailing `action`, e.g. a Retry button, that wraps under the text on narrow widths.
  CopyButton (`@a31labs/rax/copy-button`): a new inline copy button for table cells and values, icon-only or with a label, with a "Copied" confirmation and a fallback for blocked clipboards.
  DataTable: in `manual` mode `sort` and `onSortChange` are optional (no sortable columns without `onSortChange`), and the load-more form no longer needs `total` (the footer then counts the loaded rows).

## 0.15.0

### Minor Changes

- 9dc805f: New `@a31labs/rax/eslint` flat-config preset that checks the design rules in app code: hard-coded colours, Tailwind palette classes and raw Base UI imports are errors; a raw `<button>` and the `dark:` variant are warnings. See "ESLint preset" in DESIGN.md.

### Patch Changes

- 086a1c2: Fixes from the December 2026 review.
  
  - Translated pages (Chrome and Edge page translation): Button with an icon no longer throws when `loading` starts; Field, FieldGroup, Badge, Alert, ChipGroup, PageHeader and Highlight no longer throw when an error, tone, icon, chip or query changes; Pagination, SelectionBar, Steps, Stat, BarList and the DataTable footer no longer keep a stale count. Text that sits beside other elements now has a `<span>` of its own, and Button always wraps its children in `.rax-btn__label`.
  - `translate="no"` on Kbd, CodeBlock code, Avatar initials, mono KeyValueList values and TagInput chips.
  - TagInput: `name` posts every tag (one field per tag) and `required` is met by a tag; removing a tag moves focus to the text field.
  - Pagination: Previous and Next use `aria-disabled` at the ends, so they keep keyboard focus.
  - RelativeTime: the server render is a UTC stamp, so hydration matches in every time zone; 59.6 minutes reads "1 hour ago", not "60 minutes ago".
  - Forced colours: the Radio dot, the Switch thumb and state, and the pressed SegmentedControl item are visible.
  - ESLint preset: `"Issue #123"`, `"/docs#feed"` and `href="#add"` are no longer reported as hex colours.
  - Smaller: an empty-string `error` on Field shows the hint; SearchInput ignores Escape while read-only, disabled or composing; Skeleton keeps `style.width`; Progress with `max={0}` no longer renders `NaN%`; MultiSelect no longer accepts `action` (it was passed to the DOM); `rax-mcp` answers an unknown protocol version with the latest one it speaks.
  - DESIGN.md: the light colour table matches `tokens.css` again.

## 0.14.1

### Patch Changes

- 7a92252: The Tailwind bridge's `font-mono` utility now also sets the mono weight (`--rax-mono-weight`), so mono text in app layouts matches the components. A weight utility on the same element (`font-normal`, `font-semibold`) still wins.

## 0.14.0

### Minor Changes

- c5b7083: Mono text (inline code, CodeBlock, Kbd, mono Input, CopyField, ColorInput, OtpInput, mono TagInput, KeyValueList mono values) is set in Red Hat Mono 500 instead of 400. The weight is a new token, `--rax-mono-weight`; set it to 400 to keep the old look.

## 0.13.0

### Minor Changes

- 8a411e9: Select: `action` (`{ label, icon?, onSelect }`) adds a last row below a separator that runs `onSelect` instead of choosing a value, e.g. "Add new group".

## 0.12.0

### Minor Changes

- 6fe0af6: RailShell: collapsing the subnav also narrows the rail to its icons (labels in the title), and the collapse button is an icon before the subnav footer, in the footer row, instead of a row of its own.

## 0.11.0

### Minor Changes

- ed24023: RailShell: `subnavCollapsible` (with `subnavCollapsed`, `defaultSubnavCollapsed`, `onSubnavCollapsedChange`) adds a "Collapse navigation" row that narrows the subnav to its icons from 1024px; `subnav.collapsedFooter` replaces the footer while collapsed.

## 0.10.0

### Minor Changes

- c00a5b0: RailShell: a rail item with `divider` gets a line above it (a vertical line in the phone tab bar), to set a group of sections apart.
- 139deb2: RailShell: `subnav.footer` is pinned to the bottom of the subnav column (hidden below 1024px, where the subnav is a row).

## 0.9.0

### Minor Changes

- 8576dd6: RailShell: subnav items take an `icon` and a `badge`, and `subnav.groups` adds labelled groups after `items`; subnav links look like SidebarShell's (control height, icon, accent bar on the current page). The rail is 96px wide, so labels like "Overview" stay on one line, and the subnav column 240px.

## 0.8.3

### Patch Changes

- 35287c3: Chart docs: value axes use `YAxis width="auto"`, so tick labels are never clipped on the left edge.

## 0.8.2

### Patch Changes

- b942c95: Mobile fixes: PageHeader actions and Panel header actions wrap instead of overflowing or squeezing the title (a Panel's actions move under its heading when both do not fit); long PageHeader and Panel titles without spaces (paths, hashes, metric names) break instead of overflowing; Tracker's gaps shrink with many segments, so a row of hundreds of segments no longer overflows.

## 0.8.1

### Patch Changes

- a3e6c5f: Mobile fixes: SortableList rows can be dragged by touch and pen; a tap no longer pauses a timed Toast for good; SegmentedControl scrolls instead of overflowing narrow screens; RailShell tab bar labels no longer break mid-word on phones; KeyValueList spaces its stacked pairs on phones again; FileDrop no longer lets the browser open a file dropped while it is disabled or busy. Select, MultiSelect and Menu take `modal` (default true).
- a3e6c5f: Stat: a linked stat no longer underlines its value on hover; a cell in a joined StatGrid tints surface-2 instead (separate cards keep their darker border).

## 0.8.0

### Minor Changes

- fae30ce: Stat: `href` (with `renderLink` or the LinkProvider) makes the whole stat a link to the rows it counts, a stretched link on the value named "<label>: <value>".
  Stat: `tone` (`danger` | `warn` | `ok`) colours the value in the status ink; `size="lg"` sets a 30px value for leading figures.
- fae30ce: Tracker: new component (`@a31labs/rax/tracker`), a row of equal status segments for uptime and heartbeat bars, CI runs or SLA days, with a required text summary, per-segment labels, `slots` padding and optional `onSelect` buttons.

### Patch Changes

- fae30ce: README, description, homepage and keywords on the npm page.

## 0.7.0

### Minor Changes

- 74b6f2c: BarList: `total` sets the share base when the list is only the top N.
  BarList: a `renderLink` prop for rows with `href`, which wins over LinkProvider.
  BarList: `empty` (`{ title, description }`) shows an empty state when there are no items.
  BarList: items take `description` (a second line in ink-2) and `action` (a control at the end of the row, outside the link).
  ChartTooltipContent supports Recharts' `labelFormatter` for the heading.
  Badge sizes a leading icon in neutral and accent badges to 14px.
  ChipGroup: new `FilterChips` for removable active-filter chips with "Remove <label>" buttons.
  Toast: opt-in `duration` (ms) auto-dismisses non-danger toasts, paused while hovered or focused.
- 74b6f2c: DataTable: Shift-click on a row checkbox selects or clears the range from the last clicked row (client and manual mode).
  DataTable: the whole checkbox cell toggles the checkbox and never follows `rowHref`.
  DataTable: column `actions` (hidden header, end-aligned, never main/sortable/hideable, clicks never navigate) and `headerHidden` (visually hidden header that keeps its name).
  DataTable: column `main: false` drops the first column's weight-600 emphasis.
  DataTable: `getRowAttrs(row)` adds `data-*`/`aria-*` attributes per row; `data-disabled` dims the row.
  DataTable and EmptyState: `empty.description` / `description` accept rich content (ReactNode).
  DataTable: `state="refreshing"` keeps the current rows, dimmed and `aria-busy`, while new data loads.
  DataTable: column `hideBelow` (`sm` | `md` | `lg`) hides the column under 640, 768 or 1024px.
  DataTable: `manual.onLoadMore` with `hasMore` and `loadingMore` shows a "Load more" button instead of the pager.
- 74b6f2c: Field: rows stay at the top next to a taller grid neighbour (`align-content: start`).
  Field: new `FieldGroup` (fieldset + legend styled as the label, hint, error, `aria-describedby`/`aria-invalid`) and `FieldError` (the error line on its own), exported from `field` and the root.
  Select: a long value truncates with an ellipsis instead of wrapping.
  Select: per-item `disabled`; an item with value `""` (e.g. "Any") is selectable and shown as the value instead of the placeholder.
  Checkbox, Radio, RadioGroup, Switch, TileGroup and FileDrop follow a disabled ancestor `<fieldset>` (except inside its first legend).
  SegmentedControl: per-item `disabled` and `title`.
  CopyField: `showLabel`, `display` (shown value, `value` is copied), `copyable={false}`; `id`, `aria-describedby` and `aria-invalid` go to the input so it works inside Field (`label` is now optional).
  TileGroup: `size="sm"` for rows of small samples (96px minimum, compact padding, check reserves no space).
  FileDrop: `loading` (spinner after 100ms, `aria-busy`, new files ignored).
  Inline `<code>` outside CodeBlock gets a style in base.css (mono, surface-2, badge radius, at least 14px).
- 74b6f2c: Breadcrumbs: a `renderLink` prop for one router link, which wins over LinkProvider.
  PageHeader: `description` line under the title; `renderLink` passed to its breadcrumbs.
  FilterBar: `loading`, `searchLabel` (accessible name of the search input) and `inputRef`.
  Dialog: `size` (`default` 440px, `lg` 640px, `xl` 960px).
  Menu: `align` (`start`, `center`, `end`) for the popup.
  Card: `mediaAspect` (`video`, `square`) and `mediaFit` (`cover`, `contain`).
  Steps: horizontal Steps fit their container (equal shares, labels wrap) and stack when the container is too narrow, not only on narrow viewports.
  Steps: `description` renders in a div, so it can hold block content.

## 0.6.0

### Minor Changes

- f0ac305: New components: NumberInput, PasswordInput, Slider (single value or range), OtpInput, Indicator, Highlight and Aura. All are in the root export and on their own subpaths.
  
  The package now ships an MCP server, `rax-mcp`, for coding agents: `claude mcp add rax -- npx -y -p @a31labs/rax rax-mcp`. It answers from the installed version's DESIGN.md, with the tools list_components, get_component, search_components and get_design_rules.

### Patch Changes

- f5d35af: Dialog: the body keeps room for the focus ring, so full-width fields show it on all four sides instead of being clipped left and right by the scrolling body.
- f5d35af: DataTable: the Columns menu button stays in view (sticky header cell) when wide columns scroll the table sideways.

## 0.5.0

### Minor Changes

- 0d9c440: `LinkProvider` in `@a31labs/rax/link` sets the link that ButtonLink, Menu, Card, the shells, Breadcrumbs and BarList render for their `href`s, so an app plugs in its router once. A `renderLink` prop still wins; without a provider links stay plain `<a>`. Breadcrumbs and BarList links now go through it too.
- 27bcf72: Menu items take `href`: they render as real links (new tab, middle click) through Base UI's link item; `renderLink` plugs in a router link.

## 0.4.0

### Minor Changes

- 97775de: New role `--rax-accent-icon` for accent icons (PageHeader, Panel, Stat, Menu, current SidebarShell and RailShell item), and optional inputs `--rax-accent-text-color[-dark]` and `--rax-accent-icon-color[-dark]` for pale accents. In dark mode accent text, links and accent icons now use the plain accent instead of a paler mix with the light ink; every preset keeps 4.5:1. The yellow preset sets a darker gold for text and icons in light mode instead of an olive mix.
- cccc743: `ButtonLink` in `@a31labs/rax/button`: a real link styled like Button (`variant`, `tone`, `size`), with `renderLink` for router links.
- 9eb8bec: Drawer takes `size="lg"` (560px) for side forms with two-column fields. Field sets `align-content: start`, so a field stretched by a taller grid neighbour (one with a hint) no longer pushes its control down.
- 9f39dc1: `MultiSelect` in `@a31labs/rax/select`: a Select whose value is a list, for filters over short fixed lists. The popup stays open while items toggle and the trigger lists the chosen labels.
- d3a2d20: DataTable: a column's `wrap` lets its text wrap onto more lines (8px vertical padding, the row grows), for long descriptions. Cells still never wrap by default.

### Patch Changes

- bae8996: SidebarShell keeps the sidebar column's surface and edge down the whole page, below the sticky sidebar, so full-page captures and print no longer show the sidebar background ending at the viewport height. It is a background image on the shell, so an app's background colour on the shell keeps working.
- a58baad: DataTable keeps its empty state, error and Retry button in view when the columns are wider than the panel: on narrow screens they no longer sit off to the side of the horizontally scrolling table.

## 0.3.0

### Minor Changes

- 27702ac: An `info` status tone, so informational states get a glyph like the other statuses.
  
  - New tokens `--rax-info`, `--rax-info-soft` and `--rax-info-ink` (a fixed cyan-blue, hue 230, apart from any accent), also in the Tailwind bridge as `info`, `info-soft` and `info-ink`.
  - Badge takes `tone="info"` with the solid Info glyph. Timeline, Progress, Panel and Stat `iconTone`, and chart `color` take `info` too.
  - Alert and Toast `info` use the info colours instead of the accent (the Alert glyph was ink, it is now info-ink).
  - Timeline status glyphs are drawn in the status ink colour; light `--rax-warn` was under 3:1 on the surface.
  - DESIGN.md maps log levels onto status tones: fatal/error `danger`, warning `warn`, info `info`, debug/trace `idle`.

## 0.2.0

### Minor Changes

- 84f3e16: DataTable: `reorderable` lets users reorder columns (all but the first) from the Columns menu, by dragging a grip or with the keyboard. The order is stored with widths and visibility under `storageKey`; "Reset columns" restores it.
- App layouts, a second accent, outline and toned buttons, and fresher colours.
  
  - Optional second accent: set `--rax-h2`, `--rax-c2`, `--rax-al2` and `--rax-al2-dark` to get `--rax-accent-2` with `-ink`, `-soft` and `-line`. Without them it equals the accent. Badge, Progress and Timeline take `tone="accent-2"`, chart series `color: "accent-2"`.
  - Fresher colours: lighter background and neutrals, accent chroma 0.22, more saturated status colours and chart slots (re-validated for contrast and colour-vision separation).
  - DataTable takes `toolbar`, a row inside the panel above the table for FilterBar and view controls.
  - Status glyphs in Badge, Alert, Toast, Timeline, Field, FileDrop and TagInput are lucide icons; the `--rax-g-*` mask tokens are removed.
  - Panel (and DataTable) takes `icon` and `iconTone`, and PageHeader takes `icon`: an optional plain lucide icon in the tone colour on the title line.
  - SidebarShell (`@a31labs/rax/sidebar-shell`) and RailShell (`@a31labs/rax/rail-shell`): app layouts with a wide sidebar, or a top bar with an icon rail and an optional page column.
  - Button takes `variant="outline"` (tone edge and label, transparent fill) and `tone` (`accent` | `ok` | `warn` | `danger`) for primary and outline buttons. New tokens `--rax-accent-text` and `--rax-warn-on`.
  - Menu items take `icon`, `description` and `current` for app and area switchers. SidebarShell takes `collapsible` (with `collapsed`, `defaultCollapsed`, `onCollapsedChange`, `brandMark`, `collapsedFooter`).
  - SidebarShell takes `topbar` and `navStart`, and groups can be `collapsible`. Stat takes `hint`, `icon` and `iconTone`; StatGrid takes `separate`.

## 0.1.0

### Minor Changes

- 2ca564a: New entry points with optional peer dependencies:
  
  - `@a31labs/rax/chart`: a thin layer over Recharts (^3.11): `ChartContainer` with a series config, `ChartTooltip`, `ChartLegend`, `chartVar`, and six fixed categorical colour tokens `--rax-chart-1` to `--rax-chart-6`.
  - `@a31labs/rax/date-picker`: `DatePicker`, `DateRangePicker` (with presets), `TimeInput` and `DateTimePicker` on react-day-picker (^10). Plain dates are `YYYY-MM-DD` strings; date-times are instants shown in the viewer's or a given time zone.
  
  DataTable: the header background reaches the right edge after a resize, and the columns menu moved into the header row as an icon button. Popover takes `aria-label` and `initialFocus`.
  
  PageHeader takes `level` (1–3, default 1) for the title heading.
  
  Avatar is 32px instead of 28px.
- 1559777: Initial release
- 2da741b: New components: SearchInput, Combobox, TagInput, ColorInput, FileDrop, TileGroup, ChipGroup, Accordion, Drawer, ThemeToggle (with `useMode` and `modeScript`), Steps, Timeline, Progress, Sparkline, BarList, CodeBlock, RelativeTime, Card and CardGrid, SelectionBar, SortableList.
  
  DataTable: `resizable` columns, a Columns menu (`hideable`, `defaultHidden`), layouts persisted with `storageKey`, whole-row links with `rowHref` and `onRowNavigate`, and `firstSort` per column.
  
  FilterBar now uses SearchInput (clear button, Escape clears). Tabs no longer show a vertical scrollbar.
