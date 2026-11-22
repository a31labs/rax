---
"@a31labs/rax": minor
---

New entry points with optional peer dependencies:

- `@a31labs/rax/chart`: a thin layer over Recharts (^3.11): `ChartContainer` with a series config, `ChartTooltip`, `ChartLegend`, `chartVar`, and six fixed categorical colour tokens `--rax-chart-1` to `--rax-chart-6`.
- `@a31labs/rax/date-picker`: `DatePicker`, `DateRangePicker` (with presets), `TimeInput` and `DateTimePicker` on react-day-picker (^10). Plain dates are `YYYY-MM-DD` strings; date-times are instants shown in the viewer's or a given time zone.

DataTable: the header background reaches the right edge after a resize, and the columns menu moved into the header row as an icon button. Popover takes `aria-label` and `initialFocus`.

PageHeader takes `level` (1–3, default 1) for the title heading.

Avatar is 32px instead of 28px.
