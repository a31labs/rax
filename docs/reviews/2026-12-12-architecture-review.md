# Rax architecture and design review, 2026-12-12

Reviewed at commit 971bfca (branch `feat/eslint-preset`): build and packaging, tokens and CSS, shared helpers, a sample of components (Button, Dialog, Toast, ThemeToggle, Field, Select, Tabs, DataTable API), the package-level tests, CI, the MCP server, the ESLint preset and the docs build. The per-component review is in `2026-12-12-component-review.md`.

Status of each item: **checked** means I confirmed it against the code or by running something; **reasoned** means it follows from how the platform works but I did not reproduce it.

## Summary

The structure is sound: one subpath per component, a guarded root export, all CSS in one `@layer`, colours derived from a few accent inputs with contrast tests per preset, and a design document that doubles as the MCP source. I would not restructure any of that.

The suggestions below are ordered by what I would do first.

| # | Suggestion | Kind | Effort |
|---|---|---|---|
| 1 | Give value exports (`modeScript`, `cx`, plain-date helpers) an entry without `"use client"` | bug for server-component apps | small |
| 2 | Fix the hex-colour pattern in the ESLint preset before it ships | bug on this branch | small |
| 3 | Correct the light colour table in DESIGN.md and guard it with a test | docs drift | small |
| 4 | One way to override built-in English copy | architecture | medium |
| 5 | A "page was translated" regression test over every docs page | testing | small |
| 6 | `translate="no"` by default on content that is not prose | architecture | small |
| 7 | Same type for the same kind of text prop | API consistency | small |
| 8 | Fewer hand-kept component lists | maintenance | small |
| 9 | One real-browser test job | testing | medium |
| 10 | Let apps opt out of the bundled fonts | packaging | small |
| 11 | CI and Docker housekeeping | tooling | small |
| 12 | `light-dark()` for the mode tokens | later | medium |

## 1. Value exports are behind `"use client"` (reasoned)

`tsup.config.ts` puts `"use client"` on every built file, and `test/package.test.ts` enforces it. For components that is right. For plain values it is a problem: a server component that imports a non-component export from a client module gets a client reference, not the value.

Affected exports:

- `modeScript` (`theme-toggle`). DESIGN.md line 262 says to put it in an inline `<script>` in `<head>`. In a Next.js App Router app the `<head>` is in the root layout, a server component, so the documented use is the one that fails.
- `cx` (root), `formatPlainDate`, `parsePlainDate`, `DEFAULT_PRESETS` (`date-picker`), `chartVar` (`chart`; DESIGN.md line 389 already documents this one as a limitation).

The docs site is a Vite app with its own prerender, so nothing in this repo exercises the case.

Suggestion: one extra entry with no banner, for example `@a31labs/rax/server`, that re-exports only the pure values. It needs a second object in the tsup config (the banner is per config) and one exception in the banner test. Then point the `modeScript` sentence in DESIGN.md at it.

## 2. ESLint preset: the hex pattern flags text that is not a colour (checked, fixed)

`packages/rax/eslint.js` matches `#` followed by 3, 4, 6 or 8 hex digits anywhere in any string literal, at error level. I ran the pattern:

| String | Flagged |
|---|---|
| `"Issue #123"`, `"Order #2048"`, `"Ticket #100200"` | yes |
| `"#add"`, `"#feed"`, `"#bad"` (anchors, ids) | yes |
| `"#fff"` | yes (intended) |
| `"/docs#faq"`, `"PR #24 merged"`, `"#section"` | no |

Data-heavy apps print ticket and order numbers constantly, so the first real user will hit this. Suggestion: flag a hex only where it can be a colour: when it is the whole string, sits inside a Tailwind arbitrary value (`[#...]`), or follows `:` in a style string. Add the rows above to `test/eslint-preset.test.ts`.

Smaller: the colour-function pattern also matches prose such as `"use lab("`. Rare enough to leave.

Related: the docs app is not linted with the preset. Adding `...rax` for `apps/docs` in the root `eslint.config.js` would make the repo its own first user.

## 3. DESIGN.md colour table no longer matches tokens.css (checked, fixed, now tested)

Five light-mode values in the "Colour roles" table differ from `src/styles/tokens.css`. Dark values match.

| Role | DESIGN.md | tokens.css |
|---|---|---|
| `--rax-bg` | `oklch(0.968 0.005 h)` | `oklch(0.985 0.003 h)` |
| `--rax-surface-2` | `oklch(0.958 0.006 h)` | `oklch(0.968 0.005 h)` |
| `--rax-surface-3` | `oklch(0.925 0.008 h)` | `oklch(0.94 0.007 h)` |
| `--rax-line` | `oklch(0.885 0.008 h)` | `oklch(0.915 0.006 h)` |
| `--rax-line-strong` | `oklch(0.80 0.01 h)` | `oklch(0.85 0.008 h)` |

This file ships in the package and is what `rax-mcp` hands to coding agents, so a stale number there is repeated by every agent that reads it. Suggestion: fix the five values and add one test that parses the table and compares it with the tokens. `test/tokens-parse.ts` already reads the tokens, and the chart-slot table further down can go through the same check.

## 4. Built-in English copy has three different override mechanisms (checked)

Components contain user-visible or screen-reader-visible English in three styles:

- **Hard-coded, no override.** Spinner `"Loading"`; `aria-label="Main"` in all three shells; `"Navigation"` (sidebar drawer title); `"Breadcrumb"`; `"Pagination"`; Toast `"Dismiss"`; Combobox `"Show options"`; ColorInput `"Pick colour"`; ThemeToggle `` `Switch to ${next} mode` ``; DataTable `"Load more"`, `"Could not load data."`, `"No matches"`, `"Try a different filter."`, `"Nothing here yet"`, `"Columns"`, `"Select all"`, `"Automatic width"`, `` `Select ${...}` ``, `` `Resize ${c.header} column` ``.
- **One prop per string.** Combobox `emptyText`, FilterBar `placeholder` and `searchLabel`, SelectionBar `label`, FilterChips `label`.
- **A `labels` object.** The date pickers: `labels?: Partial<PickerLabels>`.

A German or Turkish app cannot fix the first group at all. Page translation does not rescue it either: browsers translate `aria-label` and `title` unevenly, so a translated page can show translated text with English accessible names.

Suggestion: one context with English defaults, built like `LinkProvider`, which is already the house pattern for "set once at the root":

```tsx
<LabelsProvider labels={{ loading: "Lädt", dismiss: "Schließen", selectAll: "Alle auswählen" }}>
```

Each component reads its strings from `useLabels()`. Strings with a variable in them must be functions (`resizeColumn: (name) => ...`), because word order differs by language. The existing per-component props stay and win over the context, so nothing breaks.

## 5. A regression test for translated pages (done, per component)

Done as `packages/rax/test/translate.test.tsx`: 22 before-and-after cases; 10 of the first 18 failed before the fixes. What it showed: text that is the only child of its element is safe, because React writes it through `textContent`. Only text with siblings breaks (stale text, or a `removeChild` / `insertBefore` error). The fix is `lib/own-text.tsx`, which gives such text a `<span>` of its own. The page-level loop below is still open.

Chrome and Edge translate by replacing text nodes with `<font>` elements. React then fails to update or remove a text node it still thinks it owns, which shows up as stale text or a `removeChild` / `insertBefore` error. The component agents list individual suspects; a test finds them all at once and keeps them fixed.

`apps/docs/src/a11y.test.tsx` already renders every docs page in a loop. The same loop can:

1. render the page,
2. wrap every text node in a `<font>` element (what the translator does),
3. click, type and toggle whatever the page offers,
4. expect no thrown error and no console error.

It runs in jsdom, needs no new dependency and covers all 68 components. This is the highest-value item for the browser-translate concern.

## 6. No component sets `translate="no"` (checked, fixed)

There is no `translate` attribute anywhere in `packages/rax/src`. Content that a translator should leave alone gets translated: `Kbd` keys, `CodeBlock` code, `CopyField` values (the user then copies a mangled value, or the visible value no longer equals what was copied), `Input mono`, `Avatar` initials, `OtpInput`, hashes and ids in `KeyValueList`.

Suggestion: set `translate="no"` in the components whose content is never prose (Kbd, CodeBlock, CopyField value, Avatar, OtpInput, `Input mono`), spread before `...rest` so a caller can override it. Add one line to DESIGN.md telling app authors to do the same for ids and addresses in table cells.

## 7. The same kind of text prop has different types (checked)

| Prop | `string` | `ReactNode` |
|---|---|---|
| `description` | Dialog, Drawer, Panel, Toast, ConfirmDialog, Menu item, BarList `empty` | EmptyState, Card, Steps, Timeline, TileGroup, DataTable `empty` |
| `hint` / `error` | Field, FieldGroup, FileDrop | Stat `hint` |
| `label` | Field, Tabs, Select items | Checkbox, Radio, Switch, Progress, SegmentedControl items |

Suggested rule: a prop that becomes an accessible name through `aria-label` stays `string`; anything rendered as content is `ReactNode`. Widening `string` to `ReactNode` is not a breaking change. It lets an app put a link in a field hint, and it lets an app wrap part of a description in `<span translate="no">`.

## 8. Adding a component touches about eight hand-kept lists (checked, both reductions done)

`tsup.config.ts` entries, `package.json` exports (about 270 lines), `styles.css` imports, `src/index.ts`, a DESIGN.md heading, the docs registry and page, and sometimes `SPECIAL` in `rax-mcp.mjs` and `WRAPPED` in `eslint.js`. Tests cover the exports and the DESIGN.md heading.

Cheap reductions:

- `entry: ["src/index.ts", "src/*/index.ts"]` in tsup replaces the 68-item list. `lib` and `styles` have no `index.ts`, so the glob skips them.
- A test that every `src/*/*.css` file is imported by `styles.css`. Today all of them are (I checked), but nothing enforces it, and a missing import is a component that ships unstyled without any error.

I would leave the explicit `exports` map alone. A `"./*"` pattern is shorter, but the explicit list is what publint and the resolve test check against.

## 9. Nothing is tested in a real browser (checked)

Every test runs in jsdom, which does not evaluate `@layer` order, `oklch()`, `color-mix()`, focus rings, pointer media queries, floating-layer positioning or right-to-left layout. The CSS contract tests work around that by parsing the stylesheet as text, which is clever and worth keeping, but it checks what is written, not what is rendered. The axe test has to switch `color-contrast` off for the same reason. DESIGN.md's release rule ("every component change is reviewed on its docs page in light and dark") is a manual step.

Suggestion: one Playwright job against the built docs site that opens the five demo screens and the catalog in light and dark, runs axe with contrast on, and stores screenshots. That automates the manual release step. Start with those pages only.

## 10. `styles.css` always loads the bundled fonts (checked)

`styles.css` imports `@fontsource-variable/inter` and two Red Hat Mono weights before anything else. An app that sets `--rax-font` to its own brand font still downloads Inter. Suggestion: export the same stylesheet without the three font imports (for example `@a31labs/rax/styles-no-fonts.css`, generated in `copy-css.mjs`).

Size is not a problem: tokens, base and all component CSS are 133 KB unminified and 22 KB gzipped. Chart and date-picker CSS, which ride along even when those optional peers are not installed, are 9 KB of that before compression. Per-component CSS exports are not worth adding until someone asks.

Note for the docs: `base.css` sets `html, body { overflow-x: clip }`, body margin, font and background, and a global `:focus-visible`. That is right for an app that is entirely Rax and worth one sentence in Setup for anyone adding Rax to part of an existing site.

## 11. CI and tooling (checked)

- `ci.yml` triggers on `push` and `pull_request` with no branch filter, so every commit on a PR branch runs the full check twice. Limit `push` to `main`.
- CI uses Node 22, release and the Dockerfile use Node 24, and neither `package.json` declares `engines`. Pick one version for all three.
- `package.test.ts` runs `pnpm build` inside a test, the later tests in that file read `dist` and so depend on test order, and `pnpm check` then builds again. Building first in `check` and letting the test assert on the existing `dist` saves one full build per CI run (the test comment says over two minutes on GitHub runners).
- `Dockerfile` copies the whole repo before `pnpm install`, so every source change reinstalls all dependencies. Copy `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` and the two workspace `package.json` files first.
- `rax-mcp.mjs` answers an unknown client protocol version with `2025-06-18` although it lists `2025-11-25` as supported. The MCP spec says to answer with the latest version the server supports.
- `external` in `tsup.config.ts` repeats what tsup already does for peer dependencies. Harmless.

## 12. Later: `light-dark()` for mode tokens (reasoned)

The dark block in `tokens.css` is written twice, once for `[data-mode="dark"], .dark` and once inside the `prefers-color-scheme` media query, and a test keeps the two equal. With `light-dark()` each role is declared once, `color-scheme` on the scope selects the side, and nested scopes work because `color-scheme` inherits. That removes about 45 lines and the mirror test.

The cost is the browser floor: `light-dark()` needs Chrome 123, Firefox 120 or Safari 17.5 (all 2024). The token parser behind the contrast tests would also need to read it. The current setup works and is guarded, so this belongs in the next major version, not now.

## Smaller observations

- **Field uses `cloneElement`** to give its one child `id`, `aria-describedby` and `aria-invalid`. A wrapper between Field and the control (a Tooltip, a `div`, a custom component that does not pass `id` on) silently breaks the label association. A development-only warning when the child ignores the injected `id` is enough for now; a context that controls read is the upgrade if wrapped controls turn up in real apps.
- **Controlled only.** Dialog, Select, Tabs and others require `value` and `onValueChange` and omit `defaultValue`. It is consistent and I would keep it, but DESIGN.md should say so in one sentence, because Base UI users will look for the uncontrolled form.
- **Line length.** Many source lines are 200 to 330 characters. It keeps files short, but a one-prop change produces a diff that is hard to review. A formatter is optional; a soft limit around 160 would already help.
- **`@tanstack/react-table` is a hard dependency** while `recharts` and `react-day-picker` are optional peers, although all three serve one subpath each. Not wrong, only inconsistent: an app without a DataTable still installs TanStack Table.

## What I would not change

- One subpath per component, with the root export tested to stay free of TanStack, Recharts and the date picker.
- All CSS in `@layer rax`, declared first, so app utilities always win without specificity fights.
- Colours derived from a handful of accent inputs, with WCAG contrast asserted for every preset in both modes.
- `LinkProvider` as the single router seam.
- Plain-date strings instead of `Date` for calendar days, tested in two extra time zones.
- DESIGN.md as the one source for people, the MCP server and `llms.txt`.
- Declarations from `tsc` instead of tsup's dts worker, with the reason recorded in the config.
