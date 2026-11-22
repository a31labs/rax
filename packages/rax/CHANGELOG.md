# @a31labs/rax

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
