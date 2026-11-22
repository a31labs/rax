---
"@a31labs/rax": minor
---

App layouts, a second accent, outline and toned buttons, and fresher colours.

- Optional second accent: set `--rax-h2`, `--rax-c2`, `--rax-al2` and `--rax-al2-dark` to get `--rax-accent-2` with `-ink`, `-soft` and `-line`. Without them it equals the accent. Badge, Progress and Timeline take `tone="accent-2"`, chart series `color: "accent-2"`.
- Fresher colours: lighter background and neutrals, accent chroma 0.22, more saturated status colours and chart slots (re-validated for contrast and colour-vision separation).
- DataTable takes `toolbar`, a row inside the panel above the table for FilterBar and view controls.
- Status glyphs in Badge, Alert, Toast, Timeline, Field, FileDrop and TagInput are lucide icons; the `--rax-g-*` mask tokens are removed.
- Panel (and DataTable) takes `icon` and `iconTone`, and PageHeader takes `icon`: an optional plain lucide icon in the tone colour on the title line.
- SidebarShell (`@a31labs/rax/sidebar-shell`) and RailShell (`@a31labs/rax/rail-shell`): app layouts with a wide sidebar, or a top bar with an icon rail and an optional page column.
- Button takes `variant="outline"` (tone edge and label, transparent fill) and `tone` (`accent` | `ok` | `warn` | `danger`) for primary and outline buttons. New tokens `--rax-accent-text` and `--rax-warn-on`.
- Menu items take `icon`, `description` and `current` for app and area switchers. SidebarShell takes `collapsible` (with `collapsed`, `defaultCollapsed`, `onCollapsedChange`, `brandMark`, `collapsedFooter`).
- SidebarShell takes `topbar` and `navStart`, and groups can be `collapsible`. Stat takes `hint`, `icon` and `iconTone`; StatGrid takes `separate`.
