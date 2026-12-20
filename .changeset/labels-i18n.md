---
"@a31labs/rax": minor
---

New `@a31labs/rax/labels` entry: `defaultLabels`, `LabelsProvider` (`labels`, `locale`), `useLabels`, `useLocale`. Built-in English strings of Pagination, Spinner, Drawer, Toast, Breadcrumbs, AppShell, RailShell, SidebarShell, ConfirmDialog, CopyField, CodeBlock, CopyButton, DataTable, SearchInput, FilterBar, Combobox, ColorInput, PasswordInput, SelectionBar, FileDrop, BarList and the date pickers can now be translated through the provider or a per-component `labels` prop; string props such as `emptyText` still win. DatePicker, NumberInput, Slider, RelativeTime and BarList use the provider locale unless `locale` is set; BarList and DataTable sorting no longer use the runtime locale.
