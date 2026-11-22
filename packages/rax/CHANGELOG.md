# @a31labs/rax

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
