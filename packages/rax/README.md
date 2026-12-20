# Rax

[![npm](https://img.shields.io/npm/v/@a31labs/rax)](https://www.npmjs.com/package/@a31labs/rax) [![license](https://img.shields.io/npm/l/@a31labs/rax)](https://github.com/a31labs/rax/blob/main/LICENSE)

A flat, high-contrast React design system for dense, data-heavy apps. You pick one accent colour; Rax derives every role from it, in light and dark mode. Components are built on [Base UI](https://base-ui.com), so focus, keyboard and screen-reader behaviour come with them, and the CSS ships precompiled in `@layer rax`, so your own styles always win.

**Docs with every component and state, in light and dark: [rax.a31.at](https://rax.a31.at)**

[![Rax docs](https://rax.a31.at/og.png)](https://rax.a31.at)

## Install

```sh
pnpm add @a31labs/rax react react-dom lucide-react
```

React 19 is required. `recharts` (Chart) and `react-day-picker` (DatePicker) are optional peers, installed only when you use those components.

## Setup

Import the CSS once, at the top of your main stylesheet, and set your accent:

```css
@import "@a31labs/rax/styles.css";   /* fonts, tokens and every component, inside @layer rax */

:root { --rax-h: 258; --rax-c: 0.22; --rax-al: 0.55; --rax-al-dark: 0.66; }  /* hue, chroma, lightness light/dark */
```

With Tailwind v4, import `tailwindcss` after Rax, then `@a31labs/rax/tailwind.css` to map the Tailwind theme to Rax tokens. Ready-made accents (blue, teal, yellow, graphite) are in the [design rules](https://rax.a31.at/foundations/rules).

Import each component from its own subpath:

```tsx
import { Button } from "@a31labs/rax/button";
import { Field } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";

export function Profile() {
  return (
    <form>
      <Field label="Display name" hint="Shown on your profile">
        <Input name="name" />
      </Field>
      <Button variant="primary" type="submit">Save</Button>
    </form>
  );
}
```

Light and dark follow the system setting. Set `data-mode="light"` or `"dark"` on `<html>` (or on any element, to scope a region) to override it, and `data-density="compact"` for tighter tables and controls.

## Components

- **Inputs:** Button, IconButton, Field, Input, Textarea, Select, Combobox, Checkbox, Radio, Switch, NumberInput, PasswordInput, OtpInput, Slider, SearchInput, TagInput, ColorInput, CopyField, TileGroup, ChipGroup, SegmentedControl, FileDrop, DatePicker, DateRangePicker, TimeInput, DateTimePicker
- **Overlays and feedback:** Dialog, ConfirmDialog, Drawer, Popover, Menu, Tooltip, Toast, Alert, Progress, Spinner, Skeleton
- **Data:** DataTable, FilterBar, Pagination, Chart, BarList, Sparkline, Tracker, Stat, KeyValueList, Timeline, Badge, Indicator, RelativeTime
- **Layout and navigation:** AppShell, SidebarShell, RailShell, PageHeader, Panel, Card, Tabs, Accordion, Breadcrumbs, Steps, EmptyState, SelectionBar, SortableList, Separator
- **Content:** CodeBlock, Kbd, Avatar, Highlight, Aura, ThemeToggle

Each one has a page with live examples, its states and a copyable snippet: [rax.a31.at/components/all](https://rax.a31.at/components/all).

## Labels and i18n

Built-in strings (aria-labels, button texts, empty and error messages) live in `defaultLabels`, one namespace per component. Translate them once:

```tsx
import { LabelsProvider } from "@a31labs/rax/labels";

<LabelsProvider locale="de-DE" labels={{ pagination: { next: "Weiter", pageOf: (page, total) => `Seite ${page} von ${total}` } }}>
  <App />
</LabelsProvider>
```

Components also take `labels={{ ... }}` per instance (defaults < provider < prop; `undefined` never overrides). `useLocale()` gives the provider locale, `en-US` without one.

## For coding agents

The package ships its rule set as `DESIGN.md` (`node_modules/@a31labs/rax/DESIGN.md`): when to use which component, its props and the do's and don'ts. Point your agent at it, or use the bundled MCP server, which answers from the installed version:

```sh
claude mcp add rax -- npx -y -p @a31labs/rax rax-mcp
```

Setup for Cursor and VS Code: [rax.a31.at/foundations/mcp](https://rax.a31.at/foundations/mcp). Agents without MCP can read [llms.txt](https://rax.a31.at/llms.txt).

## Links

- [Docs](https://rax.a31.at)
- [Changelog](https://github.com/a31labs/rax/blob/main/packages/rax/CHANGELOG.md)
- [Source and issues](https://github.com/a31labs/rax)

MIT licensed.
