# @a31labs/rax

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
