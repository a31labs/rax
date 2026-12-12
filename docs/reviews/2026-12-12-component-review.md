# Rax component review, 2026-12-12

Per-component review of `packages/rax/src/*` at commit 971bfca (branch `feat/eslint-preset`).
Each section below was written by one Haiku agent that read that component's source, CSS, tests and docs page.
Findings are unverified leads until someone confirms them against the code. IDs are `<component>-<n>`.

Areas: completeness, accessibility, browser translate (Google Translate / Edge / Safari page translation), bugs, other.

Totals: 68 sections, 550 findings (19 high, 203 medium, 328 low). 77 lines are marked "unverified" by their own author.

## Check of the 19 high findings

Read against the source after the agents finished. "Holds" means the code does what the finding says; none of these were reproduced in a browser.

| Finding | Result |
|---|---|
| button-5, field-4, steps-7, highlight-4 (bare text node swapped or beside a conditional sibling; breaks on a translated page) | Partly. `test/translate.test.tsx` now reproduces this class. Field and Highlight threw; Steps kept a stale "(current)". Button with a plain string label was fine, because React writes a lone string child through `textContent`; it threw only with mixed children (icon plus text). All fixed. |
| tag-input-1 (`name` and `required` land on the text input, tags are never posted) | Holds (`tag-input.tsx:51`). |
| relative-time-5 (first render formats with the runtime's default zone and locale, so server and browser differ) | Holds (`relative-time.tsx:26`). The date pickers already guard this with `useHydrated`; RelativeTime does not. |
| sidebar-shell-1 (`switcher` and `subtitle` unreachable below 1024px) | Holds: the drawer renders `head` and the CSS hides it (`sidebar-shell.css:78`). |
| selection-bar-3, tag-input-5, toast-2, pagination-3 (focus lost when the focused button unmounts or becomes disabled) | Holds in code. How bad pagination-3 is depends on the browser. |
| radio-3, segmented-control-2 (state shown by background only, gone in forced-colors mode) | Holds: neither stylesheet has a `forced-colors` rule. |
| timeline-2 (tone has no text for screen readers) | Holds: the marker is `aria-hidden` and no word is rendered. Medium in practice, since the title usually says it. |
| combobox-9, password-input-6 (English copy with no override) | Holds. Same root cause as item 4 in the architecture review. |
| data-table-1 (no way back to automatic widths without a Columns menu) | Narrower than stated: double-click on a column edge resets (`data-table.tsx:359`). True for keyboard users, since `keyResize` handles only the arrow keys. |
| switch-3 (Switch without `label` has no name) | Overstated: `...rest` reaches the Base UI root, so a caller can pass `aria-label`. Nothing requires it, though. |
| combobox-5 (`aria-label` on a chip without a role) | Not checked: depends on what Base UI's `Combobox.Chip` renders. |

The medium and low findings are unchecked, except those listed below.

## Fixed after the review

See `.changeset/translated-pages-and-fixes.md` for the user-facing list.

- Translated pages: button-5, field-4, steps-7, highlight-4, badge-2, alert-5, chip-group-6, page-header-4, pagination-6, selection-bar-6, stat-7, bar-list-8, data-table-6, file-drop-7. Guarded by `packages/rax/test/translate.test.tsx`.
- `translate="no"`: kbd-3, code-block-7, key-value-list-2, tag-input-10, and Avatar.
- tag-input-1, tag-input-5, pagination-3, relative-time-5, relative-time-6, radio-3, switch-4, segmented-control-2, field-5, search-input-6, search-input-7, skeleton-1, progress-8, select-5.

Still open from the high findings: sidebar-shell-1 (needs a design decision on what the mobile drawer shows), selection-bar-3 and toast-2 (where focus should go is the app's call or needs a rule), timeline-2, data-table-1 for keyboard users, combobox-5, and the English-only copy (combobox-9, password-input-6).

## accordion

Files read: packages/rax/src/accordion/accordion.tsx, packages/rax/src/accordion/accordion.css, packages/rax/src/accordion/accordion.test.tsx, packages/rax/src/accordion/index.ts, apps/docs/src/pages/accordion.tsx, packages/rax/DESIGN.md (Accordion section), packages/rax/src/styles/tokens.css (token definitions checked)

**Summary:** Small, clean wrapper over Base UI with titles wrapped in a span and the chevron hidden from assistive tech. The main gap is that a single row cannot be disabled, and the per-item API has no way to reach Base UI's item-level options.

### Completeness
- **accordion-1 · medium** · No per-item disabled state · `packages/rax/src/accordion/accordion.tsx:7`: The `items` type has no `disabled` field, so a caller cannot disable one row. Base UI's Item supports `disabled`, but only `data-*` attrs are forwarded (line 15). Fix: add `disabled?: boolean` to the item type and pass it to `A.Item` and `A.Trigger`.
- **accordion-2 · medium** · Closed panel content is not exposed for keepMounted or hidden-until-found · `packages/rax/src/accordion/accordion.tsx:22`: `A.Panel` is rendered with no keep-mounted or hidden-until-found option, so closed answers may be absent from the DOM. That affects browser find-in-page and page translators for users who need to search the FAQ-style content (unverified for Base UI's exact default unmount behaviour). Fix: expose a `keepMounted` or `hiddenUntilFound` prop and forward it to `A.Panel`.
- **accordion-3 · low** · Base UI's second `onValueChange` argument is dropped · `packages/rax/src/accordion/accordion.tsx:13`: The wrapper only forwards `v`, so callers cannot tell a user click from a programmatic change. Fix: forward all arguments.

### Accessibility
- **accordion-4 · low** · Chevron still rotates under reduced motion · `packages/rax/src/accordion/accordion.css:13`: The `prefers-reduced-motion` rule at line 15 removes only the transition, so the chevron still flips 180° instantly. DESIGN.md says it should be static. Fix: under reduced motion, keep the chevron unrotated, or accept instant rotation as a deliberate exception and document it.

### Browser translate
- None found. Titles are wrapped in `<span>` (accordion.tsx:18), the chevron has no text, and the component has no hard-coded English strings.

### Bugs
- **accordion-5 · low** · Duplicate `value` keys make the open state ambiguous · `packages/rax/src/accordion/accordion.tsx:14`: `key` and the Base UI value both use `i.value`, with no check for duplicates. Two items with the same value open together and React warns about duplicate keys. Fix: dev-only assertion, or document uniqueness in the type.

### Other
- **accordion-6 · low** · Possibly dead selectors · `packages/rax/src/accordion/accordion.css:10-11`: `[data-state="hover"]` and `[data-state="focus"]` look like a convention from another library. Unverified whether Base UI emits them here. If not, remove them so only real `:hover` and `:focus-visible` rules remain.
- **accordion-7 · low** · Test gaps · `packages/rax/src/accordion/accordion.test.tsx`: No test covers controlled `value` without `onValueChange`, keyboard arrow navigation between triggers, or reduced-motion behaviour. Fix: add a controlled-mode test and an arrow-key test.

## avatar

Files read: packages/rax/src/avatar/avatar.tsx, packages/rax/src/avatar/avatar.css, packages/rax/src/avatar/avatar.test.tsx, packages/rax/src/avatar/index.ts, apps/docs/src/pages/avatar.tsx, packages/rax/DESIGN.md (Avatar entry and radius rule), packages/rax/src/lib/cx.ts, packages/rax/src/styles/tokens.css (token definitions)

**Summary:** Small and mostly correct: initials and an accessible name are present, and the tokens it uses are defined. The main problems are that a caller's `role` and `aria-label` are silently dropped, and an empty name produces an unnamed image.

### Completeness
- **avatar-1 · low** · No size variant · `packages/rax/src/avatar/avatar.css:3`: The size is hard-coded to 32px with no `size` prop, so apps that need a larger or smaller avatar must override width, height and font-size through `className`. Suggested fix: add a size prop only when a real caller needs it.
- **avatar-2 · medium** · Empty or whitespace name gives an unnamed image · `packages/rax/src/avatar/avatar.tsx:9`: With `name=""` or `"   "`, `initials()` returns an empty string and `aria-label` is empty, so screen readers announce a nameless image and the circle is blank. Suggested fix: fall back to a placeholder label or an icon, or render `aria-hidden` when there is no name.
- **avatar-3 · low** · No test for edge cases · `packages/rax/src/avatar/avatar.test.tsx:1-12`: The tests cover only a two-word name and a one-word name. Nothing checks an empty name (avatar-2), a caller `className` merge, or passthrough of other props such as `id` and `style`.

### Accessibility
- **avatar-4 · low** · Meaning carried by shape only in forced-colors mode · `packages/rax/src/avatar/avatar.css:3`: The round shape comes entirely from `background`, which forced-colors mode removes. Only the initials remain, so the circle disappears for users in that mode. The name is still announced through `aria-label`, so this is cosmetic.

### Browser translate
- **avatar-5 · low** · Initials are derived text without `translate="no"` · `packages/rax/src/avatar/avatar.tsx:9`: The initials are generated from a user-entered name, and a translator may transform them (unverified, low likelihood). Adding `translate="no"` to the span would keep them stable. The `aria-label` is not reached by page translation, but it is a person's name, so that is acceptable.

### Bugs
- **avatar-6 · medium** · Caller's `role` and `aria-label` are silently overwritten · `packages/rax/src/avatar/avatar.tsx:9`: `{...rest}` is spread before `role="img"` and `aria-label={name}`, so those props always win. `AvatarProps` only omits `children`, so TypeScript accepts a caller's `role` or `aria-label` without complaint, and it is ignored. Suggested fix: omit `role` and `aria-label` from `AvatarProps`, or spread `rest` after the defaults so callers can override them deliberately.
- **avatar-7 · low** · Punctuation in a name becomes the initial · `packages/rax/src/avatar/avatar.tsx:6`: For `"(Ada) Lovelace"` the first token is `"(Ada)"`, so the result is `"(L"`. The same happens with leading quotes or dashes. Suggested fix: strip non-letter characters (for example with `\p{L}` in a regex) before taking the first character of each word.

### Other
- None found. The `name`-only API matches the DESIGN.md entry (`packages/rax/DESIGN.md`, "Avatar"), and the docs page `apps/docs/src/pages/avatar.tsx` shows only the default use.

## badge

Files read: packages/rax/src/badge/badge.tsx, packages/rax/src/badge/badge.css, packages/rax/src/badge/badge.test.tsx, packages/rax/src/badge/index.ts, apps/docs/src/pages/badge.tsx, packages/rax/DESIGN.md (Badge entry and colour/radius rules), packages/rax/src/lib/status-icon.tsx, packages/rax/src/styles/tokens.css (grep for badge custom properties)

**Summary:** Small, clean component: all custom properties it uses are defined in tokens.css, caller className and rest props are merged correctly, and status tones pair colour with a glyph. The main problems are an empty status badge becoming silent to assistive tech, and the bare children text node sitting beside the glyph, which breaks under browser page translation.

### Completeness
- **badge-1 · medium** · Status badge with no children is silent · `packages/rax/src/badge/badge.tsx:7`: `children` is optional in the props type, and the status glyph is `aria-hidden`. `<Badge tone="danger" />`, or a glyph-only status used as an icon, renders a red octagon with no accessible name, so the status is conveyed by colour and shape only. Suggested fix: make `children` required in `BadgeProps`, or require an `aria-label` when there is no text.
- **badge-4 · low** · No test for caller className, rest props or children order · `packages/rax/src/badge/badge.test.tsx:1`: the tests never check that a caller `className`, `id`, `aria-*` or `data-*` reaches the span, or that the merge with `rax-badge--<tone>` keeps both. The `...rest` spread and `cx` merge are only verified by reading the code.

### Accessibility
- **badge-5 · low** · Forced-colors behaviour not verified · `packages/rax/src/badge/badge.css:6-10` (unverified): the tone classes set `border-color: transparent`, and the fill is a background colour. In Windows forced-colors mode backgrounds are dropped, so the tone is shown only by the glyph and the word, which is still present. Check that the glyph and the edge remain visible in forced-colors mode before relying on the tone alone.

### Browser translate
- **badge-2 · medium** · Bare children text node beside the glyph · `packages/rax/src/badge/badge.tsx:12`: for status tones the text is a sibling of the `<svg>` glyph (`{status && <StatusIcon .../>}{children}`). Page translation wraps the text node in a `<font>`, and a later React text update (for example `<Badge tone="warn">{count} new</Badge>` where the count changes, or a status word that changes) writes into the detached text node, leaving stale text on screen. Suggested fix: wrap `{children}` in `<span className="rax-badge__text">` so translation and updates touch an element React owns.
- **badge-3 · low** · Nowrap badge grows with translated text · `packages/rax/src/badge/badge.css:3`: `white-space: nowrap` with no `max-width` or overflow rule means a 50 to 100 percent longer translation widens the badge past its container, for example inside a narrow KeyValueList value cell, instead of wrapping or truncating.

### Bugs
- None found.

### Other
- **badge-6 · low** · CSS regex test is brittle · `packages/rax/src/badge/badge.test.tsx:21`: the "caller icons are sized 14px" test reads `badge.css` from disk and matches a selector string, so any reformatting of the rule fails the test without a behaviour change. Prefer checking the computed style in jsdom or leaving it to the visual check.

## breadcrumbs

Files read: packages/rax/src/breadcrumbs/breadcrumbs.tsx, packages/rax/src/breadcrumbs/breadcrumbs.css, packages/rax/src/breadcrumbs/breadcrumbs.test.tsx, packages/rax/src/breadcrumbs/index.ts, apps/docs/src/pages/breadcrumbs.tsx, packages/rax/DESIGN.md (Breadcrumbs entry and the general rules at line 155 and the LinkProvider entry at line 165), packages/rax/src/styles/tokens.css (token names only)

**Summary:** Small, sound component: correct nav landmark, `aria-current="page"` on the last item, aria-hidden separators, and a router hook. The main gaps are small touch targets on the links and no handling for long labels; no high-severity problems found.

### Completeness
- **breadcrumbs-1 · medium** · Long trails and labels have no overflow handling · `packages/rax/src/breadcrumbs/breadcrumbs.css:2`: the `ol` only uses `flex-wrap`, with no `overflow-wrap`, `min-width: 0` or truncation on items. A single long label (for example a long service or worker name) in a narrow container overflows its box. Fix: add `overflow-wrap: anywhere` on `.rax-crumbs__link` and `.rax-crumbs__current`, or a `min-width: 0` plus ellipsis rule on the last item.

### Accessibility
- **breadcrumbs-2 · medium** · Link touch target is about one text line high · `packages/rax/src/breadcrumbs/breadcrumbs.css:3`: `.rax-crumbs__link` has no padding or min-height, so the tap area is roughly 20px tall on touch screens. Affects mobile users trying to hit a parent crumb. Fix: add `padding-block` or `min-height` so the target is at least 24px, ideally 44px on coarse pointers.
- **breadcrumbs-3 · low** · Hard-coded English accessible name · `packages/rax/src/breadcrumbs/breadcrumbs.tsx:13`: `aria-label="Breadcrumb"` is English and fixed in the component. Page translation does not translate `aria-label`, so screen reader users of a translated page hear English. It can be overridden through `...rest`, but the component offers no documented `label` prop. Fix: add a `label` prop (default "Breadcrumb") and document it in DESIGN.md.

### Browser translate
- **breadcrumbs-4 · low** · Crumb labels are data but not marked `translate="no"` · `packages/rax/src/breadcrumbs/breadcrumbs.tsx:23-26`: labels such as service names, worker IDs or brand names are rendered as plain text and will be translated by Chrome or Edge, which can change identifiers the user needs to match. Fix: let the caller pass `translate="no"` per item through `attrs`, or default it for items marked as identifiers. Text nodes here are static, so no removeChild crash is expected.

### Bugs
- **breadcrumbs-5 · low** · Index keys on a list that can change · `packages/rax/src/breadcrumbs/breadcrumbs.tsx:14`: `key={i}` reuses DOM nodes by position. When a trail changes in place (for example an item is inserted at the front), the old link element gets the new href and label, and focus can stay on a node that now points elsewhere. Fix: key by `href ?? label` plus position, or accept it and note that the items must be stable.

### Other
- **breadcrumbs-6 · low** · Test coverage gaps · `packages/rax/src/breadcrumbs/breadcrumbs.test.tsx:1-19`: the two tests cover the current page and the custom renderer, but nothing covers the default `<a>` fallback without a LinkProvider, a middle item with no href (rendered as a span with no `aria-current`), an empty `items` array, or `data-*` attrs in the plain fallback path. Fix: add one test per case.

## alert

Files read: packages/rax/src/alert/alert.tsx, packages/rax/src/alert/alert.css, packages/rax/src/alert/alert.test.tsx, packages/rax/src/alert/index.ts, apps/docs/src/pages/alert.tsx, packages/rax/DESIGN.md (lines 133, 208-209, 343), packages/rax/src/lib/status-icon.tsx, packages/rax/src/lib/status-icon.css (forced-colors block), packages/rax/src/styles/tokens.css (status tokens, verified defined in light and dark)

**Summary:** Small and mostly sound: the role override works, the status tokens used by the CSS are all defined, and the glyph is hidden from assistive tech. The main gap is that the tone (error, warning, success, info) is conveyed only by colour and an aria-hidden glyph, so screen reader users do not hear it.

### Completeness
- **alert-1 · low** · `title` cannot take the native HTML tooltip attribute · `packages/rax/src/alert/alert.tsx:5`: `Omit<ComponentProps<"div">, "title" | "children">` removes the native `title` attribute, which is correct for the heading string, but then there is no way to set a tooltip on the alert. Fine to leave; document it, or accept a different prop name if a tooltip is ever needed.
- **alert-2 · low** · Tests skip tone classes and glyph mapping · `packages/rax/src/alert/alert.test.tsx:5-17`: the three tests cover the role and title only. Nothing checks that `tone="ok"` yields `rax-alert--ok` or that each tone renders the matching `StatusIcon`, so a wrong mapping would pass the suite.

### Accessibility
- **alert-3 · medium** · Tone is carried only by colour and an aria-hidden glyph · `packages/rax/src/alert/alert.tsx:10-13`: `StatusIcon` is `aria-hidden`, and nothing in the text says whether the message is info, success, warning or error. A screen reader user hears "Quota at 90%" with no sign it is a warning. Fix: add visually hidden tone text (for example "Warning:") before the children, inside the same element, and keep it translatable.
- **alert-4 · low** · Status regions may not announce content rendered on mount (unverified) · `packages/rax/src/alert/alert.tsx:9`: `tone` other than danger gets `role="status"`. Live regions generally announce changes made after they are in the DOM, so an `ok` or `warn` alert mounted already populated may be silent. Not verified with a screen reader. Consider mounting the alert empty and filling it, or leaving this to the caller via `role`.

### Browser translate
- **alert-5 · low** · Conditional title sits beside bare children text · `packages/rax/src/alert/alert.tsx:12-13`: `{title && <strong>}` is inserted or removed next to the bare `children` text node in the same `<div>`. After a page translator replaces that text node with `<font>`, toggling `title` can make React fail on removeChild or insertBefore. Fix: wrap `children` in its own `<span>`.

### Bugs
- None found. The `role` override works because `role` is set before `{...rest}`, and `className` is destructured so it is not lost.

### Other
- **alert-6 · low** · Docs and DESIGN.md say "plus native div props" but `title` is omitted · `packages/rax/DESIGN.md:209` and `packages/rax/src/alert/alert.tsx:5`: the type silently drops the native `title` attribute. Say so in the DESIGN.md entry, or note that `title` is the heading.

## card

Files read: packages/rax/src/card/card.tsx, packages/rax/src/card/card.css, packages/rax/src/card/card.test.tsx, packages/rax/src/card/index.ts, apps/docs/src/pages/card.tsx, packages/rax/DESIGN.md (general rules and the Card and CardGrid section), packages/rax/src/link (useLinkRender), packages/rax/src/styles/tokens.css (token definitions)

**Summary:** Small, sound component: linked cards stretch the title link over the card and keep actions clickable above it, and the tokens it uses are all defined. The main problems are a fixed `h3` title with no way to change the heading level, and title and description clamps that can hide translated text.

### Completeness
- **card-1 · medium** · Heading level is fixed to h3 · `packages/rax/src/card/card.tsx:21`: The title is always rendered as `<h3>` and `CardProps` has no `as` or heading-level prop. On a page where cards sit directly under an h1 or h2 section heading, the outline skips a level for screen reader users. Suggested fix: accept an optional `headingLevel` (2 to 4) or `as` prop, defaulting to 3.
- **card-2 · low** · No way to pass `target` or `rel` to the link · `packages/rax/src/card/card.tsx:5,21`: `CardLinkProps` carries only `href`, `className` and `children`, so a linked card to an external site cannot open in a new tab with `rel="noopener"`. Suggested fix: pass through the anchor's remaining props in `CardLinkProps`.
- **card-3 · low** · `mediaFit="contain"` ignores non-image media · `packages/rax/src/card/card.css:45-47`: The fit rules only target `img, video, picture` children. A QR code or logo supplied as an inline `<svg>` (a case the prop docs name) is still cropped by the `cover` default. Suggested fix: add `svg` and `canvas` to the selectors.
- **card-4 · low** · Context link renderer is untested · `packages/rax/src/card/card.test.tsx:86-89`: The tests cover the `renderLink` prop only. Nothing tests the LinkProvider path (`useLinkRender` fallback), which DESIGN.md says is how apps plug in their router once. A regression there would go unnoticed.

### Accessibility
- **card-5 · low** · Description and meta are not tied to the link · `packages/rax/src/card/card.tsx:18`: On a linked card the link's accessible name is only the title. The description and meta are never exposed as its description, so a screen reader user hears less context than a sighted user sees. Suggested fix: give the description an id and set `aria-describedby` on the link.
- **card-6 · low** · Text in a linked card cannot be selected without navigating · `packages/rax/src/card/card.css:55`: The stretched `::after` overlay covers the description and meta, so a mouse click to select or copy text in them follows the link. Suggested fix: leave the overlay off text blocks, or document this limit.

### Browser translate
- **card-7 · medium** · Title and description clamps hide translated text · `packages/rax/src/card/card.css:49-52` and `packages/rax/src/card/card.css:57-60`: Titles clamp to 2 lines and descriptions to 3, with `overflow: hidden`. Text that page translation makes 30 to 100 percent longer is cut off with no ellipsis cue beyond the clamp and no `title` fallback, so the meaning can be lost on the translated page. Suggested fix: keep the clamp but add a `title` attribute with the full string when it is plain text, or relax the clamp for the description.

### Bugs
- None found.

### Other
- **card-8 · low** · DESIGN.md and CSS disagree on CardGrid columns · `packages/rax/DESIGN.md:351` vs `packages/rax/src/card/card.css:36`: DESIGN.md says `minmax(260px, 1fr)`, but the CSS uses `minmax(min(260px, 100%), 1fr)`. The CSS is the safer one for narrow screens, so the doc should be updated to match it.

## aura

Files read: packages/rax/src/aura/aura.tsx, packages/rax/src/aura/aura.css, packages/rax/src/aura/aura.test.tsx, packages/rax/src/aura/index.ts, apps/docs/src/pages/aura.tsx, packages/rax/DESIGN.md (Aura entry and general rules), packages/rax/src/styles/tokens.css (token names only)

**Summary:** The component is small and sound: props are merged correctly, the decorative ring is out of the accessibility tree, and reduced-motion and forced-colors are handled. The main gap is that the highlight is communicated only by motion and colour, with nothing a screen reader or forced-colors user can perceive.

### Completeness
- **aura-1 · low** · Ring radius must be set by hand for non-panel children · `packages/rax/src/aura/aura.css:30`: the ring reads `--rax-aura-r`, falling back to `--rax-r-panel`, and never the child's own radius. An Aura around a Card or Button with a different radius gets a mismatched ring unless the consumer sets the variable, and the component offers no prop or documented pattern for it.

### Accessibility
- **aura-2 · medium** · Highlight carries no non-visual signal · `packages/rax/src/aura/aura.css:40` and `aura.css:38`: the "recommended" meaning exists only in the moving or coloured ring. In forced-colors mode the ring is `display: none`, so the highlight disappears entirely. Under reduced motion it becomes a static tinted ring, which is still colour-only. Users of forced-colors or screen readers get no cue. Suggested fix: document that the child must carry text such as "Recommended", or offer a visually hidden hint in the API. Intent unverified.

### Browser translate
- None found. The component renders no text of its own; the ring is a pseudo-element with no content string.

### Bugs
- **aura-3 · medium** · Ring relies on unprefixed `mask` and `mask-composite` · `packages/rax/src/aura/aura.css:32-33`: `mask: ... content-box, ...` with `mask-composite: exclude` needs unprefixed mask support (Safari 15.4+ and recent Chromium). Where the mask is unsupported, the conic gradient covers the whole child at `z-index: 1`, which paints the light over the content. Browser versions unverified; a `-webkit-mask-composite: xor` fallback or a `@supports` guard would close the gap.

### Other
- **aura-4 · low** · Docs repeat the inline radius that the CSS already sets · `apps/docs/src/pages/aura.tsx:8`, `:24-28`, `:33`: `.rax-aura--inline` already sets `--rax-aura-r: var(--rax-r-ctl)`, so the `ctl` style object is redundant and the code sample teaches the extra step as required.
- **aura-5 · low** · Docs contradict the "at most one per view" rule · `apps/docs/src/pages/aura.tsx:23-29` against `packages/rax/DESIGN.md:297`: the variants row shows five Auras at once. Either the rule or the demo should change.
- **aura-6 · low** · Unused test attribute · `packages/rax/src/aura/aura.test.tsx:52`: `data-testid="a"` is passed but never queried, and the test does not assert that the Aura's `className` merges with the `x` class in a way other tests rely on.

## checkbox

Files read: packages/rax/src/checkbox/checkbox.tsx, packages/rax/src/checkbox/checkbox.css, packages/rax/src/checkbox/checkbox.test.tsx, packages/rax/src/checkbox/index.ts, apps/docs/src/pages/checkbox.tsx, packages/rax/DESIGN.md, packages/rax/src/lib/use-fieldset-disabled.ts, packages/rax/src/lib/cx.ts, packages/rax/src/styles/tokens.css

**Summary:** Functionally sound (Base UI wiring, disabled-fieldset handling and label click are tested), but the hit target is too small for touch, the error state is shown by border colour alone, and a checkbox without `label` has no accessible name.

### Completeness
- **checkbox-1 · low** · `className` styles the label, not the box · `packages/rax/src/checkbox/checkbox.tsx:12`: `className` is removed from the Root props and applied to the wrapping `<label>`, so a caller cannot restyle the 18px box through the public API. Either document that `className` targets the row, or add a separate prop for the box.

### Accessibility
- **checkbox-2 · medium** · Hit area is only the text height · `packages/rax/src/checkbox/checkbox.css:2`: `.rax-check` has no min-height or padding, so the clickable label is about 18px to 20px tall. DESIGN.md requires at least 24px and 44px on coarse pointers, so touch users on a label-less or short-label checkbox miss it. Fix: add `min-height: 24px` (44px under `@media (pointer: coarse)`) to `.rax-check`.
- **checkbox-3 · medium** · Unnamed checkbox when `label` is omitted · `packages/rax/src/checkbox/checkbox.tsx:7` and `:18`: `label` is optional and nothing requires `label` or `aria-label`, so `<Checkbox />` renders a `role=checkbox` button with no accessible name. Fix: make `label` required or require `aria-label` in the props type.
- **checkbox-4 · medium** · Error shown by border colour only · `packages/rax/src/checkbox/checkbox.css:13`: `[aria-invalid="true"]` changes only `border-color` to `--rax-danger`, with no glyph or text. DESIGN.md says errors pair colour with a glyph and text, and this is a colour-only signal for colour-blind users. Fix: pair it with the FieldGroup/FieldError text, or a glyph inside the box.
- **checkbox-5 · low** · Hover overrides the error border · `packages/rax/src/checkbox/checkbox.css:8` and `:13`: the hover rule has specificity 0,3,0 (`:is(:hover)` plus `:not([data-disabled])`), above the invalid rule at 0,2,0, so hovering an invalid checkbox turns its border to `--rax-ink-3` and the error cue disappears.

### Browser translate
- **checkbox-6 · low** · Bare label text beside the button · `packages/rax/src/checkbox/checkbox.tsx:18`: `{label}` is a text node sitting next to the `C.Root` element inside the `<label>`. Page translation replaces it with a `<font>` node, and if a caller changes `label` later (for example "Show details" / "Hide details"), React's removeChild or insertBefore can fail on the translated node. Fix: wrap `{label}` in its own `<span>` when `label` is not null.

### Bugs
- None found.

### Other
- None found.

## app-shell

Files read: packages/rax/src/app-shell/app-shell.tsx, packages/rax/src/app-shell/app-shell.css, packages/rax/src/app-shell/app-shell.test.tsx, packages/rax/src/app-shell/index.ts, apps/docs/src/pages/app-shell.tsx, packages/rax/DESIGN.md (AppShell section, LinkProvider and general rules), packages/rax/src/link (imported via ../link, not opened)

**Summary:** Small, mostly sound component: ref and native props are forwarded, the nav is a proper labelled landmark, and the current item uses aria-current. The main gaps are the narrow-screen nav (a horizontal scroll with its scrollbar hidden, no drawer or tab bar like its siblings) and the hard-coded English landmark name "Main", which translation does not reach.

### Completeness
- **app-shell-1 · medium** · No narrow-screen navigation pattern · `packages/rax/src/app-shell/app-shell.css:19`: Below 640px the only layout is the horizontal scroll of `.rax-nav`, with the scrollbar hidden. Items past the fold are hard to find, and with `actions` and a long brand the bar is crowded. SidebarShell and RailShell both collapse to a drawer or bottom tab bar below their breakpoints. Suggested fix: add a menu button and drawer below 1024px, as SidebarShell does, or document the scroll limit in the DESIGN.md entry.
- **app-shell-2 · low** · Untested behaviour · `packages/rax/src/app-shell/app-shell.test.tsx:1`: No test covers the `actions` slot, the `data-state` hover and focus attrs that the docs page relies on, or the LinkProvider path through `useLinkRender`. A regression in any of these would pass the suite.

### Accessibility
- **app-shell-3 · low** · Nav overflow has no visible cue · `packages/rax/src/app-shell/app-shell.css:19`: On phones the scrollbar is hidden and there is no edge fade, so touch and pointer users get no sign that more links exist beyond the right edge. Keyboard and screen reader users reach them through focus, which is fine. Suggested fix: add a fade or a visible scrollbar at the overflow edge.

### Browser translate
- **app-shell-4 · medium** · Landmark name is hard-coded English · `packages/rax/src/app-shell/app-shell.tsx:23`: `<nav aria-label="Main">` has no prop to override it, and page translators do not translate `aria-label`. On a translated page, screen readers announce the English landmark name "Main" beside translated link text. Suggested fix: add a `navLabel` prop with a default of "Main", as the brand or actions already allow for content.
- **app-shell-5 · low** · Nowrap labels with no truncation · `packages/rax/src/app-shell/app-shell.css:7`: `.rax-nav__link` uses `white-space: nowrap` with no ellipsis or wrapping. Labels 30 to 100 percent longer after translation widen the nav, so it scrolls rather than fitting, and the brand gets no room to shrink. Unverified in a real translated page.

### Bugs
- **app-shell-6 · low** · Duplicate React keys · `packages/rax/src/app-shell/app-shell.tsx:24`: The key is `${i.href}|${i.label}`. Two items with the same label and href (for example two "Settings" links to "/") produce duplicate keys, which triggers a React warning and can mis-reconcile the items on update. Suggested fix: use the array index, or require unique keys in the type.

### Other
- **app-shell-7 · low** · Undocumented `data-state` contract · `apps/docs/src/pages/app-shell.tsx:24` and `packages/rax/src/app-shell/app-shell.css:12-13`: The hover and focus styles depend on `data-state="hover"` and `data-state="focus"` passed through the public `attrs` prop. The DESIGN.md AppShell entry does not mention this, so consumers can only learn it from the docs page or the CSS. Suggested fix: document it in DESIGN.md or add explicit state props.

## code-block

Files read: packages/rax/src/code-block/code-block.tsx, packages/rax/src/code-block/code-block.css, packages/rax/src/code-block/code-block.test.tsx, packages/rax/src/code-block/index.ts, apps/docs/src/pages/code-block.tsx, packages/rax/DESIGN.md, packages/rax/src/button/button.tsx, packages/rax/src/styles/tokens.css

**Summary:** Small, sound component: copy, clipboard fallback and ref forwarding work and are tested. The main problems are the silent failure when the clipboard is blocked, a focusable scroll region with no accessible name, and English labels plus conditional text that page translators can break.

### Completeness
- **code-block-1 · medium** · Blocked clipboard gives no feedback · `packages/rax/src/code-block/code-block.tsx:24`: when `writeText` rejects, the code is only selected. The button still reads "Copy", with no message or state change, so a user who cannot copy does not learn why. Fix: set a failed state (for example "Copy failed") in the catch branch and announce it.
- **code-block-2 · low** · No way to hide or relabel Copy · `packages/rax/src/code-block/code-block.tsx:29`: the Copy button is always rendered with fixed text. Sensitive or read-only displays cannot turn it off, and apps cannot supply localized labels. Fix: add `copyLabel`/`copiedLabel` props and a `copyable` flag.
- **code-block-3 · low** · Untested behaviour · `packages/rax/src/code-block/code-block.test.tsx:1`: no test covers unmount during a pending clipboard write, `wrap` absent, or the title-less placement of the Copy button (the absolute-position rule in the CSS). Fix: add one test for each.

### Accessibility
- **code-block-4 · medium** · Focusable scroll region has no name · `packages/rax/src/code-block/code-block.tsx:34`: `<pre tabIndex={0}>` is a keyboard stop with no role and no accessible name, so screen reader users hear unlabelled content. Fix: `role="region"` with `aria-label` taken from `title` (or a prop), or `aria-labelledby` pointing at the title span.
- **code-block-5 · medium** · "Copied" is not announced · `packages/rax/src/code-block/code-block.tsx:29`: the button name changes from "Copy" to "Copied" without a live region, so screen reader users who pressed Copy get no confirmation. Fix: render a `role="status"` element that holds the message, or set it in a visually hidden live region.
- **code-block-6 · low** · Copy target may be small · `packages/rax/src/code-block/code-block.tsx:29`: the button uses `size="sm"`, which takes `--rax-h-ctl-sm` (value not checked, so unverified against the 44px touch target guidance). Fix: confirm the height on touch devices, or give the button a larger hit area.

### Browser translate
- **code-block-7 · medium** · Code text not marked `translate="no"` · `packages/rax/src/code-block/code-block.tsx:34`: `<code>{code}</code> is translated by page translators, which mangles JSON keys, shell commands and tokens shown on screen. The clipboard copy is still correct because it uses the prop. Fix: add `translate="no"` to the `<pre>` (or `<code>`).
- **code-block-8 · medium** · Bare conditional text inside Button · `packages/rax/src/code-block/code-block.tsx:29`: `{copied ? "Copied" : "Copy"}` is a text node that changes, and it sits directly in the button, which likely renders children without a wrapper (Button source read, not fully traced). After a translator wraps that text in `<font>`, React's update can fail with "Failed to execute removeChild on Node" or leave stale text. Fix: wrap the label in `<span>`.
- **code-block-9 · medium** · English labels cannot be translated or overridden · `packages/rax/src/code-block/code-block.tsx:29`: "Copy" and "Copied" are hard-coded and also form the accessible name, so page translation reaches them unevenly and there is no prop to override them. Fix: accept label props with English defaults (see code-block-2).
- **code-block-10 · low** · Filename title not marked `translate="no"` · `packages/rax/src/code-block/code-block.tsx:32`: a title such as `config.json` or `.mcp.json` is translated and so no longer matches the file name. Fix: `translate="no"` on the title span when the title is a file name, or document that it is translatable.

### Bugs
- **code-block-11 · low** · Timer and state set after unmount · `packages/rax/src/code-block/code-block.tsx:22`: if the component unmounts while `writeText` is pending, the cleanup effect has already run, so the `setTimeout` created after the await is never cleared and calls `setCopied` on an unmounted component. React 19 ignores this, so the impact is a leaked timer only. Fix: check a mounted ref after the await, or start the timer only when the component is still mounted.

### Other
- None found.

## chip-group

Files read: packages/rax/src/chip-group/chip-group.tsx, packages/rax/src/chip-group/chip-group.css, packages/rax/src/chip-group/chip-group.test.tsx, packages/rax/src/chip-group/index.ts, apps/docs/src/pages/chip-group.tsx, packages/rax/DESIGN.md (chip-group and FilterChips sections, general rules), packages/rax/src/lib/cx.ts

**Summary:** Solid overall: keyboard and ARIA come from Base UI ToggleGroup, and the FilterChips focus-after-removal logic is thoughtful. The most important problems are the chip-level `disabled` state having no styling, English-only remove-button labels that page translation cannot reach, and a focus effect that can fire at the wrong moment.

### Completeness
- **chip-group-1 · medium** · Disabled chips have no visual state · `packages/rax/src/chip-group/chip-group.css:3`: `disabled` passes through `...rest` to ToggleGroup, but the stylesheet has no `[data-disabled]` or `:disabled` rule for `.rax-chip`, so disabled chips keep the pointer cursor and hover background. Add a disabled rule (muted ink, `cursor: not-allowed`, no hover) and verify Base UI sets `data-disabled` on each Toggle (unverified).
- **chip-group-2 · low** · Important behaviour has no test · `packages/rax/src/chip-group/chip-group.test.tsx:1`: nothing covers `disabled`, `FilterChips` `attrs` spreading, the focus fallback when the parent does not remove the item, or the empty-state `null` render. Add one test per behaviour.

### Accessibility
- **chip-group-3 · low** · Remove target is 24px · `packages/rax/src/chip-group/chip-group.css:18`: `.rax-chip__remove` is 24x24, below the 44px recommended for touch. DESIGN.md says coarse-pointer sizes win elsewhere; this button has no coarse override. Add a `@media (pointer: coarse)` size.
- **chip-group-4 · medium** · Pressed state depends on background colour in forced-colors mode · `packages/rax/src/chip-group/chip-group.css:12`: `.rax-chip__order` (the ordered-mode position badge) and `.rax-chip[data-pressed]` rely on `background` fills, which forced-colors mode strips, and there is no `@media (forced-colors: active)` rule. The badge number may lose contrast and pressed chips rely on the check icon alone (unverified in rendering).

### Browser translate
- **chip-group-6 · medium** · Bare label text sits beside sibling elements · `packages/rax/src/chip-group/chip-group.tsx:29`: `{i.label}` is a bare text node next to the check/order span and the count span, and FilterChips does the same at `chip-group.tsx:59`. Translators wrap such text in `<font>`, which can break React's later removeChild/insertBefore when the label or sibling changes. Wrap the label in its own `<span>`.
- **chip-group-7 · medium** · Hard-coded English remove labels · `packages/rax/src/chip-group/chip-group.tsx:60`: `aria-label={`Remove ${i.label}`}` is English with no prop to override it, and page translation does not reach `aria-label`, so screen-reader users on a translated page hear English. Add a `removeLabel` prop (default a function of the label) so apps can localise it.

### Bugs
- **chip-group-8 · medium** · Focus effect can fire at an unrelated later time · `packages/rax/src/chip-group/chip-group.tsx:53`: `removed.current` is set in onClick but cleared only inside the `[items]` effect. If the parent's `onRemove` does not change `items` (rejected or async-pending removal), the ref stays set, and the next unrelated `items` change (for example adding a filter) moves focus to a remove button unexpectedly. Clear the ref in the click handler after a timeout or compare the removed value.

### Other
- **chip-group-9 · low** · Docs usage string uses names that do not exist · `apps/docs/src/pages/chip-group.tsx:16`: the `code` example reads `value={tags} onValueChange={setTags} items={topics}`, but the page's own variables are `v`/`setV` and `tags`, and no `topics` binding exists. Copy-pasting the snippet does not compile.

## button

Files read: packages/rax/src/button/button.tsx, packages/rax/src/button/button.css, packages/rax/src/button/button.test.tsx, packages/rax/src/button/index.ts, packages/rax/src/spinner/spinner.tsx, packages/rax/src/icon-button/icon-button.tsx (grep only), packages/rax/src/styles/tokens.css (grep for token names), apps/docs/src/pages/button.tsx, packages/rax/DESIGN.md (Button and ButtonLink sections)

**Summary:** The core contract (loading, aria-disabled, tone, ButtonLink) is implemented and tested, but the loading toggle changes the DOM shape of the label, which crashes React when browser translation has replaced the text. The most important problem is that high-severity translate crash (button-5).

### Completeness
- **button-1 · medium** · ButtonLink cannot be disabled and still looks disabled · `packages/rax/src/button/button.tsx:46`: `ButtonLink` passes `...rest` straight to `renderLink` with no `aria-disabled` guard, so a caller's `aria-disabled="true"` gets the dimmed CSS look (`button.css:72` matches `[aria-disabled="true"]` on any element) but the link still navigates on click or Enter. DESIGN.md states that disabled-looking elements also ignore clicks. Fix: when `rest["aria-disabled"]` is true, call `preventDefault` in an onClick wrapper, or drop the attribute.

### Accessibility
- **button-2 · medium** · Loading announcement never reaches screen readers · `packages/rax/src/button/button.tsx:32` and `packages/rax/src/spinner/spinner.tsx:15`: the spinner is a `role="status"` span with only `aria-label="Loading"` and no text content. Live regions announce their text content, not `aria-label`, and children of a button are presentational, so "Loading" is likely never spoken (unverified in a screen reader). Fix: render visually hidden text "Loading" inside a live region, or announce it outside the button.
- **button-3 · medium** · Primary button loses its edge in forced-colors mode · `packages/rax/src/button/button.css:61` and `:81`: the base rule sets `border: 1px solid transparent`, and `.rax-btn--primary` sets only a background. In forced-colors mode the background is dropped, so a primary button has no visible boundary. Fix: add `@media (forced-colors: active) { .rax-btn { border-color: ButtonText; } }` or the equivalent system colour.
- **button-4 · low** · No focus-visible style on the base button · `packages/rax/src/button/button.css:71`: the only focus outline is `[data-state="focus"]`. Sibling components (Input, Select, Checkbox, SegmentedControl) use `:is(:focus-visible, [data-state="focus"])`. Button depends on the browser default outline, which a global reset could remove. Fix: match the sibling selector.

### Browser translate
- **button-5 · high** · Toggling `loading` can crash React on a translated page · `packages/rax/src/button/button.tsx:32`: when not loading, `children` is a bare text node. When `loading` becomes true, it is wrapped in `<span className="rax-btn__label">`. Google Translate and Edge replace the text node with `<font>` elements. React then calls `removeChild` on the original node and throws "Failed to execute 'removeChild' on 'Node'". This hits any translated page where a Save button enters loading, which is the documented use. Fix: always render `<span className="rax-btn__label">{children}</span>` and toggle only the spinner and the label's visibility class.
- **button-6 · medium** · Translated labels overflow the button · `packages/rax/src/button/button.css:62`: `white-space: nowrap` with a fixed `height: var(--rax-h-ctl)` and no max-width or overflow handling. Labels 30 to 100 percent longer (German, Finnish) spill past the border or the padding. Fix: allow wrapping for long labels, or set `min-width` and `max-width` with `overflow: hidden; text-overflow: ellipsis` only where the label is known to be short.
- **button-7 · low** · The "Loading" name is hard-coded English · `packages/rax/src/spinner/spinner.tsx:15`: `aria-label="Loading"` has no prop to override it, and page translation does not reliably reach `aria-label`. Fix: accept a `label` prop on Spinner, defaulting to "Loading", and pass a localised string from Button.

### Bugs
- **button-8 · low** · Docs demo timer is not cleaned up · `apps/docs/src/pages/button.tsx:8`: `setTimeout(() => setSaving(false), 1200)` is not cleared on unmount, so navigating away during the 1.2 s window calls setState on an unmounted component. This is docs-only and harmless in React 19, so it is only a tidy-up.

### Other
- **button-9 · low** · `tone` is silently ignored for most variants · `packages/rax/src/button/button.tsx:9` and `:30`: `tone="ok"` on `variant="secondary"` or `ghost` does nothing, and nothing warns. DESIGN.md says tone colours primary and outline only, so the type or docs could narrow it, or the value could be ignored explicitly.
- **button-10 · low** · Class-name builder duplicated · `packages/rax/src/button/button.tsx:30` and `:52`: the same `cx("rax-btn", variant, tone, size)` expression appears in Button and ButtonLink and could drift. Fix: extract a small `buttonClass()` helper in the same file.

## confirm-dialog

Files read: packages/rax/src/confirm-dialog/confirm-dialog.tsx, packages/rax/src/confirm-dialog/confirm-dialog.test.tsx, packages/rax/src/confirm-dialog/index.ts, apps/docs/src/pages/confirm-dialog.tsx, packages/rax/DESIGN.md (ConfirmDialog section and setup rules), packages/rax/src/button/button.tsx, packages/rax/src/alert/alert.tsx, packages/rax/src/lib/toast-press.ts

**Summary:** Solid base: Base UI AlertDialog, Cancel focused initially, pending guard against double confirm, and errors kept inline in the open dialog. The main gaps are a non-destructive variant that cannot be expressed, a hard-coded English Cancel label, and a pending state where Cancel and Escape silently do nothing.

### Completeness
- **confirm-dialog-1 · medium** · Confirm button is always danger · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:34`: The confirm button is hard-wired to `variant="danger"`, and there is no `tone` or `variant` prop. A non-destructive confirmation such as "Publish" or "Restore" is styled as destructive, which misleads users. Fix: add an optional `variant` prop that defaults to `"danger"`.
- **confirm-dialog-2 · low** · No cancel label prop · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:33`: "Cancel" is a literal string with no prop. Apps in other languages cannot localise it, and it is not in the docs page props list. Fix: add `cancelLabel` defaulting to "Cancel".

### Accessibility
- **confirm-dialog-3 · medium** · No visible or announced feedback while pending · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:25,33`: While `pending`, the close handler ignores Escape, the backdrop, and the Cancel click, but Cancel stays enabled and gives no feedback. Keyboard and screen-reader users press Cancel and nothing happens, with no message. Fix: set `disabled` (or `aria-disabled`) on Cancel while pending, and optionally a status message.

### Browser translate
- **confirm-dialog-4 · low** · Hard-coded English strings · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:21,33`: "Cancel" and the fallback "Something went wrong" are English literals with no prop to override them. Page translation will translate them unevenly, and a translated page cannot give the user a consistent language in the error path. Fix: move both into props with defaults, as with `cancelLabel` in confirm-dialog-2.

### Bugs
- **confirm-dialog-5 · medium** · Stale error survives an external close · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:16,25`: `error` is cleared only in the user-initiated `onOpenChange` path. If the parent sets `open` to false itself (for example after another action), the error stays in state. The next time the dialog opens, the old "Permission denied" alert shows before any action. Fix: reset `error` in a `useEffect` on `open` becoming false, or when `open` changes.
- **confirm-dialog-6 · low** · Raw error text shown to users · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:21`: `e.message` is rendered as is. Errors from fetch or the server can contain internal wording or stack-like text (unverified for a specific API, but a common pattern). Fix: let the caller supply a message, or render a generic one with the detail optional.

### Other
- **confirm-dialog-7 · low** · Props type not aligned with siblings and docs · `packages/rax/src/confirm-dialog/confirm-dialog.tsx:8-10`: `ConfirmDialogProps` is one long line with `ref` mixed into the props, and the docs page and DESIGN.md list `onConfirm` as `remove`-style but never mention `className` or `ref`. Unverified whether sibling components use this layout; a formatting and consistency pass would help.

## copy-field

Files read: packages/rax/src/copy-field/copy-field.tsx, packages/rax/src/copy-field/copy-field.css, packages/rax/src/copy-field/copy-field.test.tsx, packages/rax/src/copy-field/index.ts, apps/docs/src/pages/copy-field.tsx, packages/rax/DESIGN.md (CopyField section and top rules), packages/rax/src/input/input.tsx, packages/rax/src/styles/tokens.css (token check)

**Summary:** Solid core: clipboard fallback selects the real value, the caller's `id`, `aria-describedby` and `aria-invalid` reach the input, and the root forwards `className` and rest props. The main problems are that every Copy button has the same name, the "Copied" confirmation is not announced, and all button and hint text is hard-coded English with no prop to change it.

### Completeness
- **copy-field-1 · low** · Empty value is copyable · `packages/rax/src/copy-field/copy-field.tsx:45`: with `value=""` the Copy button stays enabled, writes an empty string, and shows "Copied". Fix: disable the button or hide it when `value` is empty, or document that behaviour.

### Accessibility
- **copy-field-2 · medium** · Identical "Copy" button names · `packages/rax/src/copy-field/copy-field.tsx:45`: the button has no `aria-label` and its name is only "Copy". On a page with several CopyFields, screen reader users in the buttons list hear several identical "Copy" buttons with no way to tell which value each one copies. Fix: add an `aria-label` derived from `label` (for example "Copy API key") when `label` is set.
- **copy-field-3 · medium** · Copied confirmation not announced · `packages/rax/src/copy-field/copy-field.tsx:45`: the only success feedback is the button text changing to "Copied". Focus stays on the button and no live region is present, so a screen reader user gets no confirmation. Fix: render a visually hidden `role="status"` element that receives "Copied" (or a text announcement) on success.
- **copy-field-4 · low** · Blocked hint is not a live region · `packages/rax/src/copy-field/copy-field.tsx:47`: the hint `<p>` appears only after a failed copy and has no `role="status"`. Focus moves to the input (line 33), which reads the description, so the hint is partly covered, but a user who stays on the button hears nothing. Fix: give the hint `role="status"`.

### Browser translate
- **copy-field-5 · medium** · Hard-coded English strings with no override · `packages/rax/src/copy-field/copy-field.tsx:45` and `:47`: "Copy", "Copied" and "Press Ctrl+C or ⌘C to copy" are fixed in the component, with no `copyLabel`, `copiedLabel` or `hintText` prop. Page translation reaches the visible text unevenly, and apps cannot localise it. The key names "Ctrl+C" and "⌘C" also lack `translate="no"` (line 47), so they can be translated into words that do not match the keys. Fix: add label props and wrap the key names in `<kbd translate="no">`.

### Bugs
- None found.

### Other
- **copy-field-6 · low** · Test gaps · `packages/rax/src/copy-field/copy-field.test.tsx:1`: no test covers `copyable` with an empty value, `display` changing with a new `value` prop (the input is controlled by `value` with no `onChange`), a copy call made during unmount, or the `showLabel` without `label` case, which leaves the input with no accessible name. Fix: add one test for each.

## chart

Files read: packages/rax/src/chart/chart.tsx, packages/rax/src/chart/chart.css, packages/rax/src/chart/index.ts, packages/rax/src/chart/chart.test.tsx, apps/docs/src/pages/area-chart.tsx, apps/docs/src/pages/bar-chart.tsx, apps/docs/src/pages/line-chart.tsx, apps/docs/src/pages/pie-chart.tsx, apps/docs/src/pages/radial-chart.tsx, apps/docs/src/pages/chart-tooltip.tsx, apps/docs/src/pages/chart-data.ts, packages/rax/DESIGN.md (Charts section, lines 372-405), packages/rax/src/styles/tokens.css (token existence check)

**Summary:** The chart layer is small, tested and the tooltip and legend fallbacks are well thought out. The main gaps are that a mistyped or missing series key silently paints marks with an invalid fill, Recharts' own animation is not guarded by `prefers-reduced-motion`, and the legend has a bare text node that browser translation can break.

### Completeness
- **chart-1 · medium** · `chartVar` has no fallback, unlike the tooltip · `packages/rax/src/chart/chart.tsx:12`: `chartVar(key)` returns `var(--rax-series-<key>)` with no fallback, so a mark whose key is missing from `config` (typo, or a key added to data but not to config) gets an undefined custom property and SVG `fill` falls back to the default black. `series()` at line 49 falls back to `var(--rax-edge)` for the same case, so the tooltip key and the bar disagree. Fix: return `var(--rax-series-${safeKey(key)}, var(--rax-edge))`.
- **chart-2 · low** · Test gaps on the colour rules · `packages/rax/src/chart/chart.test.tsx:28-45`: no test covers the single-uncoloured-series accent rule when other series are coloured by slot, nor a legend colour key (`ChartLegendContent` at chart.tsx:97-113 is only checked for label text).

### Accessibility
- **chart-3 · medium** · Tooltip values are reachable only by hover unless Recharts' keyboard layer is on · `apps/docs/src/pages/bar-chart.tsx:18`, `line-chart.tsx:23`, `area-chart.tsx:22`, `pie-chart.tsx:12`: only `chart-tooltip.tsx:13` passes `accessibilityLayer`. Unverified whether Recharts 3 enables it by default. If it does not, keyboard users get no per-point values, and nothing announces them (no live region, chart.tsx:80-82). Fix: have `ChartContainer` set `accessibilityLayer` on its chart child, or document that the data alternative is the only keyboard route.
- **chart-4 · medium** · No reduced-motion guard for chart animation · `packages/rax/src/chart/chart.css` (no `prefers-reduced-motion` rule) and `chart.tsx:38`: the docs set `isAnimationActive={false}` on every mark, but a consumer who omits it gets Recharts' JS animation, which a CSS `transition: none` does not stop. Unverified whether the global rule in `packages/rax/src/styles/base.css:19` covers this. Fix: `ChartContainer` sets `isAnimationActive` from a media query, or the docs state that consumers must disable it.
- **chart-5 · low** · Totals hidden from screen readers · `apps/docs/src/pages/pie-chart.tsx:21` and `radial-chart.tsx:16`: the centre total is `aria-hidden`. The radial figure label includes the value, but the pie label "Errors by service" does not, so the total is not in the accessible name. The data note in `pie-chart.tsx:42` covers it only as long as it stays on the page.

### Browser translate
- **chart-6 · medium** · Bare text node beside a sibling in each legend item · `packages/rax/src/chart/chart.tsx:105-107`: `{s.label}` is a bare text node next to the `aria-hidden` key span in the `<li>`. Page translation wraps it in a `<font>`, and when Recharts re-renders the legend (series toggled, labels changed) React can fail on `removeChild`/`insertBefore` or leave stale text. Fix: `<span>{s.label}</span>`. The tooltip heading and value are already in their own elements (chart.tsx:75, 82).
- **chart-7 · low** · Sentences built from fragments with a fixed locale · `apps/docs/src/pages/area-chart.tsx:71` and `pie-chart.tsx:42`: the notes mix `fmt.format` (`en` locale, `chart-data.ts:42`), `toLocaleDateString("en")` (`chart-data.ts:10`) and template-literal fragments. Translators handle this poorly, and number grouping will not follow the reader's locale. Fix: keep one translatable sentence per `<p>` with values in `<span translate="no">`, or use `Intl` with the document locale.

### Bugs
- **chart-8 · low** · Distinct keys can map to one CSS variable · `packages/rax/src/chart/chart.tsx:12`: `safeKey` replaces every non-`[a-zA-Z0-9_-]` character with `-`, so `"p 95.x"` and `"p-95.x"` both become `--rax-series-p-95-x`. Two series then share a colour without any warning. Fix: reject or warn on collisions in `ChartContainer`, or encode the key losslessly.
- **chart-9 · low** · Array values in the tooltip are built without keys · `packages/rax/src/chart/chart.tsx:55`: `show()` returns a flat array of strings and formatter elements with no `key`. A formatter that returns an element (for example a styled unit) triggers React's "each child should have a unique key" warning in development. Fix: return a `<Fragment key={i}>` per element.
- **chart-10 · low** · Unknown colour strings pass through unchecked · `packages/rax/src/chart/chart.tsx:14`: `toCss` returns any string not in `NAMED` as is, so `color: "acent"` gives an invalid CSS colour and the mark silently falls back to the default fill. Fix: warn in development, or accept only `ChartColor` values.

### Other
- **chart-11 · low** · Docs code snippets drift from the live examples · `apps/docs/src/pages/line-chart.tsx:48-55` and `area-chart.tsx:57-64`: the snippets omit the axes and `tickFormatter` shown in the live example, and `line-chart.tsx` shows `ChartLegend` in the snippet without the `XAxis` the live chart uses. A reader who copies the snippet gets a different chart from the one shown.

## empty-state

Files read: packages/rax/src/empty-state/empty-state.tsx, packages/rax/src/empty-state/empty-state.css, packages/rax/src/empty-state/empty-state.test.tsx, packages/rax/src/empty-state/index.ts, apps/docs/src/pages/empty-state.tsx, packages/rax/DESIGN.md (EmptyState section and the general rules), packages/rax/src/styles/tokens.css (--rax-fs-h), packages/rax/src/data-table/data-table.css (.rax-empty usage)

**Summary:** Small, correct component with all tokens defined and no translate-unsafe text logic. The main problem is that the title is a `<p>`, so it is not a heading and cannot be found by heading navigation.

### Completeness
- **empty-state-1 · low** · Docs show no rich description or action-less variant · `apps/docs/src/pages/empty-state.tsx:9`: DESIGN.md says `description` takes inline content such as `<code>`, but the docs page only shows a plain string. Add one example with inline content so maintainers and users see the documented case.

### Accessibility
- **empty-state-2 · medium** · Title is not a heading · `packages/rax/src/empty-state/empty-state.tsx:9`: `.rax-empty__title` is a `<p>` with bold text, so screen reader users who jump by heading level skip the empty state entirely. Render it as a heading (for example a `headingLevel` prop with default `h2`, or a `role="heading"` with `aria-level`) and keep the visual style.

### Browser translate
- None found. Title and description are plain text in their own elements, nothing is conditional beside a sibling node, and the layout uses wrapping text with `max-width: 48ch` and no nowrap, so longer translations wrap.

### Bugs
- **empty-state-3 · low** · Numeric `0` description renders as "0" · `packages/rax/src/empty-state/empty-state.tsx:10`: `{description && ...}` renders a literal 0 when `description` is `0`, because `description` is typed as ReactNode. Use `description != null && description !== false` or `Boolean(description)` style checks, or type it as string-like content.
- **empty-state-4 · low** · Long unbreakable title overflows its box · `packages/rax/src/empty-state/empty-state.css:4`: the title has no `overflow-wrap`, so a long token such as a URL or identifier pushes past the padded container (unverified at the actual widths, from reading the CSS only). Add `overflow-wrap: anywhere` to `.rax-empty__title` and `.rax-empty__desc`.

### Other
- **empty-state-5 · low** · Action spacing is doubled · `packages/rax/src/empty-state/empty-state.css:6`: `.rax-empty__action` has `margin-top: 8px` on top of the grid `gap: 8px`, giving 16px above the action versus 8px between title and description. Remove the margin.
- **empty-state-6 · low** · Test gaps · `packages/rax/src/empty-state/empty-state.test.tsx`: no test for description without action, for the `className` and extra props being forwarded to the root, or for the falsy `description` case in empty-state-3.

## color-input

Files read: packages/rax/src/color-input/color-input.tsx, packages/rax/src/color-input/color-input.css, packages/rax/src/color-input/color-input.test.tsx, packages/rax/src/color-input/index.ts, apps/docs/src/pages/color-input.tsx, packages/rax/DESIGN.md (ColorInput section and rules), packages/rax/src/input/input.tsx, packages/rax/src/styles/tokens.css (token existence check)

**Summary:** Small, sound component: hex and swatch stay in sync, and all CSS tokens it uses are defined. The main gap is accessibility and translation of the swatch's hard-coded "Pick colour" name, plus invalid input that is silently reverted with no announcement.

### Completeness
- **color-input-1 · medium** · No tests for readOnly, disabled, or external value sync · `packages/rax/src/color-input/color-input.test.tsx:1`: The render-phase sync (`seen`/`setText`, color-input.tsx:24) and the `readOnly`/`disabled` path (color-input.tsx:25, 28) have no test. The docs page also demos only `disabled`, never `readOnly` or an error state. A regression in external sync would show as a stale hex text for users of controlled forms.
- **color-input-2 · low** · No error state or invalid styling · `packages/rax/src/color-input/color-input.tsx:30`: `aria-invalid` passes through `rest` to the hex field, but nothing in color-input.css styles an invalid colour, and the docs page has no example. Users must add their own styling to show that a value was rejected.

### Accessibility
- **color-input-3 · medium** · Rejected text is reverted with no announcement · `packages/rax/src/color-input/color-input.tsx:37`: Partial or invalid text is kept while typing and then reset to the last valid value on blur. Nothing sets `aria-invalid`, no message is shown, and there is no live region. A screen-reader or keyboard user who types `#zz` loses the entry with no cue.
- **color-input-4 · medium** · Swatch has a fixed English name and only one label · `packages/rax/src/color-input/color-input.tsx:28`: The swatch is named "Pick colour" with no prop to override it. The caller's `aria-label` and Field label reach only the hex field, so the swatch name cannot be localised or made specific (for example "Accent colour, pick").
- **color-input-5 · low** · Empty state is shown by colour alone · `packages/rax/src/color-input/color-input.css:55-56` and `color-input.tsx:29`: With `allowEmpty`, `data-empty` makes the swatch fill transparent (opacity 0), so the empty state is only a blank box with no text or icon. Users who cannot see the difference get no signal, unless the placeholder is visible in the hex field.
- **color-input-6 · low** · Forced-colours boundary unverified · `packages/rax/src/color-input/color-input.css:44-46`: The swatch border uses `--rax-edge`, which forced-colours mode overrides. The native swatch may then have no visible edge. Unverified without a forced-colours check.

### Browser translate
- **color-input-7 · medium** · "Pick colour" is never translated and cannot be overridden · `packages/rax/src/color-input/color-input.tsx:28`: Page translators do not reach `aria-label`, so screen-reader users of a translated page still hear English for this control. There is no prop to supply the text.
- **color-input-8 · low** · User-entered hex value is not marked `translate="no"` · `packages/rax/src/color-input/color-input.tsx:30`: The hex text (`#3366ff`) and its `#rrggbb` placeholder are code-like values that translators may alter. Adding `translate="no"` to the hex input avoids this.

### Bugs
- **color-input-9 · low** · Uppercase external value resets typed text · `packages/rax/src/color-input/color-input.tsx:24`: `norm(text) !== value` compares a lowercased normalised string with the raw prop. If a parent passes `"#FF00AA"` after the user typed `#ff00aa`, the text is overwritten with the uppercase form even though the colour is unchanged. The fix is to compare `norm(text) !== norm(value)`. Cosmetic only.

### Other
- **color-input-10 · low** · Caller `value` is not normalised for the swatch fallback · `packages/rax/src/color-input/color-input.tsx:28`: `norm(value) ?? "#000000"` silently shows black for a 3-digit or uppercase value that is valid. Behaviour is correct, but the docs promise `#rrggbb` only. Documentation mismatch, low priority.

## bar-list

Files read: packages/rax/src/bar-list/bar-list.tsx, packages/rax/src/bar-list/bar-list.css, packages/rax/src/bar-list/bar-list.test.tsx, packages/rax/src/bar-list/index.ts, apps/docs/src/pages/bar-list.tsx, packages/rax/DESIGN.md, packages/rax/src/link/link.tsx, packages/rax/src/button/button.tsx, packages/rax/src/empty-state/empty-state.tsx, packages/rax/src/styles/tokens.css

**Summary:** Solid, small component with the states that matter (empty, limit toggle, links, actions) and all CSS custom properties defined. The main problems are a stale "expanded" state when items change, an SSR hydration hazard from the default number formatter, and a bare text node that browser translation can leave stale when live values update.

### Completeness
- **bar-list-1 · low** · No `loading` state · `packages/rax/src/bar-list/bar-list.tsx:12`: Button and FileDrop in this library accept `loading`, but BarList has no way to show a pending state. Callers must build their own skeleton around it. Suggested fix: accept `loading` and render an EmptyState-style placeholder or a Skeleton, or document that callers should do this.
- **bar-list-2 · low** · Empty array without `empty` renders a bare `<ul>` · `packages/rax/src/bar-list/bar-list.tsx:34`: With `items={[]}` and no `empty` prop, the list is an empty `<ul>` that screen readers announce as "list, 0 items". Suggested fix: render nothing (or the empty wrapper only) when there are no items and no `empty` prop.
- **bar-list-3 · low** · Test gap for the LinkProvider fallback · `packages/rax/src/bar-list/bar-list.test.tsx:42`: The only link test passes `renderLink` directly. Nothing tests that rows pick up the app's `LinkProvider` context (`bar-list.tsx:24-25`) or fall back to a plain `<a>`, though DESIGN.md promises both.

### Accessibility
- **bar-list-4 · low** · Unnamed list when `label` is omitted · `packages/rax/src/bar-list/bar-list.tsx:35`: `aria-label={label}` is undefined for callers that do not pass `label`, so the `<ul>` has no accessible name. Suggested fix: make `label` required, or document it as required in the type.
- **bar-list-5 · low** · Share percentage has no label in the link's name · `packages/rax/src/bar-list/bar-list.tsx:45-46`: The accessible name of a row is built by concatenation, so the share reads as a bare "50%" after the value ("/ 50 views 50%" in the test). Screen-reader users cannot tell it is a share. Suggested fix: add visually hidden text such as "of total" or a `title` on the share span.
- **bar-list-6 · low** · Toggle has changing label and `aria-expanded` · `packages/rax/src/bar-list/bar-list.tsx:59-60`: The button text switches between "Show all N" and "Show less" while also carrying `aria-expanded`. The state is announced twice in different wording. Suggested fix: keep one constant label such as "Show more rows" and rely on `aria-expanded`, or drop `aria-expanded`.
- **bar-list-7 · low** · Forced-colors bars are scaled, so their borders distort · `packages/rax/src/bar-list/bar-list.css:86` with `bar-list.tsx:39`: The bar border is drawn under `transform: scaleX(...)`, so the 1px CanvasText border is squeezed or disappears at small values (scaleX(0) removes it). The row still shows its value, but the bar outline is unreliable. Suggested fix: use `outline` or a separate border element that is not transformed, or set the width with `width` instead of `transform`.

### Browser translate
- **bar-list-8 · medium** · Bare value text node next to a sibling span · `packages/rax/src/bar-list/bar-list.tsx:45-46`: `{format(item.value)}{showShare && " "}` sits directly beside the conditional `<span className="rax-barlist__share">`. Page translation replaces the number text node with a `<font>`. When the value later changes (live counts), React writes to the detached original text node, so the old number stays on screen. Toggling `showShare` can also throw an insertBefore error. Suggested fix: wrap the value in its own `<span>`.
- **bar-list-9 · medium** · Hard-coded English toggle text with no prop · `packages/rax/src/bar-list/bar-list.tsx:60`: "Show all N" and "Show less" are fixed English strings with no prop to override them, so an app that localises its UI (not only browser translate) cannot change them. Suggested fix: accept `showAllLabel` and `showLessLabel` props, or a function, with the English as defaults.
- **bar-list-10 · low** · Truncated labels hide their full text · `packages/rax/src/bar-list/bar-list.css:79` with `bar-list.tsx:41`: Labels and descriptions use `text-overflow: ellipsis` with no `title` attribute. Translated text that is 30 to 100 percent longer is cut off, and sighted users have no way to read the rest. Suggested fix: add `title={String(label)}` when the label is a string, or let the caller choose wrapping.
- **bar-list-11 · low** · Paths, hosts and identifiers are not marked `translate="no"` · `packages/rax/src/bar-list/bar-list.tsx:41-42`: Labels such as "/docs/getting-started", "google.com" and "/launch" are identifiers in the docs and in the default use. Translation can alter them. Suggested fix: add `translate="no"` to the label span when the caller passes a string, or document that callers should do so.

### Bugs
- **bar-list-12 · medium** · Expanded state survives an items change · `packages/rax/src/bar-list/bar-list.tsx:26,31-32`: `all` is never reset. Scenario: with `limit={3}` and 5 items, the user clicks "Show all" (all = true). The items drop to 2, so the button disappears. When the items grow back to 5 with no click, all 5 rows show and the button reads "Show less". Suggested fix: derive the expanded state from `items.length` or reset it when `cut` becomes false.
- **bar-list-13 · medium** · Default number format differs between server and browser · `packages/rax/src/bar-list/bar-list.tsx:23`: `format` defaults to `n.toLocaleString()` with no locale. Server render and client hydration can use different default locales (for example Node en-US and a German browser), which causes a hydration text mismatch. Suggested fix: accept a `locale` prop, or pass the locale through `Intl.NumberFormat` with an explicit default, so server and client agree.
- **bar-list-14 · low** · Negative values produce negative bars and shares · `packages/rax/src/bar-list/bar-list.tsx:29,39,46`: `max` is clamped to 0 but individual values are not. A negative value gives `scaleX(-x)`, which mirrors the bar outside the row, and a negative share. Suggested fix: clamp `value` with `Math.max(0, value)` in the bar calculation, or document that values must be non-negative.
- **bar-list-15 · low** · Negative or fractional `limit` slices incorrectly · `packages/rax/src/bar-list/bar-list.tsx:31-32`: `items.slice(0, limit)` with a negative limit drops rows from the end instead of showing none, and `Show all` still counts all items. Suggested fix: clamp `limit` with `Math.max(0, Math.floor(limit))`.
- **bar-list-16 · low** · Spread into Math.max can overflow the call stack · `packages/rax/src/bar-list/bar-list.tsx:29`: `Math.max(0, ...items.map(...))` passes one argument per item, so very large arrays (around 100k items or more, depending on the engine) throw a RangeError. Suggested fix: use `items.reduce((m, i) => Math.max(m, i.value), 0)`.

### Other
- **bar-list-17 · low** · Index keys on rows · `packages/rax/src/bar-list/bar-list.tsx:51`: `key={i}` is used because BarListItem has no id. When the caller reorders items, React reuses row DOM, so keyboard focus and any translated text stay on the position rather than the item. Suggested fix: accept an optional `id` on items, or document that the order must be stable.

## combobox

Files read: packages/rax/src/combobox/combobox.tsx, packages/rax/src/combobox/combobox.css, packages/rax/src/combobox/combobox.test.tsx, packages/rax/src/combobox/index.ts, apps/docs/src/pages/combobox.tsx, packages/rax/DESIGN.md (Combobox section and rules header)

**Summary:** Solid base-ui wrapper with tested filtering, multiple chips, create and Field integration. The main problems are hard-coded English strings that no prop can override (which browser translate cannot reach either), a chip accessible name placed on an element that has no role, and a create flow that does not select the new value.

### Completeness
- **combobox-1 · medium** · Created item is never selected · `packages/rax/src/combobox/combobox.tsx:45-47`: `pick` returns after calling `onCreate` without calling `onValueChange`, so the new value is not set. The docs demo (`combobox.tsx` page, Creatable field) adds the item to `items` but leaves the value at `""`, so the user must pick it again. Fix: call `onValueChange` with the created value (or document that the app must do it) and cover it in a test.
- **combobox-2 · medium** · No loading or read-only state · `packages/rax/src/combobox/combobox.tsx:17`: `onQueryChange` is documented for async search, yet the component has no `loading` prop or spinner and no `readOnly` prop. `readOnly` is also not in the `Omit` list, so it reaches the input through `rest` and is not styled or announced as read-only in the group. Users of async search see an empty "No results" while the request runs.
- **combobox-3 · low** · Accepted props silently ignored in one mode · `packages/rax/src/combobox/combobox.tsx:33`: `defaultOpen` is typed and passed, but the docs page and DESIGN.md never mention it, and `container` is not documented either. Mark them as advanced or drop them.
- **combobox-4 · low** · Test coverage gaps · `packages/rax/src/combobox/combobox.test.tsx`: no tests for `disabled`, `onCreate` in `multiple` mode, keyboard selection (arrow keys and Enter), or `emptyText` when `items` is empty.

### Accessibility
- **combobox-5 · high** · Chip accessible name on an element without a role · `packages/rax/src/combobox/combobox.tsx:65`: `aria-label={it.label}` sits on `C.Chip`, which renders a generic element with no role. ARIA 1.2 prohibits naming generic elements, so screen readers ignore the label and read the chip's text and remove button. Fix: drop the `aria-label` on the chip, or give it a role such as `group` with the label.
- **combobox-6 · medium** · Focus ring lost in forced-colors mode · `packages/rax/src/combobox/combobox.css:118`: the focused chip uses `box-shadow: inset 0 0 0 2px var(--rax-focus)`. Forced-colors mode removes box-shadow, so keyboard users in Windows High Contrast cannot see which chip has focus. Fix: use `outline` with `outline-offset` for the chip, as the input does.
- **combobox-7 · medium** · Result count not announced · `packages/rax/src/combobox/combobox.tsx:80`: the filtered result count and the empty message are not in a live region, so screen-reader users get no feedback when typing changes the list (unverified whether base-ui announces this; the code shows no status element).
- **combobox-8 · low** · Reduced motion only partly covered · `packages/rax/src/combobox/combobox.css:143`: the reduced-motion rule removes only the popup transition. The `transition` on `.rax-combobox` (line 99) and the chip and trigger transitions (lines 122, 125) still run.

### Browser translate
- **combobox-9 · high** · Hard-coded English labels that translation cannot reach or override · `packages/rax/src/combobox/combobox.tsx:67`, `:75`, `:33`: `aria-label="Show options"`, `aria-label={`Remove ${it.label}`}` and the default `emptyText = "No results"` are fixed English with no prop to change them. Page translation does not translate `aria-label`, so screen-reader users of a translated page hear English, and sighted users may see English next to translated labels. Fix: add `triggerLabel`, `removeLabel` and a translatable `createLabel` prop, and document them.
- **combobox-10 · medium** · Create label mixes English with user input · `packages/rax/src/combobox/combobox.tsx:43`: `` label: `Create “${q}”` `` builds one string, so the English "Create" prefix is hard-coded and the user-typed query is inside translatable text. The translator may change or mangle the user's value. Fix: a `createLabel` prop and wrap the query in `<span translate="no">`, or render it as a separate node.
- **combobox-11 · low** · Item and chip labels are bare text beside siblings · `packages/rax/src/combobox/combobox.tsx:82-85` and `:64-67`: `{it.label}` sits next to `<C.ItemIndicator>` and `<C.ChipRemove>`. Translators replace the text node with `<font>`, and the next render can then fail to find it. Wrap the label in `<span>`. User-entered labels such as created names should also get `translate="no"` where they are data, not prose.
- **combobox-12 · low** · Placeholder not translated · `packages/rax/src/combobox/combobox.tsx:70` and `:73`: `placeholder` is an attribute, and some translators skip attributes. The docs show `placeholder="Choose a region"`, so the app must pass a translated string. This is by design, but the DESIGN.md should say so.

### Bugs
- **combobox-13 · medium** · Selected labels missing for initial values outside `items` · `packages/rax/src/combobox/combobox.tsx:37` and `:48`: `find` falls back to `{ label: v }`, and `picked` is filled only when the user picks in this session. A controlled `value` that is not in `items` at mount (for example, a saved async selection) shows the raw ID such as `us-east` or a hash. Fix: accept a `selectedLabel` or fall back to the id only as a last resort, and say so in the docs.
- **combobox-14 · medium** · `onQueryChange` may fire with the selected label (unverified) · `packages/rax/src/combobox/combobox.tsx:57`: `onInputValueChange` also fires when base-ui writes the selected item's label into the input. In async mode the app then searches for "Virginia", replaces `items`, and the list changes right after a pick. Check in the browser whether base-ui reports a `reason`; if so, ignore non-user changes.
- **combobox-15 · low** · `picked` cache grows without bound · `packages/rax/src/combobox/combobox.tsx:48`: every chosen item is kept in state forever, which is harmless for small lists but leaks memory in a long-lived async search screen. Cap it or clear entries not in `value`.
- **combobox-16 · low** · Caller `style` lands on the input, not the group · `packages/rax/src/combobox/combobox.tsx:33` and `:70`: only `className` is taken for the group; `style` goes through `rest` to the input, so a width or margin set by the caller does not affect the visible box. Either document it or take `style` for the group as well.

### Other
- **combobox-17 · low** · Prop naming differs from siblings · `packages/rax/src/combobox/combobox.tsx:24`: `container` is a portal option, while Select and Popover in this package use their own names for the same thing (unverified; check `select.tsx` and `popover.tsx`). Align the names and document them together.
- **combobox-18 · low** · Dead branch · `packages/rax/src/combobox/combobox.css:134`: `.rax-combobox__list:empty { display: none; }` and `.rax-combobox__empty:empty` together hide the empty list, but the list also hides in the no-items case where the `Empty` text should show. Test with zero items and `emptyText` to confirm the rule does what it should.

## dialog

Files read: packages/rax/src/dialog/dialog.tsx, packages/rax/src/dialog/dialog.css, packages/rax/src/dialog/dialog.test.tsx, packages/rax/src/dialog/index.ts, packages/rax/src/lib/toast-press.ts, packages/rax/src/styles/tokens.css, apps/docs/src/pages/dialog.tsx, packages/rax/DESIGN.md

**Summary:** The component is small and sound: Base UI supplies the modal behaviour, labelling, and Escape handling, and the CSS honours reduced motion and the viewport limits. The main gaps are test coverage and a few edge cases in how props are rendered and how dismissal reasons are passed on.

### Completeness
- **dialog-1 · medium** · Test coverage gaps · `packages/rax/src/dialog/dialog.test.tsx:1`: The tests cover only Escape, the toast press, ref/className, and `size="xl"`. Nothing checks that `description` and `footer` render and are wired, `size="lg"`, `modal={false}`, or closing on an outside press. A regression in any of these would pass the suite.
- **dialog-2 · low** · Uncontrolled use and focus control missing · `packages/rax/src/dialog/dialog.tsx:7`: `open` and `onOpenChange` are both required, so there is no `defaultOpen`. There is also no prop for `initialFocus` or `finalFocus`, so callers cannot choose where focus lands on open or on close. Unverified whether this Base UI version's Popup accepts those props.

### Accessibility
- **dialog-3 · low** · Scrim and shadow vanish in forced-colors mode · `packages/rax/src/dialog/dialog.css:2`: The dimming scrim is a `background` colour and the float shadow is a `box-shadow`. Both are dropped under forced colours, so the page behind the dialog is no longer visibly dimmed. The popup keeps its 1px border, so it stays readable; only the dimming is lost.
- **dialog-4 · low** · No visible close control · `packages/rax/src/dialog/dialog.tsx:17`: The popup has no close button, so pointer and touch users can dismiss it only with an outside press or the Escape key, and the outside press closes a modal with no confirmation. This matches the DESIGN.md rule for blocking decisions. Unverified whether it is intended for every use.

### Browser translate
- None found. The component renders no hard-coded English strings, and its only text nodes are `title`, `description`, and the caller's own content.

### Bugs
- **dialog-5 · low** · Falsy children and description are dropped · `packages/rax/src/dialog/dialog.tsx:19`: `description && …` and `children && …` treat `0` as absent, so a numeric child such as a count is silently not rendered. Testing `!= null` (or `!== undefined`) would fix it.
- **dialog-6 · low** · Dismissal reason is lost · `packages/rax/src/dialog/dialog.tsx:14`: The wrapper calls `onOpenChange(o)` and drops Base UI's `reason` (Escape, outside press, or close trigger). Callers therefore cannot tell an Escape from an outside press, for example to save a draft only in one case.

### Other
- None found. The `open`/`onOpenChange` naming and the `size`/`modal`/`container` props match the other overlay components in this package.

## drawer

Files read: packages/rax/src/drawer/drawer.tsx, packages/rax/src/drawer/drawer.css, packages/rax/src/drawer/drawer.test.tsx, packages/rax/src/drawer/index.ts, apps/docs/src/pages/drawer.tsx, packages/rax/DESIGN.md (Drawer section and general rules), packages/rax/src/lib/toast-press.ts, packages/rax/src/icon-button/icon-button.tsx, packages/rax/src/sidebar-shell/sidebar-shell.tsx (Drawer caller)

**Summary:** Small and mostly sound: the Base UI wiring, ref and className forwarding, and the toast-press exemption match DESIGN.md. The most important problem is that the close control's accessible name "Close" is hard-coded English with no prop to override it, and the docs demo flips the drawer's side while it is closing.

### Completeness
- **drawer-1 · medium** · Outside press and swipe always dismiss, with no guard for unsaved edits · `packages/rax/src/drawer/drawer.tsx:15`: every outside press, Escape or swipe that is not a toast press calls `onOpenChange(false)`. A side form with typed-in fields can be dismissed by a stray click on the scrim and the edits are lost. The props offer no way to disable pointer dismissal or to intercept the close, so the caller has to choose between this and Dialog. Suggested fix: expose a `dismissible` or `onBeforeClose` prop that maps to Base UI's dismissal options.
- **drawer-2 · low** · Props type is closed, so `id`, `data-*` and `aria-*` cannot reach the sheet · `packages/rax/src/drawer/drawer.tsx:8-13`: only `className` and `ref` are forwarded to `D.Popup`, and `...rest` is not spread. A caller who needs `data-testid` or an `aria-describedby` override on the sheet has no way to add it. Suggested fix: accept `Omit<ComponentProps<"div">, ...>` and spread it onto the Popup before the managed props.
- **drawer-3 · low** · Tested behaviour is thin · `packages/rax/src/drawer/drawer.test.tsx:1-34`: there is no test for the default `side="right"`, for `container`, for the no-footer case, or for the toast-press exemption that `isToastPress` implements at `drawer.tsx:15`. That exemption is a DESIGN.md promise ("toasts stay clickable as with Dialog") that nothing verifies.

### Accessibility
- **drawer-4 · low** · Swipe offset still moves the sheet under reduced motion · `packages/rax/src/drawer/drawer.css:43`: the base rule applies `transform: translateX(var(--drawer-swipe-movement-x, 0px))`, and the `prefers-reduced-motion` block at lines 55-58 does not reset it. Users who asked for reduced motion still get the drag-follow movement. Suggested fix: add `transform: none` for the swipe variable inside that media query, or set `--drawer-swipe-movement-x: 0px` there.

### Browser translate
- **drawer-5 · medium** · Close button name is hard-coded English with no override · `packages/rax/src/drawer/drawer.tsx:25`: `IconButton label="Close"` sets `aria-label` and `title` to "Close". Page translation does not reliably translate `aria-label` or `title`, so on a translated page the close control is announced in English, and the tooltip stays English too. The drawer has no `closeLabel` prop, so an app cannot localise it. Suggested fix: add a `closeLabel` prop defaulting to "Close".

### Bugs
- **drawer-6 · medium** · Docs demo flips the drawer to the right side while it slides out · `apps/docs/src/pages/drawer.tsx:15-16`: `onOpenChange` sets `side` to null on close, and `side={side ?? "right"}` then changes the sheet to the right edge during its exit animation. A drawer opened from "Open left" visibly jumps to the right edge as it closes. Suggested fix: keep the last opened side in a separate state, or store `open` and `side` together.

### Other
- None found.

## data-table

Files read: packages/rax/src/data-table/data-table.tsx, packages/rax/src/data-table/use-table-layout.ts, packages/rax/src/data-table/data-table.css, packages/rax/src/data-table/index.ts, packages/rax/src/data-table/data-table.test.tsx (test titles and grep only), apps/docs/src/pages/data-table.tsx (outline and DataTable usage lines), packages/rax/DESIGN.md (DataTable section and general rules)

**Summary:** Feature-rich and mostly well guarded (filtered sort, safe hrefs, validated storage), but a keyboard user with `resizable` alone cannot get back to automatic widths, and SSR with `rowHref` renders a hydration mismatch. Several English strings cannot be translated or overridden.

### Completeness
- **data-table-1 · high** · Reset to automatic widths is unreachable without a Columns menu · `packages/rax/src/data-table/data-table.tsx:312`: the `columnMenu` (which holds "Reset columns", line 319) renders only when `menuColumns.length > 0`, i.e. only with `hideable` or `reorderable` columns. With `resizable` alone, the only way back to automatic widths is a pointer double-click on a handle (line 359), so keyboard and touch users stay stuck in fixed widths. The tests (`data-table.test.tsx:236`) only cover the double-click path. Fix: show a reset control whenever `layout.widths` is non-empty, independent of the menu.
- **data-table-2 · medium** · Hard-coded English copy with no prop to override · `data-table.tsx:262` ("No matches", "Try a different filter."), `:257` ("Could not load data."), `:258` ("Retry"), `:319` ("Reset columns"), `:340` ("Select all"), `:378` ("Load more"): a non-English app gets English text it cannot change. Fix: add a `labels` prop, as DatePicker already does.

### Accessibility
- **data-table-3 · medium** · Resize handle hit area is 12px wide · `packages/rax/src/data-table/data-table.css:67`: `.rax-th-resize` is 12px wide, below the 24px minimum target size. Touch users on a tablet can hit the neighbouring header button instead. Fix: widen the hit area (for example with a 24px pseudo-element) while keeping the 2px visual line.
- **data-table-4 · low** · Row checkbox accessible name can fall back to an internal id · `data-table.tsx:278`: `Select ${String(columns[0]?.sortValue?.(r.original) ?? r.id)}` reads "Select 3f9a…" for any first column that has no `sortValue`. Fix: prefer the first column's `cell` text or accept a `getRowLabel` prop.
- **data-table-5 · low** · Status changes are not announced · `data-table.tsx:374`: the "N of M" count and the "N selected" text change silently with filter or selection changes; there is no live region (SelectionBar does announce its count). Fix: `aria-live="polite"` on the footer counts.

### Browser translate
- **data-table-6 · medium** · Footer sentence built from several text nodes that change · `data-table.tsx:374`: `<span>{visible.length} of {manual ? manual.total : rows.length} {label.toLowerCase()}</span>` puts three text nodes into one span, two of them changing. Translators replace these nodes with `<font>` elements, and the next count change can throw "Failed to execute removeChild" or leave stale text. Fix: build one string (`` {`${visible.length} of ${total} ${label.toLowerCase()}`} ``), or give each number its own span. Note `toLowerCase()` on a label is also wrong for some locales.
- **data-table-7 · medium** · aria-label text that page translation does not reach · `data-table.tsx:278` ("Select ..."), `:340` ("Select all"), `:357-358` ("Resize X column", "Automatic width", "pixels"), `:313` ("Columns"), `:314` (`${label} columns`): attributes are not translated, so screen-reader users hear English while the visible text is translated. Fix: same `labels` prop as data-table-2, and build the phrases so the translatable words are not fixed fragments.
- **data-table-8 · low** · Translated text cannot wrap in the default layout · `data-table.css:7`: `white-space: nowrap` on every header and cell means a German or French header 30 to 100% longer widens the table and forces horizontal scrolling. In resizable mode (`css:60`) the same text is cut off with an ellipsis, which can hide the meaning. Fix: let header text wrap (`white-space: normal` on `th`) and keep nowrap for numeric cells only.

### Bugs
- **data-table-9 · medium** · `rowHref` tables break hydration under SSR · `data-table.tsx:111`: `safeHref` reads `location.href` during render. On the server `location` is undefined, the `ReferenceError` falls into the `catch`, and `safeHref` returns undefined, so the first cell renders no `<a>`. The client then renders `<a>` for the same markup and React reports a hydration mismatch. Fix: validate with a fixed base (`new URL(href, "http://x")`) and check the protocol, so the result does not depend on the environment.
- **data-table-10 · low** · Resize listeners outlive the drag · `data-table.tsx:199-206`: the move and up listeners are attached to the handle element, and `up` writes `layout` captured at pointer-down. If the table unmounts mid-drag, or `layout` changes during the drag, the commit uses stale state and no cleanup runs. Fix: remove the listeners in an effect cleanup, and use `setLayout` with an updater.

### Other
- **data-table-11 · low** · Screen-reader-only header text can cause horizontal scroll · `packages/rax/src/data-table/data-table.css:22`: `.rax-th-sr` is `position: absolute` but no ancestor is positioned (the `th` only becomes relative when `resizable`, css:66), so the clip box can sit outside `.rax-table-scroll` and extend its scroll area. Fix: `position: relative` on `.rax-table th`.

## field

Files read: packages/rax/src/field/field.tsx, packages/rax/src/field/field.css, packages/rax/src/field/field.test.tsx, packages/rax/src/field/index.ts, packages/rax/src/field/use-blur-validation.ts, apps/docs/src/pages/field.tsx, packages/rax/DESIGN.md (Field section and top rules), packages/rax/src/lib/status-icon.tsx, packages/rax/src/input/input.css (aria-invalid outline, grep only), packages/rax/src/styles/tokens.css (token grep only)

**Summary:** Small and mostly sound: label, hint and error wiring, aria-invalid and describedby merging are correct and tested. The main problem is browser translate: the hint or error text is a bare text node next to a conditionally rendered icon, which can break React updates on translated pages. The error text is also not announced to screen readers when it appears.

### Completeness
- **field-1 · low** · FieldGroup error marks only the fieldset · `packages/rax/src/field/field.tsx:30`: `aria-invalid` and the error text go on the fieldset, but the checkboxes inside get no danger state, so the docs demo "Pick at least one" shows text with no visual outline on the controls. Unverified whether this is intended; if it is, DESIGN.md should say so, and if not, the group could pass an invalid state down.
- **field-2 · low** · No required indicator · `packages/rax/src/field/field.tsx:7`: `Field` has no `required` prop and does not add any visible marker, so sighted users cannot tell a required field from an optional one. Native `required` on the child still reaches assistive tech, so this is a visual gap only.

### Accessibility
- **field-3 · medium** · Error text is not announced when it appears · `packages/rax/src/field/field.tsx:17`: the error `<p>` has no `aria-live` or `role="alert"`. With `useBlurValidation` the error shows live while the user types, so a screen reader user hears nothing until they refocus the field and the description is read. Fix: add `aria-live="polite"` to the note paragraph, or announce via a live region.

### Browser translate
- **field-4 · high** · Bare text nodes beside conditional siblings · `packages/rax/src/field/field.tsx:17` (also `:33` in FieldGroup, and `packages/rax/src/field/field.tsx:43` in FieldError): `{note}` and `{children}` are bare text nodes in a `<p>` next to a `StatusIcon` that mounts and unmounts when `error` toggles. Once a translator replaces that text node with a `<font>` element, React's later text updates or the icon insertion can throw "Failed to execute insertBefore/removeChild on Node", or leave stale translated text on screen. Fix: wrap the note text in its own `<span>` in all three places.

### Bugs
- **field-5 · medium** · Empty-string error hides the hint · `packages/rax/src/field/field.tsx:10` and `:27`: `const note = error ?? hint` keeps `""` when a validator returns an empty string, so the hint disappears. The error branch is then falsy too (`error && ...`), so no error is shown, no `aria-invalid` is set, and the field shows neither message. Fix: use `error || hint` in both places.

### Other
- None found.

## filter-bar

Files read: packages/rax/src/filter-bar/filter-bar.tsx, packages/rax/src/filter-bar/filter-bar.test.tsx, packages/rax/src/filter-bar/filter-bar.css, packages/rax/src/filter-bar/index.ts, apps/docs/src/pages/filter-bar.tsx, packages/rax/DESIGN.md

**Summary:** Small and mostly sound: a debounced search input with a loading state and a passthrough for children. The most important problem is that a pending debounce timer is not cancelled when the parent changes `query` from outside, so a reset can be undone 200ms later.

### Completeness
- **filter-bar-1 · medium** · `disabled` and `readOnly` do not reach the search input · `packages/rax/src/filter-bar/filter-bar.tsx:21`: `disabled` falls through `...rest` onto the wrapper `div`, where it does nothing. The search input stays editable while the page disables filtering (for example during a save), and the user keeps typing into a control that looks live. Destructure `disabled` and `readOnly` and pass them to `SearchInput`, which accepts native input props per DESIGN.md.
- **filter-bar-2 · low** · Docs page omits the behaviour a user needs · `apps/docs/src/pages/filter-bar.tsx:22`: the page does not mention the 200ms debounce, that `onQueryChange` fires late, `loading`, `searchLabel`, or `inputRef`. Users cannot tell that the callback is delayed, which matters when they expect an immediate filter. Add one sentence and an example for `loading` and `searchLabel`.

### Accessibility
- **filter-bar-3 · low** · The filter region is not a landmark · `packages/rax/src/filter-bar/filter-bar.tsx:21`: the wrapper `div` has no role, so screen-reader users cannot jump to the filter controls by landmark. Consider `role="search"` on the wrapper, since the search input and its children form one search region. Only add it if the children are also search controls; otherwise leave it to the caller through `rest`.

### Browser translate
- **filter-bar-4 · low** · Default English accessible name and placeholder are never translated · `packages/rax/src/filter-bar/filter-bar.tsx:12`: when the caller omits `placeholder`, both the placeholder and the `aria-label` (through `searchLabel`) default to the hard-coded English "Search". Page translation does not rewrite attribute values such as `placeholder` or `aria-label`, so the input keeps an English name on a translated page. Make `placeholder` or `searchLabel` required, or document that the caller must pass a translated value.

### Bugs
- **filter-bar-5 · medium** · A pending debounce overwrites an external query change · `packages/rax/src/filter-bar/filter-bar.tsx:18` and `:25-26`: the external-change branch resets `text` but does not call `clearTimeout(timer.current)`. If the user types "abc" and within 200ms the parent resets `query` to "" (for example a "Clear filters" button), the pending timer then calls `onQueryChange("abc")`, which re-applies the old filter and puts "abc" back in the input. Fix by clearing the timer in the external-change branch. The test at `packages/rax/src/filter-bar/filter-bar.test.tsx:25-37` covers unmount only, so this path is untested.

### Other
- **filter-bar-6 · low** · Naming differs from siblings and the input's own API · `packages/rax/src/filter-bar/filter-bar.tsx:7-8`: `searchLabel` duplicates the `aria-label` that `SearchInput` already accepts, and `inputRef` is a different name for the same ref that `SearchInput` takes as `ref`. Use `aria-label` passthrough and a plain `ref` (React 19), or document why the wrapper needs a different name.

## highlight

Files read: packages/rax/src/highlight/highlight.tsx, packages/rax/src/highlight/highlight.css, packages/rax/src/highlight/highlight.test.tsx, packages/rax/src/highlight/index.ts, apps/docs/src/pages/highlight.tsx, packages/rax/DESIGN.md (general rules and the Highlight section), packages/rax/src/index.ts, packages/rax/src/styles/tokens.css (for --rax-ink and --rax-accent)

**Summary:** Small, correct component: regex escaping, longest-first alternation and forced-colors handling are in place. The main problem is that plain text fragments are emitted as bare text nodes beside `<mark>` siblings, which breaks under browser page translation when the query changes.

### Completeness
- **highlight-1 · low** · `children` is typed as `string` only · `packages/rax/src/highlight/highlight.tsx:7`: a caller cannot pass a ReactNode (text with an icon, a link, or an inline badge) and a numeric child such as `{row.count}` fails the type check. Accept `ReactNode` and highlight only when children is a string, or document the limit in DESIGN.md.
- **highlight-2 · low** · No whole-word option · `packages/rax/src/highlight/highlight.tsx:16`: matching is pure substring, so query "eu" marks the letters inside "features" and "api" marks inside "rapid". This is documented as "every match", but in a filter list it reads as noise. Add an opt-in `wholeWord` prop (`\b` boundaries) if users need it.
- **highlight-3 · low** · No test for `className` or `...rest` pass-through · `packages/rax/src/highlight/highlight.test.tsx`: the spread order on line 18 is the only thing keeping a caller's `className`, `id` or `aria-*` on the span, and no test pins it.

### Accessibility
None found. The `<mark>` element is announced as highlighted text, the mark is weight plus fill rather than colour alone, and forced-colors mode uses `Mark`/`MarkText`.

### Browser translate
- **highlight-4 · high** · Bare text nodes sit next to `<mark>` siblings · `packages/rax/src/highlight/highlight.tsx:19`: `parts` alternates raw strings and `<mark>` elements, so the plain text is a text node directly under the `<span>`. The docs page `apps/docs/src/pages/highlight.tsx` (Filtered, lines 8-14) changes `query` on every keystroke, so React patches those text nodes in place. If Chrome or Edge translation has replaced them with `<font>` elements, React throws "Failed to execute 'removeChild' on 'Node'" or leaves stale text, and the filtered list breaks for translated pages. Fix: wrap each plain fragment in a keyed `<span>`, so React only owns elements it created.
- **highlight-5 · low** · Translated text no longer matches the query (unverified) · `packages/rax/src/highlight/highlight.tsx:16`: the match runs against the source-language `children` string, so after translation the DOM shows translated words while the marks still follow the original string. Whether this looks wrong depends on how the translator wraps the marks, which I could not check without running it. Consider `translate="no"` on the span only if the matched content is a product name or identifier.

### Bugs
None found. The escaping, longest-first ordering, empty-term filtering (so no zero-width split), and stable `key={i}` on marks all hold for the cases I traced.

### Other
None found. `--rax-ink` and `--rax-accent` are defined in tokens.css for both light and dark, and the index export is consistent with the other subpath components.

## kbd

Files read: packages/rax/src/kbd/kbd.tsx, packages/rax/src/kbd/kbd.css, packages/rax/src/kbd/kbd.test.tsx, packages/rax/src/kbd/index.ts, apps/docs/src/pages/kbd.tsx, apps/docs/src/pages/app-shell.tsx, packages/rax/DESIGN.md (Kbd section), packages/rax/src/lib/cx.ts, packages/rax/src/styles/tokens.css (token definitions checked)

**Summary:** A thin passthrough around a `kbd` element with a mono font and a border. The main problem is that key names such as "Ctrl", "Esc" and "Enter" carry no `translate="no"`, so page translation can rewrite them.

### Completeness
- **kbd-1 · low** · Test covers only the happy path · `packages/rax/src/kbd/kbd.test.tsx:5`: The single test checks the tag name and text only. Nothing checks that a caller's `className` is merged or that extra props reach the element. Fix: add one assertion for `className` and one for a passed prop.

### Accessibility
- **kbd-2 · low** · Symbol keys have no spoken equivalent · `packages/rax/src/kbd/kbd.tsx:7`: Glyphs such as `⌘` and `⇧` are often read out oddly or skipped by screen readers, and the component offers no way to supply a spoken form. Affects screen reader users of the "Press ⌘K to search" hint (unverified for specific screen reader behaviour). Fix: let callers wrap the glyph in `<abbr title="Command">` or pass an `aria-label` on the `kbd`, and mention this in DESIGN.md.

### Browser translate
- **kbd-3 · medium** · Keyboard key names are translatable · `packages/rax/src/kbd/kbd.tsx:7`: The element has no `translate="no"`, so page translation can turn "Ctrl", "Esc" or "Enter" into the target language. That breaks the match with the physical key label on the user's keyboard, and the docs page and app shell both show these names. Fix: render `<kbd translate="no" {...rest} className=...>` so a caller can still override it.

### Bugs
- **kbd-4 · low** · Mono weight is set by a token with no fallback · `packages/rax/src/kbd/kbd.css:3`: `font-weight: var(--rax-mono-weight)` has no fallback. The token is defined in tokens.css:19, so this works when the styles are loaded. If an app imports only part of the CSS, the weight falls back to the inherited value (unverified, depends on how the app imports the styles). Fix: optional, add a fallback such as `var(--rax-mono-weight, 500)`.

### Other
- **kbd-5 · low** · DESIGN.md gives no usage rules for Kbd · `packages/rax/DESIGN.md:197`: The entry is one line, "A `kbd` element in the mono font." It does not say how to write key names (`⌘K` or `Cmd+K`, `Esc` or `Escape`), how to group chords, or that the text should not be translated. Fix: add two or three rules for these, plus the `translate="no"` default once kbd-3 is fixed.

## icon-button

Files read: packages/rax/src/icon-button/icon-button.tsx, packages/rax/src/icon-button/index.ts, apps/docs/src/pages/icon-button.tsx, packages/rax/src/button/button.tsx, packages/rax/src/button/button.css, packages/rax/src/spinner/spinner.tsx, packages/rax/DESIGN.md (IconButton mentions, lines 167, 259, 262, 283, 292, 355, 370)

**Summary:** A thin wrapper over Button that sets `aria-label` and `title` from a required `label` prop, which gives icon-only controls an accessible name. The main problem is that a caller's `title` is silently overwritten, and the loading state gives screen-reader users no announcement.

### Completeness
- **icon-button-2 · low** · No tests for IconButton · `packages/rax/src/icon-button/` (no `icon-button.test.tsx`): only Button has a test file. Nothing checks that `label` becomes `aria-label` and `title`, that `loading` keeps the name, or that `className` merges. Fix: add a small test next to `button.test.tsx`.
- **icon-button-3 · low** · Accepted props that do nothing · `packages/rax/src/icon-button/icon-button.tsx:8`: `ButtonProps` includes `aria-labelledby` and `aria-label`, but `aria-label={label}` is set after `...rest`, so a caller's `aria-label` is dropped. A caller's `aria-labelledby` also wins over `aria-label` in the accessible name computation, so `label` is ignored in that case. Fix: remove `aria-label` and `aria-labelledby` from the accepted type, or document that they are overridden.

### Accessibility
- **icon-button-4 · medium** · Loading state is not announced · `packages/rax/src/button/button.tsx:26-32` with `packages/rax/src/icon-button/icon-button.tsx:8`: while `loading`, the button keeps the name "Close" and gets `aria-busy`. The only loading cue is a `role="status"` Spinner nested inside the button (`spinner/spinner.tsx:15`). Many screen readers ignore `aria-busy` on buttons, and the nested status region is likely presentational inside a button (unverified). Users may hear nothing change. Fix: when `loading`, add "loading" to the accessible name, or announce the change from a live region outside the button.
- **icon-button-5 · low** · Name and description repeat · `packages/rax/src/icon-button/icon-button.tsx:8`: `title={label}` equals `aria-label`. Screen readers can read the same text twice (name, then description), and the tooltip duplicates the name. Fix: drop `title`, or set it only when the caller asks for it.

### Browser translate
- **icon-button-6 · low** · Tooltip stays in the source language · `packages/rax/src/icon-button/icon-button.tsx:8`: `label` is used as `aria-label` and as `title`. Page translation in Chrome, Edge and Safari does not rewrite `title` attributes, so after a page is translated the visible tooltip stays English while the rest of the page changes. The button has no text node, so there is no DOM-replacement risk. Fix: callers pass translated `label` values; if tooltips matter, render a visible tooltip with translatable text.

### Bugs
- **icon-button-1 · medium** · Caller's `title` is overwritten · `packages/rax/src/icon-button/icon-button.tsx:8`: `title={label}` comes after `{...rest}`, so a `title` passed by the caller (accepted by `ButtonProps` through `ComponentProps<"button">`) is dropped with no error. A caller who sets a longer tooltip loses it silently. Fix: `title={rest.title ?? label}`, or remove `title` from the accepted type.

### Other
- **icon-button-7 · low** · Decorative icon hiding is left to the caller · `packages/rax/src/icon-button/icon-button.tsx:5`: `icon` is any ReactNode and is rendered as-is, so nothing stops an icon from being read by screen readers. The docs use `{ "aria-hidden": true }` on every icon, but a plain `<X />` will still be announced in addition to the name (unverified for all AT). Fix: wrap `icon` in `<span aria-hidden="true">` inside the component.

## key-value-list

Files read: packages/rax/src/key-value-list/index.ts, packages/rax/src/key-value-list/key-value-list.tsx, packages/rax/src/key-value-list/key-value-list.css, packages/rax/src/key-value-list/key-value-list.test.tsx, apps/docs/src/pages/key-value-list.tsx, packages/rax/DESIGN.md (setup section, KeyValueList entry, line 108 spacing rule), packages/rax/src/styles/tokens.css (token definitions checked), packages/rax/src/lib/cx (import only)

**Summary:** Small, simple component with correct dt/dd semantics and token-based styling. The most important problem is the duplicate-key workaround, which can produce duplicate React keys when a non-duplicate key happens to look like a generated one, and the `mono` values are not protected from page translation.

### Completeness
- **key-value-list-1 · low** · Empty list renders an empty `<dl>` · `packages/rax/src/key-value-list/key-value-list.tsx:8`: With `items={[]}` the component outputs an empty `<dl class="rax-kv">` with no text, so a page shows a blank gap and nothing explains the absence. Callers must add their own empty handling; either document that or let callers pass a fallback (for example via EmptyState) rather than adding one inside the component.

### Accessibility
None found.

### Browser translate
- **key-value-list-2 · medium** · `mono` values are translatable · `packages/rax/src/key-value-list/key-value-list.tsx:12`: The `mono` flag is documented for "code values" (DESIGN.md KeyValueList entry; the docs page uses it for `dep_8f2a91c4`). The `<dd>` carries no `translate="no"`, so page translation can rewrite IDs, hashes or code-like strings and garble them. Fix: when `mono` is set, render `translate="no"` on the `<dd>`.

### Bugs
- **key-value-list-3 · medium** · Generated keys can collide with real keys · `packages/rax/src/key-value-list/key-value-list.tsx:10`: Duplicate keys get `${key}-${i}`, but non-duplicate keys use the raw `key`. Input `[{key:"Tag"},{key:"Tag"},{key:"Tag-0"}]` yields React keys `Tag-0`, `Tag-1`, `Tag-0`, which triggers a duplicate-key warning and can misplace rows on reorder. The same line also re-filters `items` for every row (O(n²) per render). Fix: key every row by its index or by a combined `${i}:${key}`, which removes both problems.
- **key-value-list-4 · low** · Long keys can squeeze values · `packages/rax/src/key-value-list/key-value-list.css:2`: The key column is `max-content` with no wrap or max-width, so a long key (for example "Configured deployment region identifier") takes most of the row width between 481px and the point where the container, not the viewport, is narrow. The value then gets a very small column. Unverified for real pages, since it depends on the parent width. Fix: give `dt` a `max-width` or use `minmax(0, max-content)`.

### Other
- **key-value-list-5 · low** · Test gaps · `packages/rax/src/key-value-list/key-value-list.test.tsx:1`: No test covers an empty `items` array, a caller `className` being merged with `rax-kv`, or `...rest` (such as `id` or `aria-label`) reaching the `<dl>`. These are the behaviours a caller would most likely rely on.

## input

Files read: packages/rax/src/input/input.tsx, packages/rax/src/input/input.css, packages/rax/src/input/index.ts, apps/docs/src/pages/input.tsx, packages/rax/DESIGN.md (Input section and Field section), packages/rax/src/lib/cx (via import in input.tsx), plus usages in copy-field, color-input, search-input, password-input, date-picker/time-input and otp-input CSS

**Summary:** The component is small and correct for text entry: spread order keeps the caller's className and props, every token it uses is defined in tokens.css, and the states match the docs. The main problem is that the CSS applies the text-field box to every `<input>` type, so non-text types render broken.

### Completeness
- **input-1 · medium** · Text-field styling applied to every input type · `packages/rax/src/input/input.css:2`: The `.rax-input` rule has no type restriction, and `Input` in `input.tsx:7` passes `type` straight through. `<Input type="checkbox">`, `type="range"`, `type="color"` or `type="file"` therefore get a 100% width, 40px height, padding, border and surface fill. Fix: scope the box styles to text-like types (for example `:where([type=text], [type=email], [type=search], [type=tel], [type=url], [type=password], [type=number], [type=date], [type=time], :not([type]))`), or document that Input is text-only.
- **input-2 · low** · No size variant · `packages/rax/src/input/input.css:3`: Height is fixed to `--rax-h-ctl`, and `--rax-h-ctl-sm` (32px) exists in tokens.css but Input has no `size` prop to use it. Dense toolbars such as FilterBar must override the height from outside. Add a `size="sm"` option or state that the compact height is unsupported.
- **input-3 · low** · No dedicated test file · `packages/rax/src/input/` (no `*.test.tsx`): The mono class, the `data-state` hover and focus hooks, read-only fill and disabled styling are documented on the docs page but have no test here. Other components cover Input only indirectly.

### Accessibility
- **input-4 · low** · Transition ignores reduced motion · `packages/rax/src/input/input.css:5`: `border-color` and `background-color` transition over 100ms with no `prefers-reduced-motion` guard. The effect is small, but the rest of the system may expect the guard.

### Browser translate
- None found. Input renders no text nodes of its own, and its value and placeholder come from the caller, so there is no DOM text for translators to replace.

### Bugs
- **input-5 · low** · Hover border shows on read-only inputs · `packages/rax/src/input/input.css:9`: The hover rule excludes only `:disabled`, so a `readOnly` input also gets the `ink-3` hover border. Users read that as an editable field. Fix: add `:not([readonly])` to the hover selector.
- **input-6 · low** · Read-only selector matches non-editable types · `packages/rax/src/input/input.css:11`: `:read-only:not(:disabled)` also matches checkbox, radio and file inputs, so they get the surface-2 fill if they are read-only. Fixing input-1 removes this too.

### Other
- **input-7 · low** · Preview hooks shipped in production CSS · `packages/rax/src/input/input.css:9`, `:10`: The `[data-state="hover"]` and `[data-state="focus"]` selectors exist only so the docs page can show static states. They ship in the library stylesheet, and a consumer that sets `data-state` on an input gets the focus ring unexpectedly. Unverified whether any Base UI control sets that attribute on a native input. Move the preview styles into the docs app.

## file-drop

Files read: packages/rax/src/file-drop/file-drop.tsx, packages/rax/src/file-drop/file-drop.css, packages/rax/src/file-drop/file-drop.test.tsx, packages/rax/src/file-drop/index.ts, apps/docs/src/pages/file-drop.tsx, packages/rax/DESIGN.md (FileDrop section and setup rules), packages/rax/src/lib/use-fieldset-disabled.ts, packages/rax/src/spinner/spinner.tsx, packages/rax/src/lib/status-icon.tsx, packages/rax/src/styles/tokens.css (token existence only)

**Summary:** The component covers the main paths (picker, drop, accept and size checks, loading, disabled fieldset) and matches DESIGN.md. The most important problems are caller drag handlers being silently replaced, a translator-unsafe error text node, and error and size strings that are hard-coded English.

### Completeness
- **file-drop-1 · medium** · Single mode silently drops extra files · `packages/rax/src/file-drop/file-drop.tsx:39`: `slice(0, multiple ? undefined : 1)` keeps the first file with no message when several are dropped or picked in single mode. A user who drops three files gets one upload and no hint why the other two were ignored. Fix: add an error such as "Only one file can be chosen" when more than one arrives.
- **file-drop-2 · low** · Docs omit loading and error states · `apps/docs/src/pages/file-drop.tsx:18-23`: the States section shows only a faked drag-over (via className) and disabled. The loading state (aria-busy, spinner) and the inline error are not shown, so maintainers and users cannot see them. Fix: add a loading instance and a demo that triggers a rejected file.
- **file-drop-3 · low** · Tests miss several behaviours · `packages/rax/src/file-drop/file-drop.test.tsx`: nothing checks that the inline error clears after the next valid pick (`setError` at file-drop.tsx:46), that `children` render, or that `label` overrides the default text. Fix: add one short test each.

### Accessibility
- **file-drop-4 · medium** · Drag-over cue is colour only · `packages/rax/src/file-drop/file-drop.css:76`: `.rax-file-drop--over` changes only border-color and background. In forced-colors mode the background is removed and the border becomes a system colour, so a user who is dragging a file gets no visible sign that the zone is active. Fix: add a `forced-colors: active` rule that sets a visible border style (for example `outline`) on the over state.
- **file-drop-5 · low** · Busy zone stays focusable and silent · `packages/rax/src/file-drop/file-drop.tsx:56`: the target button is not disabled while `loading`. Keyboard users can focus it and press Enter, and nothing happens (take() and the click guard at line 56 return silently). The only signal is `aria-busy` on the root div, and the "Loading" spinner is announced only after 100ms. Fix: set `aria-disabled` on the button while loading, or announce a short status line.
- **file-drop-6 · low** · Hover can hide the drag-over state · see Bugs, file-drop-10 (same CSS rule).

### Browser translate
- **file-drop-7 · medium** · Error text is a bare text node · `packages/rax/src/file-drop/file-drop.tsx:64`: `{error}` sits as a text node next to `<StatusIcon>` inside the `<p role="alert">`. A translator replaces that text node with `<font>`. When a second rejected drop changes `error` while the `<p>` stays mounted, React writes to the detached node, so the old translated message stays on screen or the new one is missing. Fix: wrap `{error}` in its own `<span>`.
- **file-drop-8 · medium** · Error and size strings are hard-coded English · `packages/rax/src/file-drop/file-drop.tsx:22, 42-43`: "is not an accepted file type.", "is larger than", "bytes", "KB" and "MB" have no prop to override them. The size uses a fixed "." decimal separator through `toFixed(1)`, so it does not follow the page language. The file name is user-entered and should carry `translate="no"` inside the message. Fix: add an `errorMessages` or `formatSize` prop, use `Intl.NumberFormat` for the number, and wrap the name in a `translate="no"` span.
- **file-drop-9 · low** · aria-label "Loading" is not translated · `packages/rax/src/spinner/spinner.tsx:15` (used here at file-drop.tsx:58): `aria-label` is not reached by page translation, so the spinner name stays English in translated pages. Fix: accept a `label` prop and pass a translated value from the caller.

### Bugs
- **file-drop-10 · low** · Hover rule overrides the drag-over border (unverified in browsers that keep :hover during a drag) · `packages/rax/src/file-drop/file-drop.css:75-76`: `.rax-file-drop:hover:not(.rax-file-drop--disabled)` has specificity (0,3,0), higher than `.rax-file-drop--over` (0,1,0). If :hover applies during a native drag, the border stays ink-3 instead of accent while a file is over the zone. Fix: raise the over selector's specificity, or exclude `--over` from the hover rule.
- **file-drop-11 · medium** · Caller's drag handlers are silently replaced · `packages/rax/src/file-drop/file-drop.tsx:51-55`: `onDragOver` and `onDragLeave` come from `ComponentProps<"div">` and are not omitted from the type, but the component's own handlers are placed after `{...rest}`, so any caller handler is dropped with no warning. Only `onDrop` is excluded from the props type. Fix: destructure both handlers and call them inside the component's handlers.
- **file-drop-12 · low** · Size rounding can show "1000 KB" · `packages/rax/src/file-drop/file-drop.tsx:22`: a 999,950-byte file takes the KB branch and `toFixed(1)` rounds it to "1000 KB" instead of "1 MB". Fix: pick the unit after rounding, or accept the edge case.

### Other
- **file-drop-13 · low** · Double spacing around the error and custom children · `packages/rax/src/file-drop/file-drop.css:79`: `.rax-file-drop > :not(.rax-file-drop__target)` adds `margin-bottom: 8px`, and the grid already has `gap: 8px` (css:71), so the gap around the error and children is 16px. Fix: remove the bottom margin and keep the gap.

## link

Files read: packages/rax/src/link/index.ts, packages/rax/src/link/link.tsx, packages/rax/src/link/link.test.tsx, packages/rax/DESIGN.md (LinkProvider section and general rules), packages/rax/src/button/button.tsx, packages/rax/src/menu/menu.tsx, packages/rax/src/stat/stat.tsx, packages/rax/src/card/card.tsx, packages/rax/src/breadcrumbs/breadcrumbs.tsx. No apps/docs/src/pages/link.tsx exists.

**Summary:** The component is small and correct for its contract: a context that supplies the link renderer, with a plain `<a>` fallback. The most important gap is that the docs app has no page for the `@a31labs/rax/link` subpath, and the provider's render function is called as a plain function from inside other components' renders.

### Completeness
- **link-1 · medium** · No docs page for the link API · `packages/rax/src/link/link.tsx:53`: `./link` is a public subpath export (package.json:256) and DESIGN.md documents `LinkProvider` and `useLinkRender()`, but `apps/docs/src/pages/` has no `link.tsx` (79 pages, none for link). Consumers wiring a router have no in-docs example. Add a `link.tsx` page with a router-wired example and the nearest-provider and renderLink-override rules.
- **link-2 · low** · Nested provider precedence is untested · `packages/rax/src/link/link.test.tsx:27`: the test covers `renderLink` beating the provider and the no-provider fallback, but not that the nearest of two nested `LinkProvider`s wins, which is the documented behaviour. Add one assertion with two nested providers.

### Accessibility
- None found. The component renders no markup of its own; accessible names and roles come from the consumers and from the renderer the app supplies.

### Browser translate
- None found. The component renders no text, and the `href` and anchor props it passes through are not translated.

### Bugs
- **link-3 · medium** · Renderer called as a function, so hooks would run in the wrong component (unverified for a given app) · `packages/rax/src/button/button.tsx:49`, `packages/rax/src/menu/menu.tsx:48`, `packages/rax/src/stat/stat.tsx:33`: rax calls `renderLink({...})` directly inside its own render (in Menu's case inside a Base UI render callback), rather than as `<Render />`. The `LinkRender` type and DESIGN.md say it is `(props) => element` with no rule against hooks. An app renderer that calls a router hook such as `useRouter()` inside that function would attach the hook to the rax component, which breaks when the component's hook order changes or when it renders conditionally. Fix: document that the renderer must be pure, or wrap the result in a component, e.g. `const Link = (p) => <RouterLink {...p} />`, inside `LinkProvider`'s `render` contract.
- **link-4 · low** · Context value not memoised · `packages/rax/src/link/link.tsx:54`: `value={render}` passes the caller's function straight through. An app that writes `<LinkProvider render={(p) => <Link to={p.href} {...p} />}>` inside a component that re-renders often gives every link in the tree a new context value on each parent render. Harmless for a stable renderer; wrap the inline function in `useCallback` in the docs example, or note it.

### Other
- **link-5 · low** · Return types disagree · `packages/rax/src/link/link.tsx:44`: `LinkRender` returns `ReactElement`, but the `renderLink` props on ButtonLink (`button.tsx:41`), Stat (`stat.tsx:25`), Card (`card.tsx:10`) and Breadcrumbs (`breadcrumbs.tsx:9`) are typed as returning `ReactNode`. A renderer that returns `null` or a string passes the component prop type but not the context type, so the `renderLinkProp ?? contextLink` union is wider than either type. Use one return type, most likely `ReactNode`.

## indicator

Files read: packages/rax/src/indicator/index.ts, packages/rax/src/indicator/indicator.tsx, packages/rax/src/indicator/indicator.css, packages/rax/src/indicator/indicator.test.tsx, apps/docs/src/pages/indicator.tsx, packages/rax/DESIGN.md (general rules and the Indicator entry), packages/rax/src/styles/tokens.css (variable check)

**Summary:** Small, well-scoped component with correct reduced-motion and forced-colors handling and all custom properties defined. The most important problem is that falsy non-number labels (`""`, `false`) render an empty 20px pill, and translators can freeze the count text.

### Completeness
- **indicator-1 · low** · Tests skip the edge cases the code branches on · `packages/rax/src/indicator/indicator.test.tsx:1-29`: No test covers `label={0}` (documented to show "0"), an empty or `false` label, or that `children` survive when `disabled` is set. Add one assertion per case, since these are the branches at `indicator.tsx:25` and `indicator.tsx:31`.

### Accessibility
- **indicator-2 · medium** · Count is silently lost for a non-interactive child without `srLabel` · `packages/rax/src/indicator/indicator.tsx:31-33`: The mark is `aria-hidden` and there is no `srLabel`, so a screen reader user on an Avatar with `label={3}` hears nothing. Nothing warns the developer about this combination. Fix: in development, warn when `label` is set, `srLabel` is missing, and the child is not focusable, or document it more prominently at the call site.

### Browser translate
- **indicator-3 · medium** · Live count text can freeze after page translation · `packages/rax/src/indicator/indicator.tsx:31-32`: `{text}` is a bare text node inside the mark span. Chrome and Edge translation replace it with a `<font>` element, so React's later update to the count writes to the detached node and the badge keeps the old number. Fix: add `translate="no"` to the mark span (numbers and short counts need no translation). This also keeps the count out of translator output.
- **indicator-4 · low** · Translated non-numeric labels overflow the mark · `packages/rax/src/indicator/indicator.css:44`: `white-space: nowrap` with no max width and no overflow handling means a label that grows 30 to 100 percent in translation extends across the child and beyond the corner. Fix: cap the width (for example `max-width: 6ch` with `text-overflow: ellipsis`) or document that `label` is for numbers.

### Bugs
- **indicator-5 · medium** · Falsy labels render an empty pill · `packages/rax/src/indicator/indicator.tsx:31`: `text == null` is the only dot test. A `label` of `false` (common in `label={count > 0 && count}`) or `""` gives `text` values that are not `null`, so the dot class is dropped and an empty `min-width: 20px` pill with an outline still renders. Fix: normalise `label === false || label === ""` to `undefined` before the dot check.
- **indicator-6 · low** · Numeric string labels bypass `max` · `packages/rax/src/indicator/indicator.tsx:25`: `typeof label === "number"` means `label="150"` (from a query string or API) shows "150" instead of "99+". Fix: coerce with `Number(label)` when the string is all digits.
- **indicator-7 · low** · Corner offsets do not mirror in RTL · `packages/rax/src/indicator/indicator.css:55-58`: `top-end` and `bottom-end` use physical `right`, so in `dir="rtl"` the "end" mark sits on the wrong side. The `ponytail:` comment at line 54 already notes this as deliberate, so treat it as known debt, not a defect.

### Other
- **indicator-8 · low** · `disabled` hides the mark rather than disabling it (unverified against siblings) · `packages/rax/src/indicator/indicator.tsx:18`: In this library `disabled` on Button makes the control inert (it uses `aria-disabled`). Here it removes the visual and the `srLabel`. The DESIGN.md entry documents this, so it is a naming question for the maintainer, not a bug. Consider a `hidden` or `show` prop to keep `disabled` consistent.

## number-input

Files read: packages/rax/src/number-input/number-input.tsx, packages/rax/src/number-input/number-input.css, packages/rax/src/number-input/number-input.test.tsx, packages/rax/src/number-input/index.ts, apps/docs/src/pages/number-input.tsx, packages/rax/DESIGN.md (NumberInput section and general rules), packages/rax/src/styles/tokens.css (--rax-h-ctl-sm)

**Summary:** Small, sound wrapper over Base UI NumberField with ref, Field and aria wiring covered by tests. The main problem is that the step buttons carry hard-coded English accessible names with no way to override them, and the readOnly and disabled behaviour is not tested.

### Completeness
- **number-input-1 · low** · readOnly and disabled paths untested · `packages/rax/src/number-input/number-input.test.tsx:85`: The suite covers stepping, Field wiring and `controls={false}`, but nothing asserts that `readOnly` hides the steppers (CSS-only via `[data-readonly]` in number-input.css:45) or that `disabled` disables them. A regression in either would ship silently. Add one test for each.

### Accessibility
- **number-input-2 · medium** · Step buttons named by hard-coded English · `packages/rax/src/number-input/number-input.tsx:33-34`: "Increase" and "Decrease" are Base UI defaults, and the component offers no prop to change them (rest props go to the input, not the buttons). Screen-reader users in other languages hear English, and page translation does not reach aria-label. Fix: add `incrementLabel` and `decrementLabel` props, defaulting to the current strings, and pass them as `aria-label` to `NF.Increment` and `NF.Decrement`.
- **number-input-3 · low** · Step buttons are below touch target size · `packages/rax/src/number-input/number-input.tsx:24`: `rax-btn--sm rax-btn--icon` gives 32px targets (`--rax-h-ctl-sm`), and the two of them sit inside a 40px input. Unverified against DESIGN.md's touch rules; if mobile use matters, consider a larger hit area on coarse pointers.

### Browser translate
- None found beyond number-input-2 (the aria names are the only translatable strings the component hard-codes). The component has no bare text nodes beside its siblings, and the formatted value lives in the input's value attribute, which page translation does not rewrite.

### Bugs
- **number-input-4 · medium · unverified** · a caller's `onChange` reaches the input unchecked · `packages/rax/src/number-input/number-input.tsx:18,30`: `onChange` is removed from the props type, but at runtime any `onChange` passed from plain JS falls into `...rest` and is spread onto `NF.Input`. It may override or double-fire Base UI's internal change handling. Not checked against Base UI's source. Fix: omit `onChange` from `rest` explicitly, or document that it is unsupported.
- **number-input-5 · low · unverified** · readOnly relies on a Base UI data attribute · `packages/rax/src/number-input/number-input.css:45-46`: Hiding the steppers and changing padding depends on Base UI setting `data-readonly` on the root. If it does not, read-only fields keep the buttons visible and reserved padding. Confirm in Base UI's source or switch to an explicit class from `readOnly`.

### Other
- **number-input-6 · low** · Docs page fakes interaction states · `apps/docs/src/pages/number-input.tsx:24-25`: The "Hover" and "Focus" examples set `data-state` on the input, which does not drive the component's real `:hover` or `:focus-visible` styles, so the states shown may not match live behaviour. Either use the state-preview mechanism other docs pages use, or label these as static.

## menu

Files read: packages/rax/src/menu/index.ts, packages/rax/src/menu/menu.tsx, packages/rax/src/menu/menu.css, packages/rax/src/menu/menu.test.tsx, apps/docs/src/pages/menu.tsx, packages/rax/DESIGN.md (Motion rules and the Popover, Menu, Tooltip entry), packages/rax/src/link.tsx (via useLinkRender import)

**Summary:** Solid Base UI wrapper with the ARIA and keyboard work delegated correctly. The most important problem is that an item with both `href` and `onSelect` silently drops `onSelect`, and the bare label text node next to conditional siblings is exposed to browser translation.

### Completeness
- **menu-1 · medium** · `href` and `onSelect` together: `onSelect` is silently ignored · `packages/rax/src/menu/menu.tsx:48`: the ternary picks the link branch when `href` is set, so an `onSelect` passed alongside (for example a click analytics hook or a close action) never runs. Users see the link work but the caller's handler is dead. Fix: either call `it.onSelect` from the link's `onClick` too, or type `MenuItem` as a union so the two cannot be combined.
- **menu-2 · low** · No disabled state, and the docs page does not cover the richer variants · `packages/rax/src/menu/menu.tsx:16` and `apps/docs/src/pages/menu.tsx:6`: `MenuItem` has no `disabled` flag, so a caller who needs a temporarily unavailable action must omit it or fake it. The docs page shows only plain actions, so `href`, `icon`/`description`, and `current` have no visible example. Tests (`menu.test.tsx`) do not cover `href` combined with `onSelect`, or the default `align`.

### Accessibility
- **menu-3 · low** · Description merged into the accessible name · `packages/rax/src/menu/menu.tsx:43`: the description sits inside the `menuitem` element, so the accessible name becomes "Label Description" for a rich row (the test at `menu.test.tsx:98` matches with a regex, which hides this). The description should be linked with `aria-describedby` so the name stays the label and the description is read as a hint.

### Browser translate
- **menu-4 · medium** · Bare label text node beside conditional siblings · `packages/rax/src/menu/menu.tsx:42-44`: for a plain item the label is a bare text node inside a fragment whose siblings are the conditional icon `<span>` (line 42) and the conditional `Check` (line 44). Page translation replaces that text node with a `<font>` element, and when `current` or `icon` toggles while the menu is open React inserts or removes siblings around a node it no longer owns, which can throw "Failed to execute insertBefore/removeChild on Node" or leave the old label visible. Fix: wrap the label in its own `<span>`, as the rich branch already does on line 43.

### Bugs
- **menu-5 · low** · Item with neither `onSelect` nor `href` is a silent no-op · `packages/rax/src/menu/menu.tsx:50`: `MenuItem` allows both to be omitted, and the item then closes the menu and does nothing. A caller who forgets the handler gets no warning. Fix: make one of the two required in the type.

### Other
- None found.

## pagination

Files read: packages/rax/src/pagination/pagination.tsx, packages/rax/src/pagination/pagination.css, packages/rax/src/pagination/pagination.test.tsx, packages/rax/src/pagination/index.ts, apps/docs/src/pages/pagination.tsx, packages/rax/DESIGN.md (Pagination section and setup rules), packages/rax/src/button/button.tsx (disabled handling), packages/rax/src/data-table/data-table.tsx (Pagination usage)

**Summary:** Small and correct for the basic 0-based paging contract, with tests for the ends and ref/prop spreading. The main problems are focus loss when Next or Previous becomes disabled on the last or first page, a status text that is not announced, and a status span built from several adjacent text nodes that browser translation can break.

### Completeness
- **pagination-1 · medium** · No way to disable or lock the whole control · `packages/rax/src/pagination/pagination.tsx:8`: There is no `disabled` or `loading` prop. During a server fetch the caller can only stop `onPageChange` in its own handler, so the buttons still look and act enabled. Fix: accept `disabled` and pass it to both buttons, or let Button's `aria-disabled` path handle it.
- **pagination-2 · low** · Previous and Next labels are fixed English · `packages/rax/src/pagination/pagination.tsx:11`, `:13`: There are no props to change "Previous", "Next", "Page", or "of", so localised apps have no supported way to translate the control. Fix: add an optional `labels` prop with these strings and defaults.

### Accessibility
- **pagination-3 · high** · Focus is lost on the last or first page · `packages/rax/src/pagination/pagination.tsx:13`: Clicking Next on page 2 of 3 moves to the last page, where Next gets the native `disabled` attribute. The button that had focus is disabled, so browsers drop focus to the body, and keyboard users have to tab from the start again. The same happens with Previous on the first page. Fix: keep focus on the control, for example by moving focus to the status span or using `aria-disabled` with a guarded handler instead of `disabled`.
- **pagination-4 · medium** · Page changes are not announced · `packages/rax/src/pagination/pagination.tsx:12`: The "Page N of M" span has no `aria-live` or `role="status"`, so screen-reader users get no confirmation after pressing Next or Previous. Fix: add `role="status"` (or `aria-live="polite"`) to the status span.
- **pagination-5 · low** · Current page is not exposed to assistive tech · `packages/rax/src/pagination/pagination.tsx:12`: The page is shown only as text. Sighted users can read it, but there is no `aria-current` or accessible relationship between the status and the navigation. Fix: optional; `aria-label` on the nav is fine, but the status text is the only page indicator.

### Browser translate
- **pagination-6 · medium** · Status span is several adjacent text nodes that change on every click · `packages/rax/src/pagination/pagination.tsx:12`: `Page {page + 1} of {Math.max(pageCount, 1)}` renders four text nodes ("Page ", the number, " of ", the count). Browser translation replaces these with `<font>` elements, and React's later text updates on the same nodes can throw "Failed to execute removeChild/insertBefore" or leave stale numbers after a page change. Fix: build one string, for example `` {`Page ${page + 1} of ${total}`} ``, or wrap the status in a single `<span>` with one text child, and mark the numbers `translate="no"` if they must stay as digits.
- **pagination-7 · low** · Layout breaks with longer translated labels · `packages/rax/src/pagination/pagination.css:18`, `:19`: The flex row has no wrap, and the status uses `white-space: nowrap`. Translated labels 30 to 100 percent longer can push the Next button off a narrow screen, since nothing shrinks or wraps. Fix: add `flex-wrap: wrap` to `.rax-pagination` or let the status wrap.

### Bugs
- **pagination-8 · low** · Out-of-range page shows an impossible label · `packages/rax/src/pagination/pagination.tsx:12`: With `page={5}` and `pageCount={3}` the label reads "Page 6 of 3", and `page={-1}` reads "Page 0 of 3". The `Math.max(pageCount, 1)` guard covers zero, but nothing clamps `page`. Unverified whether DataTable can produce this, but it can happen with a caller that stores a stale page after a filter reduces the page count.

### Other
- **pagination-9 · low** · Docs page gives both examples the same accessible name · `apps/docs/src/pages/pagination.tsx:18`, `:19`: The `aria-label` props are on examples that show the component's default `nav` name, which the component overrides. The docs do not show that the root `aria-label` can be overridden, so readers may assume `aria-label` is fixed to "Pagination". Unverified how the docs ComponentPage renders them.
- **pagination-10 · low** · Pagination's type comment and DESIGN.md differ on the default name · `packages/rax/src/pagination/pagination.tsx:10`: The DataTable caller passes `aria-label={`${label} pagination`}`, so the hard-coded "Pagination" default is only a fallback. The component's API does not say that `aria-label` replaces the default. Fix: document it in the props comment and in DESIGN.md.

## popover

Files read: packages/rax/src/popover/popover.tsx, packages/rax/src/popover/popover.css, packages/rax/src/popover/popover.test.tsx, packages/rax/src/popover/index.ts, apps/docs/src/pages/popover.tsx, packages/rax/DESIGN.md (Popover section, shadow rule at line 115), packages/rax/src/lib/cx.ts (import only), packages/rax/src/styles/tokens.css (token check)

**Summary:** Small, thin wrapper over Base UI Popover with its CSS tokens defined and no hard-coded text, so translate-safe. The main problem is that the docs page works around a prop the component already has (`aria-label`), so the docs teach the wrong API, and the popup has no accessible name unless the caller adds one.

### Completeness
- **popover-1 · medium** · Docs page says the prop does not exist · `apps/docs/src/pages/popover.tsx:5`: The comment says "Popover has no prop for the dialog's accessible name yet", but `popover.tsx:9` declares `aria-label`. The docs set the name through a ref callback instead, and the copyable `code` string (line 13) teaches that workaround. Fix: use `<Popover aria-label="Deploy details">` in both the examples and the snippet, and delete the `name` helper.
- **popover-2 · low** · Side only, no alignment · `packages/rax/src/popover/popover.tsx:6-7`: `side` is the only placement prop and `sideOffset` is hard-coded to 6 (line 19). Menu takes `align` (DESIGN.md line 227), so a popover at the right edge of a trigger cannot align its end edge. Unverified whether this is needed; add `align` the same way as Menu if it is.
- **popover-3 · low** · No `initialFocus` in the docs · `apps/docs/src/pages/popover.tsx:11-13`: `initialFocus` is accepted and forwarded (line 20) but no example or DESIGN.md text covers it, so users cannot find it.

### Accessibility
- **popover-4 · medium** · Popup has no accessible name by default · `packages/rax/src/popover/popover.tsx:8-9,20`: `aria-label` is optional and nothing warns when it is missing. The popup is a dialog, so a screen reader announces it without a name when the caller omits it. Fix: make it required when there is no visible title, or document it in DESIGN.md.
- **popover-5 · low** · Forced-colors and the focus ring · `packages/rax/src/popover/popover.css:3,5`: the popup relies on `border` for its edge and `box-shadow` for elevation. In forced-colors mode the shadow is dropped and the border is kept, which is fine, but the `outline` used for `:focus-visible` (line 5) is set to `--rax-focus`, and forced-colors overrides it. Unverified; check the outline in forced-colors before relying on it.

### Browser translate
- **popover-6 · low** · Hard-coded string in docs snippet · `apps/docs/src/pages/popover.tsx:6,11-13`: the docs' `aria-label` value "Deploy details" and the code string are literal English that page translation may not reach. This affects only the docs site, not the library. Low risk; the component itself has no hard-coded text, so no library finding.

### Bugs
- **popover-7 · low** · Ref callback re-runs on every render · `apps/docs/src/pages/popover.tsx:6,11-12`: `name("Deploy details")` returns a new function on each render, so React calls the old ref with `null` and the new one with the element on every render. It works, but it is needless churn and goes away with `aria-label`. Fixed by popover-1.

### Other
- **popover-8 · low** · Test coverage gaps · `packages/rax/src/popover/popover.test.tsx:1-18`: the two tests cover Escape and ref/className only. Nothing tests trigger click to open, `aria-expanded` on the trigger, focus return to the trigger after close, controlled `open` with `onOpenChange`, `side`, or the `aria-label` pass-through. Add one test for the open/close/focus-return path.
- **popover-9 · low** · Naming differs from Menu · `packages/rax/src/popover/popover.tsx:14,19`: Popover uses `side` plus a fixed `sideOffset`, Select uses `sideOffset={4}`, and Menu uses `sideOffset={6}` with `align`. Offsets differ across the floating family and are not exposed. Not a bug; note it for the next pass on floating layers.

## page-header

Files read: packages/rax/src/page-header/index.ts, packages/rax/src/page-header/page-header.tsx, packages/rax/src/page-header/page-header.css, packages/rax/src/page-header/page-header.test.tsx, apps/docs/src/pages/page-header.tsx, packages/rax/DESIGN.md, packages/rax/src/breadcrumbs/breadcrumbs.tsx, packages/rax/src/styles/tokens.css

**Summary:** The component is small and matches its DESIGN.md spec (24px title, 12px icon gap, baseline-aligned actions, CSS tokens all defined). The most important problem is a bare title text node sitting beside a conditional icon element, which can crash React under browser page translation, and a hard-coded English breadcrumb landmark name that PageHeader cannot override.

### Completeness
- **page-header-1 · medium** · Docs snippet differs from live example · `apps/docs/src/pages/page-header.tsx:10-11`: the live example uses `level={2}`, a "Production" crumb and a "Logs" button, but the copyable `code` string omits `level`, the Logs button and the first crumb, and links to "/services" where the live example uses `BASE`. Readers copy a snippet that does not match the demo. Fix: derive the code string from the same JSX or align the two.
- **page-header-2 · low** · `description` is unbounded · `packages/rax/src/page-header/page-header.tsx:5,16`: DESIGN.md says `description` is "one line under the title", but the type is `ReactNode` with no clamp, so long text wraps over several lines in dense layouts. Fix: either document it as free text or clamp it in CSS.

### Accessibility
- **page-header-3 · low** · Description not programmatically linked · `packages/rax/src/page-header/page-header.tsx:16`: the `<p>` is not tied to the `<h1>` through `aria-describedby` or a labelled region, so screen reader users only encounter it by reading order. Fix: give the `<p>` an id (via `useId`) and set `aria-describedby` on the header.

### Browser translate
- **page-header-4 · medium** · Bare title text beside a conditional element · `packages/rax/src/page-header/page-header.tsx:13`: `{icon != null && <span …>}{title}` puts the title text node next to a conditionally rendered span. Translators such as Google Translate replace that text node with `<font>`. If `icon` is then added or removed, React calls `insertBefore`/`removeChild` against the detached text node, which can throw "Failed to execute insertBefore on Node". Fix: wrap `{title}` in its own `<span>`.
- **page-header-5 · medium** · Breadcrumb landmark name is hard-coded English · `packages/rax/src/page-header/page-header.tsx:11` (rendered by `packages/rax/src/breadcrumbs/breadcrumbs.tsx:16`): `aria-label="Breadcrumb"` is not translated by page translation, and PageHeader has no prop to override it because `...rest` goes to the `<header>`, not the nav. Fix: add a `breadcrumbsLabel` prop (default "Breadcrumb") and pass it through.

### Bugs
- **page-header-6 · low** · Empty breadcrumbs render an empty landmark · `packages/rax/src/page-header/page-header.tsx:11`: `breadcrumbs && …` is truthy for `[]`, so `<nav aria-label="Breadcrumb"><ol></ol></nav>` is rendered and announced as an empty navigation region. Fix: use `breadcrumbs?.length ? … : null`.
- **page-header-7 · low** · Numeric `0` in `actions` renders as text · `packages/rax/src/page-header/page-header.tsx:14`: `{actions && …}` renders the literal "0" when `actions={0}` (ReactNode allows numbers). Fix: use `actions != null && actions !== false` or a truthiness check on a boolean.

### Other
- **page-header-8 · low** · Icon API inconsistent with siblings · `packages/rax/src/page-header/page-header.tsx:5`: Panel and Stat accept `iconTone` alongside `icon`, while PageHeader's icon is always the accent colour via CSS (`page-header.css:5`). This is consistent with DESIGN.md, but it breaks the shared icon convention. Fix: add `iconTone` or document the deliberate difference.

## date-picker

Files read: packages/rax/src/date-picker/date-picker.tsx, packages/rax/src/date-picker/date-range-picker.tsx, packages/rax/src/date-picker/date-time-picker.tsx, packages/rax/src/date-picker/time-input.tsx, packages/rax/src/date-picker/plain-date.ts, packages/rax/src/date-picker/date-picker.css, packages/rax/src/date-picker/index.ts, packages/rax/src/date-picker/date-picker.test.tsx (excerpts: lines 1-60, 130-165, 280-296; test names listed), apps/docs/src/pages/date-picker.tsx, apps/docs/src/pages/date-range-picker.tsx, apps/docs/src/pages/date-time-picker.tsx, apps/docs/src/pages/time-input.tsx, packages/rax/DESIGN.md (Date and time section, lines 406-427)

**Summary:** The component set is careful about hydration, time zones and DST, and the core keyboard and popover behaviour is covered by tests. The main gaps are English-only defaults that ignore `locale` (placeholders, presets, aria-labels), selection in forced-colors mode shown by background only, and an unguarded viewport read in DateRangePicker. No high-severity problem found.

### Completeness
- **date-picker-1 · medium** · Trigger placeholder is hard-coded English and ignores `locale` · `packages/rax/src/date-picker/date-picker.tsx:130`: `placeholder ?? "Pick a date"` (same pattern at `date-range-picker.tsx:52` "Pick a range" and `date-time-picker.tsx:23` "Pick a date and time"). A de-AT user who sets `locale` but no `placeholder` still sees English, and `labels` has no key for it. Fix: add `placeholder` to `PickerLabels` or derive the default from the locale.
- **date-picker-2 · medium** · Default presets are English only · `packages/rax/src/date-picker/date-range-picker.tsx:14-20`: `DEFAULT_PRESETS` labels ("Today", "Last 7 days", "Last 30 days", "This month", "Last month") do not follow `locale`, so a German range picker lists English presets unless the caller passes `presets`. Fix: localise labels with `Intl.RelativeTimeFormat`/`DateTimeFormat` or document that presets must be localised by the caller.
- **date-picker-3 · medium** · `min`/`max` are not enforced by the posted field · `packages/rax/src/date-picker/date-picker.tsx:158`: the hidden input gets only `name`, `value` and `required`. `min`/`max` only grey out calendar days, so a value set programmatically (or left over after `min` moves) submits and passes native validation without any error. Fix: call `setCustomValidity` on the hidden input when the value is outside the bounds.
- **date-picker-4 · low** · DateTimePicker cannot clear the time · `packages/rax/src/date-picker/date-time-picker.tsx:32`: `onValueChange={(t) => { if (t) emit(...) }}` drops a cleared time. The controlled TimeInput snaps back to the old value, so the user cannot end up with a date and no time, and the field has no clear path.
- **date-picker-5 · low** · Empty trigger before hydration when no `timeZone` · `packages/rax/src/date-picker/date-time-picker.tsx:24-25`: with a value but no `timeZone` and before hydration, `text` is `""` (not null), so the trigger renders blank with `data-placeholder=""` instead of the placeholder or the raw value. The button is empty on SSR and then fills in.

### Accessibility
- **date-picker-6 · medium** · Selection state is shown only by background colour in forced-colors mode · `packages/rax/src/date-picker/date-picker.css:72-73`: `.rax-cal-selected` sets `background: var(--rax-accent)` and the range middle sets `background: var(--rax-accent-soft)`. Under `forced-colors: active` these backgrounds are dropped, so a sighted user cannot see which day is selected or the range span. Fix: add an outline or border on selected and range days, which forced colours keep.
- **date-picker-7 · medium** · Range progress is not announced · `packages/rax/src/date-picker/date-range-picker.tsx:67-70`: after the first click `setDraft` changes the selection, but no live region says "start date chosen, pick an end date". Screen reader users get no feedback until the range completes. Fix: a polite status line next to the calendar.
- **date-picker-8 · medium** · Default labels are English for every locale · `packages/rax/src/date-picker/date-picker.tsx:32`: `LABELS` ("Clear date", "Choose date", "Presets", "Time", "Month navigation") are used as accessible names (`:125`, `:136`, `date-range-picker.tsx:57`, `date-time-picker.tsx:32`). Only the `labels` prop changes them, so locale alone does not localise the names. Fix: derive defaults from `locale`, or make `labels` required when `locale` is set.
- **date-picker-9 · low** · Touch targets stay small on coarse pointers · `packages/rax/src/date-picker/date-picker.css:18-22` and `:52-53`: the clear button is 28px and the previous/next month buttons are 32px. Days are enlarged to 44px under `(pointer: coarse)` (line 48), but these controls are not. Fix: add the same coarse-pointer rule.
- **date-picker-10 · low** · Read-only trigger exposes nothing to assistive tech · `packages/rax/src/date-picker/date-picker.tsx:127`: `readOnly` only sets `data-readonly`. The trigger stays a focusable button with no `aria-readonly` (not valid on a button role), so a screen reader user hears a button that does nothing. Fix: add an accessible description such as "Read-only", or render the value as plain text.

### Browser translate
- **date-picker-11 · medium** · English aria-labels are not reached by page translation · `packages/rax/src/date-picker/date-picker.tsx:32` and its uses at `:125` and `:136`: page translators do not translate `aria-label`, so these names stay English on a translated page unless `labels` is passed. The same applies to `date-range-picker.tsx:33,57` and `date-time-picker.tsx:15,32`.
- **date-picker-12 · medium** · IANA zone name can be translated · `packages/rax/src/date-picker/date-time-picker.tsx:33`: `<span className="rax-date__zone">{timeZone}</span>` shows identifiers such as "Europe/Vienna", which page translation may alter. Fix: add `translate="no"` to the span.
- **date-picker-13 · low** · Truncated trigger text can hide the end of a translated range · `packages/rax/src/date-picker/date-picker.css:16`: `.rax-date__text` uses `white-space: nowrap` and ellipsis. A range such as "1–7 Mar 2026" translated to a longer form is cut at the end, which is the part the user needs. Fix: allow wrapping in the trigger or give the value its own line.
- **date-picker-14 · low** · Trigger text is wrapped in its own span, so translation swaps are safe · `packages/rax/src/date-picker/date-picker.tsx:130`: noted as correct, no action needed beyond the items above. (Included so the translator path is covered.)

### Bugs
- **date-picker-15 · medium** · Viewport read during render, not reactive, and mismatched on hydration · `packages/rax/src/date-picker/date-range-picker.tsx:41`: `narrow` reads `window.matchMedia` during render. It is not updated on resize or rotation until the next render. With `defaultOpen`, the server renders two months and a phone renders one, so `numberOfMonths` differs and hydration can fail (unverified: depends on whether the popover renders its children on the server). Fix: a `useSyncExternalStore` media-query hook, as the file already does for hydration.
- **date-picker-16 · medium** · Range gradients and presets ignore RTL · `packages/rax/src/date-picker/date-picker.css:75-76`: `linear-gradient(90deg, ...)` fills the right half for range start and the left half for range end. In an RTL layout the range runs the other way, so the fill sits on the wrong side. The presets border and padding at `:30` and `:43` are also physical. Fix: logical properties and `direction`-aware gradients.
- **date-picker-17 · low** · Calendar "today" computed in the server zone during render · `packages/rax/src/date-picker/date-picker.tsx:71`: `todayIn()` runs in render when `today` is not passed. With `defaultOpen` on the server, the marked day and default month can differ from the browser near midnight or across zones (unverified: depends on SSR of the popover body).

### Other
- **date-picker-18 · low** · Placeholder defaults live outside the `labels` contract · `packages/rax/src/date-picker/date-picker.tsx:31-33`: `labels` covers all non-date copy except the empty-state text, which is a separate `placeholder` prop with its own English default. The API is hard to learn, and docs state "the empty text from `placeholder`". Fix: move placeholder into `PickerLabels`.
- **date-picker-19 · low** · Docs omit the defaults that matter for translation · `apps/docs/src/pages/date-picker.tsx:20-41`, `date-range-picker.tsx:19-40`: every example passes `locale="en"` and `today`, and none shows `labels` or `presets` in another language. Readers do not see that English is the default.

## password-input

Files read: packages/rax/src/password-input/password-input.tsx, packages/rax/src/password-input/password-input.css, packages/rax/src/password-input/password-input.test.tsx, packages/rax/src/password-input/index.ts, apps/docs/src/pages/password-input.tsx, packages/rax/DESIGN.md (PasswordInput section and general rules), packages/rax/src/input/input.tsx, packages/rax/src/icon-button/icon-button.tsx, packages/rax/src/button/button.tsx, packages/rax/src/field/field.tsx, packages/rax/src/styles/tokens.css

**Summary:** The component is small and mostly sound: the native input is forwarded correctly, `type` cannot be overridden, the toggle defaults to `type="button"` so it does not submit forms, and Field wiring is tested. The main problem is that the toggle's accessible name and tooltip are hard-coded English with no prop to change them, so translated pages and non-English users get an English label.

### Completeness
- **password-input-1 · medium** · Revealed password stays visible when the input becomes disabled · `packages/rax/src/password-input/password-input.tsx:14`: `type` is `shown ? "text" : "password"` and `shown` is not reset when `disabled` turns on, so a field that is disabled while revealed keeps showing the plain-text value. Fix: when `rest.disabled` is true, use `type="password"` (or reset `shown` in an effect).
- **password-input-2 · low** · No way to remove or customise the toggle · `packages/rax/src/password-input/password-input.tsx:8`: there is no prop to hide the toggle, set a custom label, or pass a `toggleProps`-style escape hatch, so callers that need different wording must fork the component. Fix: add an optional `toggleLabels` or `hideToggle` prop only if a real use case appears.
- **password-input-3 · low** · No test for default or overridden `autoComplete` · `packages/rax/src/password-input/password-input.test.tsx:1`: the docs say `current-password` is the default and sign-up forms pass `new-password`, but no test checks either path, so a change to the spread order would go unnoticed.

### Accessibility
- **password-input-4 · low** · Toggle does not expose its pressed state · `packages/rax/src/password-input/password-input.tsx:16`: the name flips between "Show password" and "Hide password" but there is no `aria-pressed` or `aria-expanded`. Screen-reader users hear the action name, not whether the password is currently shown. Fix: either keep one fixed name ("Show password") and set `aria-pressed={shown}`, or keep the flip and document it as the intended pattern.
- **password-input-5 · low** · Toggle target is 32px tall · `packages/rax/src/password-input/password-input.tsx:15` (sized by `--rax-h-ctl-sm` at `packages/rax/src/styles/tokens.css:27`): below the 44px recommended touch target on mobile, and it sits inside the input's padding area. Unverified whether the app's touch-target rules cover icon buttons inside inputs.

### Browser translate
- **password-input-6 · high** · Toggle name and tooltip are English only and cannot be overridden · `packages/rax/src/password-input/password-input.tsx:16`: `label={shown ? "Hide password" : "Show password"}` feeds both `aria-label` and `title` (via IconButton, `packages/rax/src/icon-button/icon-button.tsx:8`). Browser page translation does not reliably translate attributes, so a German or Japanese user using Chrome or Edge hears and sees "Show password" in English. The component has no prop to supply localised text. Fix: add optional `showLabel` and `hideLabel` props (defaulting to the English strings) and document them in DESIGN.md.

### Bugs
- **password-input-7 · low** · Layout relies on implicit static position for the toggle · `packages/rax/src/password-input/password-input.css:5`: `.rax-password__toggle` sets `position: absolute; right: 4px` with no `top` or `bottom`, so vertical centring depends on the flex `align-items: center` static position. Unverified in browsers; adding `top: 50%; translate: 0 -50%` would make it explicit.

### Other
- **password-input-8 · low** · Docs example code does not match the live example · `apps/docs/src/pages/password-input.tsx:23`: the snippet uses `pw` and `setPw`, while the live `Live` component (line 7-8) uses `v` and `setV`. Minor, but users copy the snippet.
- **password-input-9 · low** · Shared CSS for a legacy IE/Edge pseudo-element · `packages/rax/src/password-input/password-input.css:4`: `::-ms-reveal` only matters for IE and legacy Edge, which are no longer supported. Consider removing it to reduce dead code.

## otp-input

Files read: packages/rax/src/otp-input/index.ts, packages/rax/src/otp-input/otp-input.tsx, packages/rax/src/otp-input/otp-input.css, packages/rax/src/otp-input/otp-input.test.tsx, apps/docs/src/pages/otp-input.tsx, packages/rax/DESIGN.md (OtpInput entry, Field entry, reduced-motion rule), packages/rax/src/field/field.tsx (referenced via test import), packages/rax/src/lib/cx.ts (referenced), packages/rax/src/styles/tokens.css (token existence check)

**Summary:** Functional for typing, paste and masking, with the Field label wiring and error marking covered by tests. The main problems are the cell naming (the first cell is unnamed without a Field label, and the "Character N of M" labels are hard-coded English) and the `id` prop being dropped when `aria-label` is set.

### Completeness
- **otp-input-1 · low** · `validationType` and `name` are documented but not typed · `packages/rax/src/otp-input/otp-input.tsx:11-22`: DESIGN.md lists `validationType` (default numeric) and `name` as props, but `OtpInputProps` declares neither and only gets them through `ComponentProps<typeof OTPField.Root>`. The numeric default is whatever Base UI does (unverified), and the docs page never shows either prop. Fix: declare them or drop them from DESIGN.md.
- **otp-input-2 · low** · Tests skip disabled, paste-complete and length changes · `packages/rax/src/otp-input/otp-input.test.tsx:50-83`: No test asserts that a disabled group rejects typing, that a pasted full code fires `onComplete`, or that changing `length` or an external `value` resets the cells. Those paths are documented (`onComplete` on paste) and untested.

### Accessibility
- **otp-input-3 · medium** · First cell has no name when unlabelled · `packages/rax/src/otp-input/otp-input.tsx:33`: Cell 0 gets `aria-label` only when `labelled` is false, which it is without a label, and Cell 0 has no `aria-labelledby` either. Cells 2 to N are named "Character N of M", so a screen reader user hears one unnamed field and then named ones. Affects anyone using OtpInput outside Field without `aria-label`. Fix: give every cell a name (for example "Digit N of M" for all) or name the group and label cell 0 through it.
- **otp-input-4 · medium** · Cell names are hard-coded English with no override · `packages/rax/src/otp-input/otp-input.tsx:33`: `Character ${i + 1} of ${length}` is fixed, with no prop or message to change it, so non-English screen reader users hear English and the text cannot be localised. Fix: accept a `getCellLabel` prop or a localisable string.
- **otp-input-5 · low** · Completion and error changes are not announced · `apps/docs/src/pages/otp-input.tsx:10`: the hint changes from "Sent to your phone" to "Code entered" on completion, and the component has no live region, so screen reader users get no feedback when the code is complete. Unverified whether Field's hint is aria-live.

### Browser translate
- None found beyond otp-input-4: the cells hold only digits and the group has no visible text. Page translation does not reach the `aria-label` strings, which is the same defect as otp-input-4.

### Bugs
- **otp-input-6 · medium** · Caller `id` is dropped when `aria-label` is set · `packages/rax/src/otp-input/otp-input.tsx:29`: when `labelled` is true, the render prop writes `id={groupId}` after the spread, overriding any `id` from `rest`. DESIGN.md says `id` goes to the first cell so Field's label points at it, and the code never sets `id` on the first cell, so a caller `id` is lost on this path (whether Base UI would have placed it on cell 0 is unverified). Fix: pass the caller `id` to cell 0 explicitly and keep `groupId` only for `aria-labelledby`.
- **otp-input-7 · low** · Empty-string label treated as a label · `packages/rax/src/otp-input/otp-input.tsx:27`: `rest["aria-label"] != null` is true for `""`, so the group is switched to a custom `div` and cell 0 is labelled by an empty-named group. Fix: test for a non-empty string.
- **otp-input-8 · low** · `data-state` demo applied inconsistently · `packages/rax/src/otp-input/otp-input.tsx:32`: with `data-state="focus"` only cell 0 gets the attribute, but with `"hover"` every cell does, so the focus demo shows a single cell rather than the group.

### Other
- **otp-input-9 · low** · Demo prop is in the public API · `packages/rax/src/otp-input/otp-input.tsx:20-21`: `"data-state"` is typed as a public prop with the comment "Demo hook for docs", so consumers can rely on it. Fix: move the demo styling to the docs page or document it as a supported state.
- **otp-input-10 · low** · Redundant callback wrapper · `packages/rax/src/otp-input/otp-input.tsx:29-30`: `(v) => onValueChange(v)` and `onComplete && ((v) => onComplete(v))` add a layer with no behaviour change, and the `onComplete &&` guard is only needed because the wrapper is created inline. Fix: pass `onValueChange` and `onComplete` directly.

## panel

Files read: packages/rax/src/panel/index.ts, packages/rax/src/panel/panel.css, packages/rax/src/panel/panel.test.tsx, packages/rax/src/panel/panel.tsx, apps/docs/src/pages/panel.tsx, packages/rax/DESIGN.md (Panel, Stat, Card and general rules), packages/rax/src/lib/cx.ts, packages/rax/src/styles/tokens.css

**Summary:** The component is small and mostly sound: spread order keeps the caller's className, ids come from useId, and the region label is correct. The main problem is that an `icon` with no title, description or actions is silently not rendered.

### Completeness
- **panel-1 · low** · Icon props missing from the docs page · `apps/docs/src/pages/panel.tsx:10`: the in-use and variants examples and the `code` string (line 25) never show `icon` or `iconTone`, although DESIGN.md documents both. Add one example with an icon and a status tone so users can find the feature.
- **panel-2 · low** · No tests for passthrough or icon-only rendering · `packages/rax/src/panel/panel.test.tsx:1`: nothing checks that `className` and other section props are merged and forwarded, that a caller's `aria-labelledby` wins, or that an icon without a title renders (it does not, see panel-4). Add one test for each.

### Accessibility
- **panel-3 · low** · Status tone carried only by colour · `packages/rax/src/panel/panel.tsx:22` and `packages/rax/src/panel/panel.css:14-17`: `iconTone="warn"` or `"danger"` is the only signal, and the icon is `aria-hidden` with no text. Unverified whether consumers pair it with a word, which DESIGN.md requires for status colour. Under forced colours the icon becomes CanvasText, so the tone is lost. Document the pairing rule on the docs page or in the prop comment.

### Browser translate
- None found.

### Bugs
- **panel-4 · medium** · Icon dropped when there is no title, description or actions · `packages/rax/src/panel/panel.tsx:17`: the header condition is `(title || description || actions)` and omits `icon`, so `<Panel icon={<Icon/>}>` with only children renders no icon at all. Add `|| icon != null` to the condition. The fix is one line and keeps the existing structure.
- **panel-5 · low** · Accent-2 icon may fall below 3:1 · `packages/rax/src/panel/panel.css:10-13`: the default `accent` tone uses the dedicated `--rax-accent-icon` token, while `accent-2` mixes its own colour with ink. Unverified whether the mix stays at 3:1 for pale second accents. Use the second accent's icon token if one exists.
- **panel-6 · low** · Overflow clip may hide inline overlays · `packages/rax/src/panel/panel.css:2`: `overflow: clip` on `.rax-panel` clips anything rendered inside the panel without a portal, such as an inline popover or a menu. Unverified for the components this library ships, since most use portals. Note the constraint in the DESIGN.md Panel entry if it matters.

### Other
- **panel-7 · low** · Heading level fixed · `packages/rax/src/panel/panel.tsx:23`: the title is always an `h2`, with no prop to change it, so a panel on a page without an h1 or in a section with a different outline gets the wrong level. Accept an optional `headingLevel` or `as` prop, or document the fixed level.

## radio

Files read: packages/rax/src/radio/index.ts, packages/rax/src/radio/radio.css, packages/rax/src/radio/radio.tsx, apps/docs/src/pages/radio.tsx, packages/rax/DESIGN.md (lines 187, 248), packages/rax/src/checkbox/checkbox.css, packages/rax/src/checkbox/checkbox.tsx, packages/rax/src/lib/use-fieldset-disabled.ts

**Summary:** Small and mostly sound: Base UI supplies the roles and keyboard handling, and the label is part of the hit area. The most important problem is that the checked state is drawn only with a background colour, so it disappears in forced-colors mode.

### Completeness
- **radio-1 · medium** · No test file · `packages/rax/src/radio/radio.tsx:15`: Checkbox has `checkbox.test.tsx` and Radio has none. Checked and unchecked state, the disabled-fieldset path (`useFieldsetDisabled`) and RadioGroup value changes are unverified by any test. Add a small test file that covers those three cases.

### Accessibility
- **radio-3 · high** · Checked dot disappears in forced colors · `packages/rax/src/radio/radio.css:4`: the checked mark is `.rax-check__dot` drawn with `background`. Forced-colors mode strips background colours, and the box's accent fill is reset as well, so a checked radio shows no indication to Windows high-contrast users. Checkbox avoids this by using an SVG glyph. Fix: add `@media (forced-colors: active) { .rax-check__dot { background: CanvasText; } }`, or use a glyph.
- **radio-4 · medium** · Error state signalled by colour alone · `packages/rax/src/radio/radio.tsx:15-19` with `packages/rax/src/checkbox/checkbox.css:13`: `aria-invalid` only changes the box border to `--rax-danger`. There is no text, icon or message, which breaks the DESIGN.md rule to pair colour with a word or glyph. The docs "Error" example (`apps/docs/src/pages/radio.tsx:18`) shows only a red border. Fix: have callers pair it with a `Field` message, or add a glyph.
- **radio-5 · medium** · Hit target is 18px when there is no label · `packages/rax/src/radio/radio.css:3` and `packages/rax/src/radio/radio.tsx:19`: the visible control is 18px, and only the label text enlarges the hit area. A label-less Radio is below the 24px WCAG 2.2 target minimum, unless the spacing exception applies (unverified). Fix: give `.rax-check__box--radio` a 24px invisible hit area, or document that `label` is required.

### Browser translate
- **radio-6 · low** · Bare label text node beside an element · `packages/rax/src/radio/radio.tsx:22`: `{label}` is a bare text node next to the `R.Root` span inside the `<label>`. If a translator wraps it in `<font>` and the caller later changes `label`, React may fail to remove or insert that node. Wrap it as `<span>{label}</span>`. Severity is unverified, because the label usually does not change while the page is shown.

### Bugs
- None found.

### Other
- **radio-2 · low** · RadioGroup has no visible group label API · `packages/rax/src/radio/radio.tsx:27-32`: TileGroup takes `label` as the group name, but RadioGroup takes only the Base UI props. Callers must pass `aria-label` by hand and nothing visible names the group, so the API is inconsistent with its sibling. Fix: add an optional `label` rendered as a legend or heading, and pass it through as `aria-labelledby`.

## separator

Files read: packages/rax/src/separator/separator.tsx, packages/rax/src/separator/separator.css, packages/rax/src/separator/separator.test.tsx, packages/rax/src/separator/index.ts, apps/docs/src/pages/separator.tsx, packages/rax/DESIGN.md (Separator section), packages/rax/src/lib/cx.ts, packages/rax/src/styles/tokens.css (grep for --rax-line)

**Summary:** Small and correct: a Base UI separator with a token-colored 1px rule. The one real problem is that the rule is drawn with `background`, which disappears in forced-colors mode, so the divider is invisible to Windows High Contrast users.

### Completeness
- **separator-1 · low** · Vertical separator only works inside a stretching flex or grid parent · `packages/rax/src/separator/separator.css:4`: `align-self: stretch` has no effect when the parent is a block container, and a `height: 0` element with a background is invisible. The docs example only shows it inside a row. Suggest documenting "use inside a flex or grid row" on the docs page (or setting an explicit `min-height` fallback).

### Accessibility
- **separator-2 · medium** · Divider disappears in forced-colors mode · `packages/rax/src/separator/separator.css:2`: forced-colors mode strips `background-color` from elements, so `.rax-separator` renders no visible line for Windows High Contrast and similar users, and sighted users lose the grouping cue. Suggest adding `@media (forced-colors: active) { .rax-separator { background: CanvasText; } }` (or a `border-color` based approach) to keep the rule visible.

### Browser translate
None found.

### Bugs
None found.

### Other
- **separator-3 · low** · Test covers only the role · `packages/rax/src/separator/separator.test.tsx:5`: nothing checks that `data-orientation`/`aria-orientation` is set for `orientation="vertical"`, so a regression in the vertical rule or the attribute wiring would pass the suite. Suggest one more assertion on the vertical case.

## progress

Files read: packages/rax/src/progress/index.ts, packages/rax/src/progress/progress.tsx, packages/rax/src/progress/progress.css, packages/rax/src/progress/progress.test.tsx, apps/docs/src/pages/progress.tsx, packages/rax/DESIGN.md (Progress section and accent-2 note), packages/rax/src/styles/tokens.css (token existence check)

**Summary:** Small and mostly sound: Base UI supplies the progressbar wiring, and all CSS custom properties used are defined in tokens.css. The most important problem is that nothing forces an accessible name, and the indeterminate value text is hard-coded English that page translation cannot reach. A `max` of 0 also produces `NaN%`.

### Completeness
- **progress-1 · medium** · No accessible name enforced · `packages/rax/src/progress/progress.tsx:14`: `label` and `aria-label` are both optional, so `<Progress value={40} />` renders a progressbar with no name. Screen reader users hear only "progress bar, 40%". Fix: make the props a union that requires either `label` or `aria-label`.
- **progress-2 · low** · Important behaviour has no test · `packages/rax/src/progress/progress.test.tsx:1`: nothing covers `max={0}`, a negative value, a `valueLabel` passed together with `value={null}`, or the reduced-motion CSS. The NaN case in progress-8 would be caught by one extra test.

### Accessibility
- **progress-3 · medium** · Progress changes are not announced · `packages/rax/src/progress/progress.tsx:21`: for upload or build progress, `aria-valuenow` changes silently, so a blind user gets no update unless they re-focus the bar. Neither the component nor the docs page offers a live-region pattern. Fix: document a polite live region for milestones (for example every 25 percent), or add an `announce` prop. Unverified whether Base UI sets any live region itself.
- **progress-4 · low** · Tone carries status by colour alone · `packages/rax/src/progress/progress.tsx:24`, `packages/rax/src/progress/progress.css:9-11`: `tone="warn"` or `"danger"` is conveyed only by fill colour. The visible value text is the only other cue, and it is absent when `valueLabel` is omitted and the bar is indeterminate. Fix: say in the docs that a status word must be supplied through `label` or `valueLabel`.

### Browser translate
- **progress-5 · medium** · Hard-coded English in aria-valuetext · `packages/rax/src/progress/progress.tsx:23`: `getAriaValueText={() => text ?? "indeterminate"}` is English with no prop to override it. Page translation does not rewrite attributes, so on a translated page the screen reader reads "indeterminate" while the rest of the page is in another language. Fix: add an `indeterminateLabel` prop, or derive the default from a translatable string.
- **progress-6 · low** · Default percent is not locale-formatted · `packages/rax/src/progress/progress.tsx:17`: `` `${Math.round(pct * 100)}%` `` always produces ASCII digits and no locale spacing. Translation tools do not localise numbers, so an Arabic or Hindi page still shows Western digits. Fix: use `Intl.NumberFormat` with `style: "percent"`, taking the locale from `document.documentElement.lang` or accepting a `locale` prop.
- **progress-7 · low** · Nowrap value can squeeze the label · `packages/rax/src/progress/progress.css:5`: `.rax-progress__value` is `white-space: nowrap`, and it has no overflow handling. A translated `valueLabel` such as "4,4 GB von 5 GB" that is 50 percent longer pushes the label to shrink or overflow the card. Fix: allow the value to wrap, or give the head `flex-wrap: wrap`.

### Bugs
- **progress-8 · medium** · `max={0}` renders NaN · `packages/rax/src/progress/progress.tsx:16-17` and `:33`: `pct = value / max` is `0/0 = NaN` when `value` is 0 and `max` is 0. `Math.min(Math.max(NaN, 0), 1)` stays NaN, so the visible text becomes "NaN%" and the fill gets `transform: scaleX(NaN)`, which the browser drops. A negative `max` gives a wrong fill as well. Fix: guard once at line 16, for example treat `max <= 0` as indeterminate or as 0 percent.
- **progress-9 · low** · Caller's aria-valuetext may be overridden silently · `packages/rax/src/progress/progress.tsx:20-23`: `{...rest}` is spread before `getAriaValueText`, so a caller's `aria-valuetext` in rest is probably ignored in favour of the computed text. Unverified, because it depends on Base UI's attribute precedence. Fix: test it, or document `valueLabel` as the only override.

### Other
- **progress-10 · low** · valueLabel silently ignored when indeterminate · `packages/rax/src/progress/progress.tsx:17` and `:26`: `valueLabel` is dropped when `value` is null, with no warning. The docs page does not say so. Fix: note it in the DESIGN.md prop description, or leave it as is with the note.
## relative-time

Files read: packages/rax/src/relative-time/index.ts, packages/rax/src/relative-time/relative-time.tsx, packages/rax/src/relative-time/relative-time.test.tsx, apps/docs/src/pages/relative-time.tsx, packages/rax/DESIGN.md (relative-time section at line 274, general rules), packages/rax/src/date-picker/plain-date.ts (for timeZone convention), packages/rax/src/lib/cx.ts (not needed, import only)

**Summary:** Small and clean, with a sound SSR-first render idea, but the absolute text is not hydration-safe across time zones, the unit rounding produces impossible strings like "60 minutes ago", and the docs page freezes its reference time at module load.

### Completeness
- **relative-time-1 · medium** · No time zone or format control · `packages/rax/src/relative-time/relative-time.tsx:27`: the absolute text and title are formatted with `Intl.DateTimeFormat(locale, ...)` and no `timeZone`, so users cannot pin the zone, unlike DateTimePicker and `plain-date.ts`, which accept `timeZone`. Add an optional `timeZone` prop and pass it through, so server and browser agree on the output.
- **relative-time-2 · low** · Untested behaviour · `packages/rax/src/relative-time/relative-time.test.tsx:53`: no test covers an invalid date (renders empty and no `dateTime`), a date that crosses the one-hour interval threshold, unmount cleanup of the timers, or the `title` override. Add one assertion per case in the existing file.

### Accessibility
- **relative-time-3 · medium** · Exact time only in `title` · `packages/rax/src/relative-time/relative-time.tsx:40`: the absolute date, which is the only exact timestamp, is exposed only as a hover tooltip. Touch users and keyboard users cannot reach it, and many screen readers read `title` inconsistently. Expose it in text, for example a visually hidden span or a disclosure, or document the limitation.

### Browser translate
- **relative-time-4 · medium** · Translated text reverts on every tick · `packages/rax/src/relative-time/relative-time.tsx:41`: the text is the only child of `<time>`, and React rewrites it with `textContent` on mount and on every 30s tick. Page translators such as Chrome or Edge wrap that text in a `<font>` element, which React removes on the next update, so the translated string flips back to English (plausible, React's single-text-child path). The relative wording also comes from `Intl` in the `locale` prop, not from the page's translated language. Wrap the text in its own `<span>` and keep `translate="no"` off the time's dateTime and title, or accept the limitation.

### Bugs
- **relative-time-5 · high** · Hydration mismatch across zones and locales · `packages/rax/src/relative-time/relative-time.tsx:27`: the absolute string on the first render uses the runtime default zone and locale (no `locale` or `timeZone` passed), so a server in UTC and a browser in another zone produce different text and a React hydration error. DESIGN.md line 274 says the first render matches, which only holds when server and browser share zone and locale. Pass the zone and locale explicitly, or render the absolute text suppressed on hydration.
- **relative-time-6 · medium** · Rounding crosses unit boundaries · `packages/rax/src/relative-time/relative-time.tsx:21`: the loop breaks before rounding, so 59.6 s renders as "60 seconds ago", 59.6 min as "60 minutes ago", 23.6 h as "24 hours ago", 29.6 days as "30 days ago", and 11.6 months as "12 months ago". Carry the value up a unit when the rounded value reaches the next step's size.
- **relative-time-7 · medium** · Docs page reference time is frozen at module load · `apps/docs/src/pages/relative-time.tsx:5`: `const now = Date.now()` runs once per bundle load, so the server and client compute different timestamps, giving the same hydration mismatch as relative-time-5 on the docs page, and the absolute dates drift from the labels in long sessions. Compute the dates inside the component or use a fixed ISO string for the example.
- **relative-time-8 · low** · Interval decided once at mount · `packages/rax/src/relative-time/relative-time.tsx:35`: a date more than an hour away at mount never gets a timer, and a date that later falls under an hour is not ticked until the parent re-renders, so the text can stay stale. Re-evaluate the threshold on each tick, or always tick at 60s.

### Other
- **relative-time-9 · low** · No styles found for `rax-time` · `packages/rax/src/relative-time/relative-time.tsx:40` (unverified): a grep of `packages/rax/src` for `rax-time` in CSS returned nothing, so the class is either unstyled or styled in a file outside the search. Confirm that the component needs no rule, or add a minimal one for the documented look.

## selection-bar

Files read: packages/rax/src/selection-bar/index.ts, packages/rax/src/selection-bar/selection-bar.css, packages/rax/src/selection-bar/selection-bar.test.tsx, packages/rax/src/selection-bar/selection-bar.tsx, apps/docs/src/pages/selection-bar.tsx, packages/rax/DESIGN.md (SelectionBar entry and general rules), packages/rax/src/button/button.tsx (className and rest handling), packages/rax/src/styles/tokens.css (token definitions)

**Summary:** Small and mostly sound: the count is a polite live region and the component renders nothing at zero. The most important problem is keyboard focus: "Clear selection" unmounts the bar, so focus drops to the document body.

### Completeness
- **selection-bar-1 · low** · Negative count renders as "-1 selected" · `packages/rax/src/selection-bar/selection-bar.tsx:39`: the guard `if (!count)` only hides the bar for 0 and NaN. Use `if (!(count > 0)) return null;` so bad input never shows a nonsensical bar.
- **selection-bar-2 · low** · Tests skip several behaviours · `packages/rax/src/selection-bar/selection-bar.test.tsx:17`: nothing covers the default label "selected", the `sticky` class, or the bar without children. Add one assertion for each; the existing file already has the render helpers.

### Accessibility
- **selection-bar-3 · high** · Focus is lost after Clear selection · `packages/rax/src/selection-bar/selection-bar.tsx:39` and `:44`: the Clear button is focused when pressed, the consumer sets count to 0, and the component returns null, removing the focused button. Keyboard and screen-reader users land on the document body and must tab from the top again. Fix: have the consumer (or the component via an optional ref or callback) move focus to a stable target such as the page heading or the list, and document it in the docs page.
- **selection-bar-4 · medium** · Live region is inserted with the bar · `packages/rax/src/selection-bar/selection-bar.tsx:42`: the `aria-live="polite"` span exists only from the first selection onward, because the whole bar mounts at that point. Many screen readers do not announce a live region that appears together with its content, so the first "3 selected" may be silent. Fix: keep an empty polite status element mounted outside the early return and fill its text when count changes.
- **selection-bar-5 · low** · The bar has no accessible grouping · `packages/rax/src/selection-bar/selection-bar.tsx:41`: the wrapper div has no role or name, so assistive tech cannot tell that the actions belong to the selection. Fix: add `role="group"` with a label derived from `label`, or accept an `aria-label` override.

### Browser translate
- **selection-bar-6 · medium** · Count and label are bare text nodes beside siblings · `packages/rax/src/selection-bar/selection-bar.tsx:42`: `{count} {label}` renders three text nodes in one span, and `count` changes. Page translation can replace the `count` text node with a `<font>` element; React then updates a detached node, so the live text goes stale, or it throws on a later removeChild or insertBefore. Also "N selected" is a sentence assembled from fragments, so languages that put the number elsewhere cannot reorder it. Fix: wrap the count in its own `<span>`, and let an app pass a full string via a formatter or a `lang`-aware template.
- **selection-bar-7 · medium** · "Clear selection" is hard-coded English with no prop · `packages/rax/src/selection-bar/selection-bar.tsx:44`: the button text and its accessible name cannot be overridden, so apps that run their own i18n or localized UI cannot supply the label, and a translated page may show English in one control beside translated neighbours. Fix: add a `clearLabel` prop with the current string as its default.

### Bugs
- None found.

### Other
- None found.

## segmented-control

Files read: packages/rax/src/segmented-control/segmented-control.tsx, packages/rax/src/segmented-control/segmented-control.css, packages/rax/src/segmented-control/segmented-control.test.tsx, packages/rax/src/segmented-control/index.ts, apps/docs/src/pages/segmented-control.tsx, packages/rax/DESIGN.md, packages/rax/src/styles/tokens.css (token existence check)

**Summary:** Small, mostly sound component built on Base UI ToggleGroup, with reduced-motion and token usage in order. The most important problem is that the selected state is shown only by background colour, which disappears in forced-colors mode, and that the group clips overflowing items with a hidden scrollbar.

### Completeness
- **segmented-control-1 · low** · No tests for icon-only item names, `className`/`ref`/rest forwarding, or disabled group · `packages/rax/src/segmented-control/segmented-control.test.tsx:1`: the two tests cover the value cycle and per-item disabled/title only. Add a test that an item with `ariaLabel` gets that accessible name and that a group-level `disabled` prop reaches the buttons.

### Accessibility
- **segmented-control-2 · high** · Selected state invisible in forced-colors mode · `packages/rax/src/segmented-control/segmented-control.css:41`: `[data-pressed]` is shown only through `background: var(--rax-surface-3)` and a colour change. In Windows High Contrast and other forced-colors modes backgrounds are removed, so sighted users cannot tell which segment is selected. Add a `@media (forced-colors: active)` rule that sets a border, outline or `forced-color-adjust` on `[data-pressed]`.
- **segmented-control-3 · medium** · Icon-only items can have no accessible name · `packages/rax/src/segmented-control/segmented-control.tsx:8`: `ariaLabel` is optional and nothing requires it when `label` is an icon, so `<Toggle>` at line 23 renders a button with no name. Make `ariaLabel` required when `label` is not a string, or fall back to `title`.

### Browser translate
- **segmented-control-4 · medium** · Hidden overflow hides translated items · `packages/rax/src/segmented-control/segmented-control.css:30`: `width: max-content` with `overflow-x: auto` and `scrollbar-width: none` means translated labels that are 30 to 100 percent longer widen the group, and on narrow screens the overflowing segments are cut off with no visible scrollbar or fade cue. Show a scrollbar or edge fade, or wrap the labels on small screens.
- **segmented-control-5 · low** · Bare label text node inside each button · `packages/rax/src/segmented-control/segmented-control.tsx:23`: `{i.label}` is a bare string child of `Toggle`. When a translator wraps that text in `<font>` and the caller later changes the label, React may fail to update the node. Wrap string labels in a `<span>`. Native `title` tooltips are also not translated by most page translators (unverified).

### Bugs
- **segmented-control-6 · medium** · RTL divider sits on the outer edge · `packages/rax/src/segmented-control/segmented-control.css:37`: `.rax-seg__item + .rax-seg__item` uses `border-left`, which is physical. In an RTL page the items reverse order, so the divider is drawn on the outer edge of each segment and the seam between segments loses its divider. Use `border-inline-start`.
- **segmented-control-7 · medium** · `multiple` prop breaks the single-value contract · `packages/rax/src/segmented-control/segmented-control.tsx:10`: the `Omit` on `ToggleGroup` props does not exclude `multiple`, so a caller passing it gets a group that can hold several pressed values. `value={[value]}` and `v[v.length - 1]` in line 19 then disagree with the selection. Omit `multiple` from the type, or pass `multiple={false}` after the spread.

### Other
- None found.

## skeleton

Files read: packages/rax/src/skeleton/index.ts, packages/rax/src/skeleton/skeleton.tsx, packages/rax/src/skeleton/skeleton.css, packages/rax/src/skeleton/skeleton.test.tsx, apps/docs/src/pages/skeleton.tsx, packages/rax/DESIGN.md (Skeleton entry, DataTable loading state), packages/rax/src/data-table/data-table.tsx (line 250), packages/rax/src/data-table/data-table.test.tsx (lines 100, 370), packages/rax/src/progress/progress.css, packages/rax/src/styles/tokens.css

**Summary:** Small and mostly sound: the component is a decorative placeholder bar with reduced-motion and forced-colors handling. The most important problem is that the `style` prop is silently overwritten when `width` is not passed, and the loading state gives screen-reader users no announcement.

### Completeness
- **skeleton-1 · medium** · `style.width` dropped when `width` is omitted · `packages/rax/src/skeleton/skeleton.tsx:7`: the line `style={{ ...style, width }}` sets `width: undefined` when the caller omits the `width` prop, which overrides a `width` given through `style`. So `<Skeleton style={{ width: "40%" }} />` renders at the CSS default width. Fix: only set width when it is defined, for example `style={width ? { ...style, width } : style}`.
- **skeleton-2 · low** · Width only accepts a string, no height or shape variant · `packages/rax/src/skeleton/skeleton.tsx:4`: `width?: string` rejects numbers (`width={120}`), and the height is fixed at 10px in `skeleton.css:2`, so block or avatar-shaped placeholders need a `style` override that then collides with issue skeleton-1. Fix: accept `number | string` and consider a `height` or `shape` prop.
- **skeleton-3 · low** · Docs page shows one usage and no props · `apps/docs/src/pages/skeleton.tsx:7-8`: the page does not list the `width` prop, the `aria-hidden` default, or the fact that a caller must add its own loading announcement.

### Accessibility
- **skeleton-4 · medium** · Loading state is invisible to assistive tech · `packages/rax/src/skeleton/skeleton.tsx:7`: every skeleton is `aria-hidden` and the component renders no text, so a screen-reader user gets no "loading" signal from a skeleton. This matters for consumers that show skeletons in place of content. Fix: document that the parent region needs `aria-busy="true"` and a visually hidden status text (or a `role="status"` label), or add an optional `label` prop that renders sr-only text.
- **skeleton-5 · low** · Forced-colors placeholder relies on opacity · `packages/rax/src/skeleton/skeleton.css:4`: in forced-colors mode the bar gets `opacity: 0.4` along with a `CanvasText` border. Opacity can reduce the border contrast under some forced palettes, so the bar may be hard to see. Unverified in a real forced-colors browser; a border without the opacity change is the safer choice.

### Browser translate
None found. The component renders an empty `span` with no text nodes, and the docs page has no translatable strings.

### Bugs
- **skeleton-6 · low** · Duplicate `rax-pulse` keyframes · `packages/rax/src/skeleton/skeleton.css:3` and `packages/rax/src/progress/progress.css:14`: both files define `@keyframes rax-pulse` with identical bodies. The last one loaded wins, so a later change to one definition silently changes the other component. Fix: keep one definition in tokens or a shared stylesheet.

### Other
- **skeleton-7 · low** · Test coverage is thin · `packages/rax/src/skeleton/skeleton.test.tsx:5-8`: the single test checks only that `width` is applied. Nothing tests that a caller's `style` or `className` survives, that `aria-hidden` is set, or that the reduced-motion and forced-colors rules apply. The `style` regression in skeleton-1 would not be caught.

## search-input

Files read: packages/rax/src/search-input/index.ts, packages/rax/src/search-input/search-input.css, packages/rax/src/search-input/search-input.test.tsx, packages/rax/src/search-input/search-input.tsx, apps/docs/src/pages/search-input.tsx, packages/rax/DESIGN.md (SearchInput and Field sections), packages/rax/src/input/input.tsx, packages/rax/src/icon-button/icon-button.tsx, packages/rax/src/spinner/spinner.tsx, packages/rax/src/styles/tokens.css

**Summary:** Small and mostly sound: the clear button, Spinner delay and Field wiring work and are tested. The main problems are that Escape ignores `readOnly` and IME composition, and that the "Clear search" name is hard-coded English with no override.

### Completeness
- **search-input-1 · low** · No uncontrolled mode · `packages/rax/src/search-input/search-input.tsx:13`: the props type omits `defaultValue`, so callers must hold the value in state even for a simple one-off search box. Either document that this is intentional in DESIGN.md or allow `defaultValue` with an internal state fallback.
- **search-input-2 · low** · Docs omit readOnly · `apps/docs/src/pages/search-input.tsx:16`: the states block shows Filled, Loading and Disabled but not ReadOnly, even though the component has a distinct read-only path (clear button hidden, see search-input-6). Add a ReadOnly example so the behaviour is visible.
- **search-input-3 · low** · Untested states · `packages/rax/src/search-input/search-input.test.tsx:13`: no test covers disabled or readOnly (clear button hidden, Escape behaviour), nor Escape during IME composition. The only disabled/readOnly guard in the code (line 30) is therefore unverified by tests.

### Accessibility
- **search-input-4 · medium** · Pending state not on the input · `packages/rax/src/search-input/search-input.tsx:19`: the spinner is a sibling `role="status"` element inside `.rax-search__lead`, not connected to the `<input>`. A screen-reader user focused in the field gets no `aria-busy` or description that a search is running, and the status node appears only after the 100ms Spinner delay, so announcement is inconsistent. Fix: set `aria-busy={loading}` on the input (or describe it while loading).

### Browser translate
- **search-input-5 · medium** · Hard-coded English "Clear search" · `packages/rax/src/search-input/search-input.tsx:31`: the label is a literal with no prop to override it. Page translators do not translate `aria-label` or `title`, so on a translated page the button stays English for screen-reader users, and the tooltip too. Fix: add an optional `clearLabel` prop (default "Clear search") and let apps pass a translated string.

### Bugs
- **search-input-6 · medium** · Escape clears read-only values · `packages/rax/src/search-input/search-input.tsx:28`: the Escape branch clears whenever `value` is non-empty, regardless of `readOnly` or `disabled`. The clear button is hidden for readOnly (line 30), so a user who cannot edit the field can still wipe its value with no visible control and no undo. Fix: add `&& !rest.readOnly && !rest.disabled` to the Escape condition, matching the button.
- **search-input-7 · medium** · Escape during IME composition clears the value · `packages/rax/src/search-input/search-input.tsx:28`: Escape cancels an in-progress IME composition (Japanese, Chinese, Korean input). The handler does not check `e.nativeEvent.isComposing`, so pressing Escape to cancel a composition also deletes the whole query. Fix: return early when `e.nativeEvent.isComposing` is true.
- **search-input-8 · low** · Ref callback recreated each render · `packages/rax/src/search-input/search-input.tsx:24`: the inline ref callback is a new function on every render, so React calls it with `null` and then with the element on each commit. This is harmless today, but a stable callback (useCallback, or useImperativeHandle) avoids the churn and any transient `null` in `input.current`.

### Other
- None found.

## rail-shell

Files read: packages/rax/src/rail-shell/rail-shell.tsx, packages/rax/src/rail-shell/rail-shell.css, packages/rax/src/rail-shell/rail-shell.test.tsx, packages/rax/src/rail-shell/index.ts, apps/docs/src/pages/rail-shell.tsx, packages/rax/DESIGN.md (RailShell section and the link provider note), packages/rax/src/styles/tokens.css (token existence check)

**Summary:** Solid layout with a working collapsible subnav and all CSS tokens defined. The main gaps are that the current page is shown only by background colour (lost in forced-colors mode), the collapse toggle changes its label while also flipping `aria-expanded`, and the English strings "Main", "Section" and the collapse labels cannot be overridden, so they stay English on a translated page.

### Completeness
- **rail-shell-1 · medium** · `subnavCollapsible` without a `subnav` does nothing useful · `packages/rax/src/rail-shell/rail-shell.tsx:93`: The collapse button renders only inside the subnav block, but `railNarrow` (line 44) does not need a subnav. An app that passes `subnavCollapsible` with `subnavCollapsed` on a page with no subnav gets a narrow rail with no button to expand it. Fix: render the rail toggle in the rail too, or make `railNarrow` require `subnav` like `narrow` does.
- **rail-shell-2 · low** · Controlled and uncontrolled switching and phone layout are untested · `packages/rax/src/rail-shell/rail-shell.test.tsx:51`: Tests cover the uncontrolled click and a fixed `subnavCollapsed`, but not a controlled prop that changes between renders, the tab-bar layout below 640px, or `railEnd` and dividers while narrow. Line 44 `controlled ?? own` switches source if the prop goes from undefined to a boolean.

### Accessibility
- **rail-shell-3 · medium** · Current page is shown only by background colour, lost in forced-colors mode · `packages/rax/src/rail-shell/rail-shell.css:33`: `.rax-rail__link[aria-current="page"]` and `.rax-subnav__link[aria-current="page"]` rely on `background: accent-soft` or `surface-2` plus weight, and the 3px bar at css:67 is a pseudo-element. Under `forced-colors: active` backgrounds are dropped and the icon accent colour is replaced, so sighted high-contrast users cannot see where they are. Fix: add a `@media (forced-colors: active)` rule that gives the current item a border or `outline` in `Highlight` (aria-current still carries the semantics).
- **rail-shell-4 · medium** · Collapse toggle changes its name and also flips `aria-expanded` · `packages/rax/src/rail-shell/rail-shell.tsx:96`: The button's label switches between "Expand navigation" and "Collapse navigation" while `aria-expanded={!narrow}` is set. Screen readers then announce a state twice, for example "Expand navigation, collapsed". Fix: keep one constant label such as "Navigation" and let `aria-expanded` carry the state.
- **rail-shell-5 · medium** · Collapsed labels reach keyboard and touch users only through a hover tooltip · `packages/rax/src/rail-shell/rail-shell.tsx:51` and `:77`: The accessible name is kept, but sighted keyboard users see icons with no text and touch users on tablets of 1024px and wider get no `title` tooltip. Fix: show a visible label on focus, or document that icon-only mode is pointer-only for labels.
- **rail-shell-6 · low** · Collapse button is 32px, below the 44px touch target · `packages/rax/src/rail-shell/rail-shell.css:46`: The `.rax-subnav__collapse` button is 32 by 32 px with no padding for touch. Fix: enlarge its hit area to 44px with a transparent pseudo-element or padding.

### Browser translate
- **rail-shell-7 · medium** · Hard-coded English aria-labels with no prop to override them · `packages/rax/src/rail-shell/rail-shell.tsx:63`, `:68` and `:96`: The rail is named "Main", the subnav falls back to "Section", and the collapse button uses "Expand navigation" and "Collapse navigation". Page translation does not translate `aria-label`, so a translated page keeps English landmark names. Fix: add a `labels` prop (main, section, expand, collapse) with English defaults.
- **rail-shell-8 · low** · Hover `title` is set on every link in the collapsed state, even where labels are visible · `packages/rax/src/rail-shell/rail-shell.tsx:51` and `:77`: `railNarrow` is not media-aware, so with a persisted collapsed state tablets (640 to 1023px) show the full labels and also a `title` tooltip repeating each one. The `title` text is also outside the translated DOM reach, so translated labels and the tooltip can disagree. Fix: only set `title` in the media range where the labels are hidden, or drop the `title` and rely on the accessible name.

### Bugs
- **rail-shell-9 · low** · Duplicate `.rax-subnav` block overrides itself · `packages/rax/src/rail-shell/rail-shell.css:96-97`: Two rules for `.rax-subnav` in the tablet query set the same properties in separate blocks. Harmless now, but a later edit to one block can be silently overridden by the other. Fix: merge them.
- **rail-shell-10 · low** · Rail label clip has no positioned container · `packages/rax/src/rail-shell/rail-shell.css:81`: `.rax-rail__link` is not `position: relative`, so the absolute 1px label is placed against the sticky `.rax-rail` rather than the item. The `clip-path` still hides it, so this is unverified as a visible bug, but the subnav equivalent at line 59 sets `position: relative` and the rail does not. Fix: add `position: relative` to `.rax-rail__link`.

### Other
- **rail-shell-11 · low** · Tablet subnav links use `white-space: nowrap` with no width cap · `packages/rax/src/rail-shell/rail-shell.css:102`: Long translated labels, which can be 30 to 100 percent longer, make the scrolling row wider. The row does scroll (`overflow-x: auto` at css:96), so this is polish only. Fix: keep it, but test a long German or Finnish label at 800px.
- **rail-shell-12 · low** · `subnavCollapsed` and `defaultSubnavCollapsed` naming vs `subnavCollapsible` · `packages/rax/src/rail-shell/rail-shell.tsx:26-30`: Three props share a prefix but mean different things (capability, controlled state, default). Consider one name for the capability and the state. Low priority, API naming only.

## select

Files read: packages/rax/src/select/select.tsx, packages/rax/src/select/select.css, packages/rax/src/select/select.test.tsx, packages/rax/src/select/index.ts, apps/docs/src/pages/select.tsx, packages/rax/DESIGN.md (general rules and the Select and MultiSelect entries)

**Summary:** Select is solid and mostly well covered by tests, and every CSS token it uses is defined in tokens.css. The most important problem is that MultiSelect accepts an `action` prop in its type but silently forwards it onto the trigger button, and an empty `items` list opens an empty popup with no message.

### Completeness
- **select-1 · medium** · Empty items list opens an empty popup · `packages/rax/src/select/select.tsx:37`: With `items={[]}` (for example while a list loads or when a filter leaves no options) the trigger opens a blank 8px popup with no text. Users cannot tell "nothing to choose" from a broken control. Suggested fix: render an `emptyText` prop (or a default "No options") as a non-option row when `items.length === 0`.
- **select-2 · low** · MultiSelect path is untested for name posting and action · `packages/rax/src/select/select.test.tsx:82`: The `name` form-posting test covers only Select, not MultiSelect, and no test covers the `action` prop (see select-5). Add one assertion each so the MultiSelect contract in DESIGN.md is checked.

### Accessibility
- **select-3 · medium** · Focus may return to the trigger over a dialog opened by `action` · `packages/rax/src/select/select.tsx:30`: The `action.onSelect` runs when the popup closes, and Base UI then returns focus to the trigger. If the app's `onSelect` opens a Dialog (the documented "Add new group" case), focus can land on the trigger behind the dialog or fight the dialog's focus trap, so keyboard and screen reader users lose their place. Unverified: not run in a browser. Suggested fix: defer `onSelect` until after the close, or set `finalFocus` on the dialog.
- None found for other accessibility areas: icons are `aria-hidden` (lines 33, 42, 49), focus uses an outline on the trigger and items, the popup is a floating layer, and selection is shown with a check glyph, not colour alone.

### Browser translate
- **select-4 · low** · Bare text node for the value · `packages/rax/src/select/select.tsx:32`, `packages/rax/src/select/select.tsx:73`: The selected label is a bare text child of `S.Value` (and a function child in MultiSelect), and it changes when the selection changes. Page translators wrap such text in `<font>`, and a later React text update can then leave stale translated text. Unverified in a real translated page. Suggested fix: wrap the label in its own `<span>` inside `S.Value`.
- No hard-coded English strings in the component: the placeholder, action label and item labels all come from props, and the chevron and check are `aria-hidden`.

### Bugs
- **select-5 · medium** · MultiSelect forwards `action` to the DOM · `packages/rax/src/select/select.tsx:68`, `packages/rax/src/select/select.tsx:72`: `MultiSelectProps` is `Omit<SelectProps, ...>`, so it accepts `action`. `MultiSelect` does not destructure it, so `action` lands in `...rest` and is spread onto `S.Trigger`, which puts an `action="[object Object]"` attribute on the button and renders no action row. Suggested fix: drop `action` from the MultiSelect type (`Omit<..., "action">`) or destructure and ignore it.
- **select-6 · low** · Sentinel value can collide with a real item · `packages/rax/src/select/select.tsx:24`: `ACTION = "\0action"` is matched in `onValueChange`, so a caller item whose value is exactly that string would run `onSelect` instead of choosing it. Very unlikely, but a Symbol-like check or a separate handler would remove the hazard.

### Other
- None found.

## spinner

Files read: packages/rax/src/spinner/spinner.tsx, packages/rax/src/spinner/spinner.css, packages/rax/src/spinner/index.ts, apps/docs/src/pages/spinner.tsx, packages/rax/DESIGN.md

**Summary:** Small and mostly correct: the delay and reduced-motion behaviour match DESIGN.md. The main gaps are that the delay and status behaviour have no test, and the status role with a fixed English label is weak for assistive tech and page translation.

### Completeness
- **spinner-1 · medium** · No test for the documented behaviour · `packages/rax/src/spinner/` (no spinner.test.tsx): DESIGN.md promises "hidden until the delay passes" and "static under reduced motion", but nothing in the folder checks either. Sibling components such as button and search-input have tests. Add a test that asserts no element before `delay` and the element after it, using fake timers.
- **spinner-2 · low** · No size or tone API · `packages/rax/src/spinner/spinner.tsx:15`: size comes only from `em` units and colour only from `currentColor`, so callers must pass `className` for any size. Button has `size` and `tone`, so this is inconsistent. Consider a `size` prop, or document the className route on the docs page.

### Accessibility
- **spinner-3 · medium** · Status role may not be announced · `packages/rax/src/spinner/spinner.tsx:15`: the span has `role="status"` and an `aria-label`, but no text content. Live regions announce text changes, not names, so a screen reader is unlikely to say "Loading" when the spinner appears. Unverified against real screen readers. Fix: render visually hidden text inside the span (for example `<span className="rax-sr-only">Loading</span>`) or keep the label on a container that is already present.

### Browser translate
- **spinner-4 · low** · Default label is hard-coded English · `packages/rax/src/spinner/spinner.tsx:15`: `aria-label="Loading"` is not translated by Chrome, Edge or Safari page translation, which only changes text nodes. The default name stays English for non-English users. Callers can override it through `aria-label`, since `rest` spreads after the default, but the docs do not show this. Add a `label` prop or document the override.

### Bugs
- **spinner-5 · low** · Stale state when delay changes to 0 · `packages/rax/src/spinner/spinner.tsx:8-10`: `shown` starts as `delay <= 0` and is only set to true by the timer. If `delay` changes from 100 to 0 while the timer is pending, the cleanup clears the timer, the effect returns early, and `shown` stays false, so the spinner never appears. Fix: `useEffect` should call `setShown(true)` when `delay <= 0`, or derive `shown` from delay.

### Other
- **spinner-6 · low** · Global keyframes name · `packages/rax/src/spinner/spinner.css:7`: `@keyframes rax-spin` is declared inside `@layer rax`, but keyframe names are not layer-scoped, so the name is global and could collide with an app's own `rax-spin`. Low risk; the `rax-` prefix makes a collision unlikely.

## slider

Files read: packages/rax/src/slider/index.ts, packages/rax/src/slider/slider.tsx, packages/rax/src/slider/slider.css, packages/rax/src/slider/slider.test.tsx, apps/docs/src/pages/slider.tsx, packages/rax/DESIGN.md (Slider section and top rules), packages/rax/src/lib/cx.ts (import only)

**Summary:** Small, correct wrapper over Base UI Slider with the right ARIA and a decent test set. Main problems: the visible value text has no `translate="no"` and the only accessible names for the thumbs are hard-coded English, and the public props expose a docs-only `data-state` hook and an unexercised `onValueCommitted` path.

### Completeness
- **slider-1 · medium** · No visible label and no way to supply a label element · `packages/rax/src/slider/slider.tsx:42`: `label` is only applied as `aria-label` on each thumb, so sighted users get no name for the control and it cannot be associated with Field's label or description. Suggested fix: accept an `aria-labelledby` or `id` path, or document that a visible caption must be rendered next to the slider.
- **slider-2 · low** · `onValueCommitted` has no test · `packages/rax/src/slider/slider.test.tsx:1`: the tests cover keyboard `onValueChange` only; the committed callback, `largeStep`, `min`/`max` clamping and `name` (hidden form input) are unexercised, so regressions would pass CI.

### Accessibility
- **slider-3 · medium** · Keyboard focus ring depends on a `:has()` selector · `packages/rax/src/slider/slider.css:12`: the outline is applied via `.rax-slider__thumb:has(:focus-visible)`, which only matches when a descendant is focused. If Base UI puts focus on the thumb element itself, no focus ring is drawn (unverified: depends on Base UI's thumb DOM, which was not inspected). Fix: `.rax-slider__thumb:focus-visible` plus the descendant case if needed.
- **slider-4 · low** · Thumb hit target is 16px · `packages/rax/src/slider/slider.css:7`: the visible thumb is 16x16, under the 24px minimum for pointer target size. The track is draggable across the whole control, which mitigates this, but a keyboard-free pointer user aiming at the thumb has little margin. Consider a larger transparent hit area on the thumb.

### Browser translate
- **slider-5 · medium** · Hard-coded English thumb names with no override · `packages/rax/src/slider/slider.tsx:42`: "Minimum" and "Maximum" are built into `aria-label` and cannot be changed by the caller. Browser page translation does not translate `aria-label`, so on a translated page range thumbs announce English words next to a translated `label`. Fix: add optional `minLabel`/`maxLabel` props.
- **slider-6 · medium** · Value text is not protected from translation · `packages/rax/src/slider/slider.tsx:46`: the `S.Value` output contains numbers with units (for example "50%" or "€20 – €80") and is not marked `translate="no"`. Translators may rewrite the currency or percent text and the range dash. Fix: add `translate="no"` to the value element.

### Bugs
- **slider-7 · low** · Thumb count is derived from the value type at render · `packages/rax/src/slider/slider.tsx:33`: `range` is computed from `value ?? defaultValue`, so switching a controlled slider between a number and a tuple re-keys thumbs without warning. Unlikely in practice; document or ignore.
- **slider-8 · low** · Range value text has no separator for long currency values · `packages/rax/src/slider/slider.css:15`: `.rax-slider__value` uses `white-space: nowrap` and `min-width: 4ch` with no overflow handling, so a long formatted range such as "€1,000,000 – €2,000,000" pushes the track narrower inside the `flex` row.

### Other
- **slider-9 · low** · Docs-only prop in the public API · `packages/rax/src/slider/slider.tsx:29`: `"data-state"?: "hover" | "focus"` is marked "Demo hook for docs" but is exported in `SliderProps`, so consumers can depend on a styling backdoor. Move the demo state to a docs-only wrapper or a `data-*` attribute set in the docs page.
- **slider-10 · low** · Docs page covers only two patterns · `apps/docs/src/pages/slider.tsx:20`: there is no example of an uncontrolled slider, a disabled range, a `largeStep` or `onValueCommitted`, even though DESIGN.md lists these props.

## sparkline

Files read: packages/rax/src/sparkline/index.ts, packages/rax/src/sparkline/sparkline.css, packages/rax/src/sparkline/sparkline.test.tsx, packages/rax/src/sparkline/sparkline.tsx, apps/docs/src/pages/sparkline.tsx, packages/rax/DESIGN.md (Sparkline section and top rules), packages/rax/src/styles/tokens.css (accent tokens)

**Summary:** Small, mostly sound SVG component with correct forced-colors handling and an accessible name via `label`. The main problem is that a non-finite value (NaN, or null coerced to NaN) in `data` corrupts the whole polyline, so the line silently fails to draw.

### Completeness
- **sparkline-1 · low** · Empty data renders an invisible box · `packages/rax/src/sparkline/sparkline.tsx:24-40`: with `data={[]}` the component returns a blank 96x24 svg that still exposes its `label` to screen readers as if there were data. There is no empty fallback or documented guidance to render nothing instead. Fix: return null when `data` is empty, or document that callers should do so.

### Accessibility
- **sparkline-3 · low** · Label can drift from the data · `packages/rax/src/sparkline/sparkline.tsx:8`: the `label` is the only text alternative for the trend and nothing ties it to `data`. The docs page hard-codes "rising from 12 to 40" in the label next to a separate `up` array (`apps/docs/src/pages/sparkline.tsx:5,12`), so the spoken summary goes stale when the data changes. Fix: document that the label must be kept in sync, or derive the first and last values in the summary from `data` (for example through an optional `summary` builder).

### Browser translate
- **sparkline-4 · low** · Label is English and is not translated · `packages/rax/src/sparkline/sparkline.tsx:31`: the text lives only in `aria-label`, which page translators (Chrome, Edge, Safari) do not translate. Translated pages therefore announce English summaries, and the component has no locale prop to supply a translated label. Fix: document this for consumers, or let callers pass a localised label; no visible text is involved, so layout is not at risk.

### Bugs
- **sparkline-5 · medium** · Non-finite values draw "NaN" into the polyline · `packages/rax/src/sparkline/sparkline.tsx:17-21` and `:26`: `Math.min`/`Math.max` return NaN if any entry is NaN, so `span` and every y value become NaN, and `toFixed(2)` writes "NaN" into the `points` attribute. For `data=[1, NaN, 3]` (a missing sample from an API) no line is drawn. Fix: drop non-finite values before computing, or split the series into segments at gaps.
- **sparkline-6 · low** · Spread into Math.min/max can throw on long series · `packages/rax/src/sparkline/sparkline.tsx:17`: `Math.min(...data)` passes every element as an argument, so an array of roughly 100k or more points throws "RangeError: Maximum call stack size exceeded" during render. Fix: compute min and max with a simple loop or `reduce`.

### Other
- **sparkline-2 · low** · Test gaps on real edge cases · `packages/rax/src/sparkline/sparkline.test.tsx:19-28`: the suite does not cover non-finite input (the bug in sparkline-5), caller `className`/`style` pass-through via `...rest`, or `area` with empty data. Fix: add one assertion for each.
- **sparkline-7 · low** · Docs snippet does not match the demo · `apps/docs/src/pages/sparkline.tsx:27`: the code sample uses `data={[12, 18, 40]}`, but the rendered series is `up` with seven points (`:5`). Fix: use `data={up}` in the snippet, or show the array that is actually rendered.

## sortable-list

Files read: packages/rax/src/sortable-list/sortable-list.tsx, packages/rax/src/sortable-list/sortable-list.css, packages/rax/src/sortable-list/sortable-list.test.tsx, packages/rax/src/sortable-list/index.ts, apps/docs/src/pages/sortable-list.tsx, packages/rax/DESIGN.md (SortableList section, DataTable reorderable note)

**Summary:** Solid keyboard and touch support with focus retention and a live region, but the component has no disabled state, its English strings (grip label, announcements, hint) cannot be overridden, and a rejected move still announces success.

### Completeness
- **sortable-list-1 · medium** · No disabled or read-only state · `packages/rax/src/sortable-list/sortable-list.tsx:21`: the props type has no `disabled`, so grips, drag and keyboard moves stay active even while a save is pending or the caller lacks permission. Fix: add a `disabled` prop that skips `draggable`, ignores key and pointer moves, and sets `disabled` on the grips.
- **sortable-list-2 · low** · Empty list renders silently · `packages/rax/src/sortable-list/sortable-list.tsx:47`: with `items=[]` it renders an empty `<ul>` and no message, so a caller has nothing to show. Fix: optional `empty` ReactNode, or document that the caller must render its own empty state.

### Accessibility
- **sortable-list-3 · medium** · Drop indicator invisible in forced-colors mode · `packages/rax/src/sortable-list/sortable-list.css:112-114`: the 2px drop line is a `::before` with `background: var(--rax-accent)`, and forced-colors mode strips backgrounds, so Windows high-contrast users dragging with a mouse or touch see no drop target. Fix: draw the line with `border-top`/`border-bottom` or an `outline`, which forced-colors keeps.

### Browser translate
- **sortable-list-4 · medium** · English strings with no override, and a sentence built from fragments · `packages/rax/src/sortable-list/sortable-list.tsx:66`, `:39`, `:99`: the grip label `Reorder ${name}`, the announcement `Moved ${name} to position ${n} of ${total}`, and the hidden hint are hard-coded English with no prop. Page translation reaches `aria-label` unevenly and the announcement is assembled from fragments, so on a translated page screen reader users hear English or a mixed-language sentence. Fix: accept `labels` or `formatMove` props with defaults, and pass the item name as a whole value.

### Bugs
- **sortable-list-5 · medium** · Focus restore and "Moved" announcement fire even when the parent ignores the move · `packages/rax/src/sortable-list/sortable-list.tsx:28-34`, `:36-41`: `move()` announces and sets `refocus.current` whether or not `onReorder` changes `items`. If the parent rejects the move, the announcement is false, and `refocus` stays set until some later `items` change, which then pulls focus onto an unrelated row's grip. Fix: clear `refocus` when the `items` identity did not change, or announce from the effect after the items actually change.
- **sortable-list-6 · low** · Mouse grip can stay armed after release · `packages/rax/src/sortable-list/sortable-list.tsx:69-71`, `:81-83`: a mouse press sets `armed` and only a `pointerup` on the same grip clears it. If the user presses, moves slightly, and releases elsewhere without starting a native drag, the row stays `draggable` and its text unselectable until another grip interaction. Fix: clear `armed` on a document-level `pointerup` or `blur`.

### Other
- **sortable-list-7 · low** · Mouse drag path has no test · `packages/rax/src/sortable-list/sortable-list.test.tsx:39-45`: the only drag test checks that `draggable` flips. The native `onDragStart`/`onDrop` path (`sortable-list.tsx:54-56`), which is the main desktop drag route, is never exercised, and touch has one test. Fix: add one test that fires `dragStart` and `drop` on rows and checks the new order.
- **sortable-list-8 · low** · Re-render on every dragover · `packages/rax/src/sortable-list/sortable-list.tsx:55`: `setOver(i)` runs on each `dragover` event (about every 50ms over a row), re-rendering the whole list even when the index has not changed. Fix: only call `setOver` when `over !== i`.

## tabs

Files read: packages/rax/src/tabs/tabs.tsx, packages/rax/src/tabs/tabs.css, packages/rax/src/tabs/tabs.test.tsx, packages/rax/src/tabs/index.ts, apps/docs/src/pages/tabs.tsx, packages/rax/DESIGN.md, packages/rax/src/styles/tokens.css

**Summary:** Small, correct Base UI wrapper with working keyboard support and documented styling. The main gaps are that the tablist cannot be named, disabled tabs are not supported, and the fixed-height tab label breaks when browser translation makes text longer.

### Completeness
- **tabs-1 · medium** · No disabled items · `packages/rax/src/tabs/tabs.tsx:5-6`: The `items` type only allows `value`, `label` and `attrs`, so a caller cannot disable one tab even though Base UI's `Tab` supports `disabled`. Add `disabled?: boolean` to the item type and pass it to `T.Tab`.
- **tabs-2 · low** · Test covers one path only · `packages/rax/src/tabs/tabs.test.tsx:16-24`: The only test checks ArrowRight and the panel text. Nothing covers click selection, a controlled `value` change from outside, Home/End, or `TabPanel` content switching back. Add one test for click and one for an external value change.

### Accessibility
- **tabs-3 · medium** · Tablist has no accessible name · `packages/rax/src/tabs/tabs.tsx:11-13`: There is no `label` prop, and a caller's `aria-label` in `rest` lands on `T.Root` (the wrapper div), not on the `role="tablist"` element. Screen-reader users hear an unnamed tab list when several tab sets are on one page. Add a `label` prop and pass it as `aria-label` on `T.List`, as the DESIGN.md SegmentedControl already does.

### Browser translate
- **tabs-4 · medium** · Fixed-height tab label overflows when translated · `packages/rax/src/tabs/tabs.css:6,14` and `tabs.tsx:10`: Each tab is a fixed `--rax-h-ctl` (40px) high with no `white-space` or overflow rule. Its width is reserved from the English `data-label` through the `::after` pseudo-element, which translators do not touch. A translated label 30 to 100 percent longer can wrap to a second line and overflow the 40px box, or push into its neighbour. Set `white-space: nowrap` on `.rax-tab` and let the reserved width come from the translated text (for example by dropping the `::after` trick) or add a max width with ellipsis.

### Bugs
- **tabs-5 · medium** · Vertical orientation is not laid out · `packages/rax/src/tabs/tabs.tsx:8,11` and `tabs.css:4`: `orientation` is accepted through `rest` on `T.Root`, but `.rax-tabs__list` is always a horizontal flex row. A caller passing `orientation="vertical"` gets `aria-orientation="vertical"` and ArrowUp/ArrowDown key handling, while the tabs stay in a row. Either remove `orientation` from the accepted props or add a column layout for vertical.
- **tabs-6 · low** · Arrow keys fire selection and side effects · `packages/rax/src/tabs/tabs.tsx:11` (`activateOnFocus`): Each arrow press changes the value and calls `onValueChange`, so a caller that loads data or logs on change does this on every key press. The docs Live example switches panels on focus, which is fine there, but it is not documented. Document this on the component, or make it a prop.

### Other
- **tabs-7 · low** · Exported item type not re-exported · `packages/rax/src/tabs/index.ts:1`: `ItemAttrs` is exported from tabs.tsx but not from index.ts, unlike `TabsProps`. Callers cannot type a shared `attrs` object without copying the type. Export it.

## sidebar-shell

Files read: packages/rax/src/sidebar-shell/index.ts, packages/rax/src/sidebar-shell/sidebar-shell.tsx, packages/rax/src/sidebar-shell/sidebar-shell.css, packages/rax/src/sidebar-shell/sidebar-shell.test.tsx, apps/docs/src/pages/sidebar-shell.tsx, packages/rax/DESIGN.md (SidebarShell paragraphs at lines 165 and 305-309), packages/rax/src/styles/tokens.css (token check)

**Summary:** Solid structure with good ARIA basics (labelled nav, aria-current, hidden icons, reduced motion). The most important problem is that below 1024px the `switcher` and `subtitle` are never rendered: the mobile drawer hides the header by CSS, so area switching is unreachable on phones and tablets.

### Completeness
- **sidebar-shell-1 · high** · `switcher` and `subtitle` unreachable below 1024px · `packages/rax/src/sidebar-shell/sidebar-shell.css:78` and `packages/rax/src/sidebar-shell/sidebar-shell.tsx:133-141`: the drawer renders `head` but `.rax-side--drawer .rax-side__head { display: none }` hides it, and the mobile top bar (non-topbar branch, line 133-137) renders only `brand`. A user on a phone who uses `switcher` (documented as the area switcher) has no way to reach it. Fix: render `switcher` and `subtitle` in the drawer (drop the `display: none`) or in the mobile bar.
- **sidebar-shell-2 · medium** · `actions` silently dropped with `topbar` · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:127-131`: DESIGN.md and the prop doc say `actions` is the right side of the mobile top bar, but the `topbar` branch renders only the menu button and `topbar`, so `actions` is never shown in that mode. No test covers it (the only `actions` test, `sidebar-shell.test.tsx:36`, uses the non-topbar branch). Fix: render `actions` in the topbar header too.
- **sidebar-shell-3 · medium** · `switcher` and `subtitle` dropped while collapsed · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:115`: when `narrow`, the head is replaced by `brandMark ?? brand` only, so a `switcher` (and `subtitle`) disappears with no warning, and the docs do not say so. Fix: render `switcher` beside the mark, or document that it is hidden.
- **sidebar-shell-4 · low** · no test for the hidden-behaviour paths · `packages/rax/src/sidebar-shell/sidebar-shell.test.tsx`: nothing covers `switcher`, `subtitle`, `topbar` with `actions`, or the mobile drawer header, which is why sidebar-shell-1 to -3 went unnoticed. Add one assertion per prop.

### Accessibility
- **sidebar-shell-5 · medium** · current page not visible in forced-colors mode · `packages/rax/src/sidebar-shell/sidebar-shell.css:39-42`: `aria-current="page"` is shown only by a background fill, a font-weight change and a `::before` accent bar. Forced-colors mode strips backgrounds and pseudo-element fills, so for Windows high-contrast users the current page looks like every other link. Fix: add `@media (forced-colors: active)` with a `border-left` or `outline` on `[aria-current="page"]`, the way `progress.css` and `bar-list.css` already do.
- **sidebar-shell-6 · low** · `aria-expanded` on buttons whose label also changes · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:75` and `:119`: the sub-page toggle is labelled "Show X pages" / "Hide X pages" and also carries `aria-expanded`, so screen readers announce the state twice and the name contradicts the state. The toggle also has no `aria-controls` pointing at its sub-list (line 80). Fix: use one stable label (e.g. "X pages") with `aria-expanded` and `aria-controls`. The collapse button at line 119 has the same double-state pattern ("Collapse sidebar" with `aria-expanded`).

### Browser translate
- **sidebar-shell-7 · medium** · hard-coded English in ARIA names with no prop to override · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:75`, `:116`, `:129`, `:134`, `:139`: "Show/Hide {label} pages", "Main", "Open navigation" and the drawer title "Navigation" are fixed strings, and page translation does not reliably reach `aria-label` or `title`, so a translated page can show a translated link list with an English "Open navigation" button and English names for the landmarks. Fix: add a `labels` prop (or a `messages` object) with defaults.
- **sidebar-shell-8 · low** · bare text node beside an icon in the group toggle · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:61`: `{g.label}<ChevronDown …/>` puts text directly in the button, so a page translator that wraps the text in `<font>` can leave React holding a stale text node when the group label changes. Wrap the label in its own `<span>`.
- **sidebar-shell-9 · low** · translated text truncated and hidden · `packages/rax/src/sidebar-shell/sidebar-shell.css:17` and `:45`: `.rax-side__subtitle` and `.rax-side__label` use `white-space: nowrap` with ellipsis at a fixed 260px width, so a text 30 to 100 percent longer loses the end of the item name, which can make similar items ("Routes planned" / "Routes past") look identical. Fix: allow wrapping for labels, or keep the ellipsis and expose the full label as `title` in the expanded state.

### Bugs
- **sidebar-shell-10 · low** · drawer navigation has its own open state · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:142`: the drawer mounts a second `<Nav>` with its own `open` and `shut` state, so a sub-page or collapsible group toggled in the desktop nav is not reflected in the drawer, and the drawer reopens with the defaults. Fix: lift the state into `SidebarShell` and pass it to both `Nav` instances.

### Other
- **sidebar-shell-11 · low** · dead class name · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:139`: `className="rax-side-drawer"` has no matching rule in `sidebar-shell.css` (only `.rax-side--drawer` exists). Remove it, or add the rule it was meant for.
- **sidebar-shell-12 · low** · naming inconsistency with the sibling pattern · `packages/rax/src/sidebar-shell/sidebar-shell.tsx:33` and `packages/rax/DESIGN.md:309`: `SidebarShell` calls its per-link renderer `renderLink`, while the docs example and DESIGN.md describe `RailShell` with `renderLink` too, but the `LinkProvider` doc (DESIGN.md:165) says `render`. Pick one name for the link-render prop across the link-providing components.

## switch

Files read: packages/rax/src/switch/index.ts, packages/rax/src/switch/switch.css, packages/rax/src/switch/switch.test.tsx, packages/rax/src/switch/switch.tsx, apps/docs/src/pages/switch.tsx, packages/rax/DESIGN.md

**Summary:** Small, sound wrapper over Base UI Switch with fieldset-disabled support and reduced-motion handling. The main problem is that a Switch rendered without `label` has no accessible name, and the checked state depends on background colour that forced-colors mode drops.

### Completeness
- **switch-1 · medium** · `readOnly` has no visual treatment · `packages/rax/src/switch/switch.css:2`: The track only styles `[data-disabled]`, so a read-only switch (if Base UI passes `readOnly` through `rest`, unverified) keeps the hover border and pointer cursor and looks editable. Add a `[data-readonly]` rule that drops the hover state and uses `cursor: default`.
- **switch-2 · low** · No tests for controlled use, `aria-invalid`, or unlabelled use · `packages/rax/src/switch/switch.test.tsx:6`: The tests cover uncontrolled click, label click and disabled fieldset. Nothing covers a controlled `checked` that the parent ignores, `defaultChecked`, or the `aria-invalid` styling that the docs page shows.

### Accessibility
- **switch-3 · high** · Switch without `label` has no accessible name · `packages/rax/src/switch/switch.tsx:8`: `label` is optional, but nothing else supplies a name. A switch with only an icon or no text is announced as an unnamed "switch" by screen readers. Fix: pass `aria-label` through when `label` is absent, or make `label` required in `SwitchProps`.
- **switch-4 · medium** · Checked state disappears in forced-colors mode · `packages/rax/src/switch/switch.css:7`: The on state is shown only by `background` on the track and `background` on the thumb. Windows High Contrast and other forced-colors modes drop these fills, so on and off look the same apart from thumb position. Fix: add a `@media (forced-colors: active)` rule that sets a visible border or thumb colour for `[data-checked]`.
- **switch-5 · low** · Track is 34×20px and does not grow on touch · `packages/rax/src/switch/switch.css:4`: The track alone is below the 24px minimum target size. The clickable label widens the target when present, but an unlabelled switch on a touch device has only the small track. DESIGN.md says coarse-pointer sizes apply to controls, and this component has none.

### Browser translate
- **switch-6 · medium** · Bare text node next to the Base UI element · `packages/rax/src/switch/switch.tsx:13`: `{label}` is a text node placed directly beside `<S.Root>` inside the `<label>`. Chrome or Edge page translation replaces that text node with a `<font>` element, and a later change to `label` can then throw "Failed to execute removeChild on Node" or leave stale text. Fix: wrap `{label}` in `<span>`.

### Bugs
- **switch-7 · low** · `style` goes to the track, `className` to the label · `packages/rax/src/switch/switch.tsx:12`: `style`, `id`, and other props from `rest` land on the `<button>` track, while `className` lands on the `<label>` root. Other components in this package put `className` and `style` on the root. A caller who writes `<Switch style={{ marginTop: 8 }} label="X" />` gets the margin on the track, not the row. Fix: destructure `style` and put it on the label, or document the split.

### Other
- **switch-8 · low** · Docs preview uses `data-state` hooks that Base UI does not set · `apps/docs/src/pages/switch.tsx:22`: The hover and focus previews rely on `data-state="hover"` and `data-state="focus"`, and `switch.css:8-9` selects them. These exist only to fake states in the docs. Base UI's own attributes (for example `data-focus-visible`, unverified) are not used, so real focus styling depends on `:focus-visible` alone. Confirm the CSS handles the real attributes, or keep the preview hooks out of the public API.
## steps

Files read: packages/rax/src/steps/steps.tsx, packages/rax/src/steps/steps.css, packages/rax/src/steps/steps.test.tsx, packages/rax/src/steps/index.ts, apps/docs/src/pages/steps.tsx, packages/rax/DESIGN.md (Steps section, setup and accent rules), packages/rax/src/styles/tokens.css (token names only)

**Summary:** Small and mostly sound: semantic `ol`, `aria-current`, and spoken status text are in place. The most important problem is that the number and status text nodes inside the markers and the `(completed)`/`(current)` span are plain DOM text that browser translate can replace, so a status change can throw in React.

### Completeness
- **steps-1 · medium** · No error or failed status · `packages/rax/src/steps/steps.tsx:6`: the `status` union is only `done | current | todo`, so a wizard step that failed validation or a failed deployment step cannot be shown. Add an `error` status with an icon and spoken text, or document that status is limited to these three.
- **steps-2 · medium** · Breakpoint promise broken for 6+ steps · `packages/rax/src/steps/steps.css:36-38`: DESIGN.md says horizontal steps stack when a step gets less than about 160px, but for more than 5 steps the rule is a fixed 960px container, so 10 steps at 960px get about 96px each and their labels wrap badly. Compute the breakpoint from the step count, or document the real limit.
- **steps-3 · low** · `children` silently dropped · `packages/rax/src/steps/steps.tsx:12-15`: `ComponentProps<"ol">` allows `children`, but the component's JSX children replace it, so a caller's children are ignored with no error. Omit `children` from the type with `Omit<..., "children">`.
- **steps-4 · low** · Test gaps · `packages/rax/src/steps/steps.test.tsx`: nothing tests the default `rax-steps--horizontal` class, an empty `items` array, or that a `todo` step has no spoken status. Only the orientation and ref case is covered.

### Accessibility
- **steps-5 · medium** · Connectors vanish in forced-colors mode · `packages/rax/src/steps/steps.css:6-7`, `steps.css:40`: connectors are 1px `background` pseudo-elements, which forced-colors mode replaces with the canvas colour. Done versus todo progress then shows only on the markers. The forced-colors block at line 40 only restores the done marker. Add `border` or a forced-colors `outline` to the connector, or a `forced-color-adjust` rule.
- **steps-6 · low** · Hard-coded English status words · `packages/rax/src/steps/steps.tsx:10` and `steps.tsx:19`: `"completed"` and `"current"` are English constants with no prop to override them, so a French or German page with a screen reader still hears English. Accept an optional `labels` prop, or use a localisable default.

### Browser translate
- **steps-7 · high** · Translated text nodes break React updates · `packages/rax/src/steps/steps.tsx:17` and `steps.tsx:19`: the marker toggles between a bare number text node and the `Check` svg, and the label sits as a bare text node beside the conditionally rendered `rax-steps__sr` span. If Chrome or Edge translate replaces those text nodes with `<font>`, a later status change makes React call `removeChild` or `insertBefore` on a detached node, which can throw "Failed to execute 'removeChild' on 'Node'" and leave stale text. Wrap the label and the number in their own `<span>` elements (unverified for digits, which translators often skip).

### Bugs
- **steps-8 · low** · Index keys · `packages/rax/src/steps/steps.tsx:16`: `key={i}` works today because Steps keeps no internal state, but a caller that reorders or inserts steps gets identity-wrong DOM. Use a stable `id` on items if one is available, or accept that the index is the contract and say so.
- **steps-9 · low** · Items type forces spreading · `packages/rax/src/steps/steps.tsx:6`: `items` is a mutable array, which is why the docs page and the tests write `[...steps]` around `as const` arrays. Type it as `readonly` to remove that friction.

### Other
- None found.

## textarea

Files read: packages/rax/src/textarea/index.ts, packages/rax/src/textarea/textarea.css, packages/rax/src/textarea/textarea.tsx, apps/docs/src/pages/textarea.tsx, packages/rax/DESIGN.md (Field, Input and Textarea sections, base rules), packages/rax/src/field/field.tsx, packages/rax/src/field/field.test.tsx, packages/rax/src/input/input.tsx, packages/rax/src/input/input.css, packages/rax/src/styles/tokens.css, packages/rax/src/styles/base.css

**Summary:** Small, correct wrapper: it forwards all native props and Field wires `aria-invalid` and `aria-describedby` onto it. The main problems are that the fixed 96px minimum height silently overrides the native `rows` prop, and the error state is shown by border colour alone when the Textarea is used outside Field. No high-severity problems found.

### Completeness
- **textarea-1 · medium** · `rows` is ignored below about 4 lines · `packages/rax/src/textarea/textarea.css:3`: `min-height: 96px` overrides the height that `rows` would give, so `<Textarea rows={2} />` renders at 96px. Callers who pass `rows` for a short field get no effect. Fix: drop the fixed min-height and set a line-based minimum, or document that `rows` only works above about 4.
- **textarea-2 · low** · No test file for Textarea · `packages/rax/src/textarea/` (no `*.test.tsx`): the Field error wiring that Textarea depends on (`aria-invalid` cloned onto the child, `aria-describedby`) is tested only with Input in `packages/rax/src/field/field.test.tsx`. A change to the textarea CSS selector `[aria-invalid="true"]` (textarea.css:12) would not be caught.

### Accessibility
- **textarea-3 · medium** · Error state is colour only when used outside Field · `packages/rax/src/textarea/textarea.css:12`: `[aria-invalid="true"]` only changes `border-color`. In forced-colors mode the browser replaces border colours with system colours, so the error outline disappears. Inside Field the hint text carries the error, but a standalone `<Textarea aria-invalid />` has no non-colour signal. Fix: add a non-colour cue such as a thicker outline or a `box-shadow` that survives forced-colors, or document that standalone use needs its own text.
- **textarea-4 · low** · Read-only state is a faint fill only · `packages/rax/src/textarea/textarea.css:10`: `:read-only` changes only the background to `--rax-surface-2`, which is close to `--rax-surface`. Users may not notice the field is not editable. Low contrast, not a hard failure.
- **textarea-5 · low** · Transitions not disabled for reduced motion · `packages/rax/src/textarea/textarea.css:5`: `border-color` and `background-color` transition over 100ms with no `prefers-reduced-motion` guard. Minor polish, since the motion is a colour fade and not movement.

### Browser translate
- None found. The component has no hard-coded strings and no text nodes of its own. Typed values in a textarea are not rewritten by page translation.

### Bugs
- None found. The `box-sizing` and `font: inherit` rules are consistent with base.css and tokens.css, and every var used (`--rax-r-ctl`, `--rax-focus`, `--rax-danger`, `--rax-ink-3`, `--rax-surface-2`, `--rax-edge`) is defined in tokens.css.

### Other
- **textarea-6 · low** · API differs from sibling Input · `packages/rax/src/textarea/textarea.tsx:4`: Input accepts `mono`, and DESIGN.md says Textarea is "styled like Input", but Textarea has no size or mono option. Callers who want a monospace notes or code field have no supported way to get one. Either add the same `mono` prop or state in DESIGN.md that Textarea is intentionally plain.

## stat

Files read: packages/rax/src/stat/stat.tsx, packages/rax/src/stat/stat.css, packages/rax/src/stat/stat.test.tsx, packages/rax/src/stat/index.ts, apps/docs/src/pages/stat.tsx, packages/rax/DESIGN.md (Stat and StatGrid section, general rules), packages/rax/src/link/link.tsx and link/index.ts (checked), packages/rax/src/styles/tokens.css (all custom properties used in stat.css confirmed defined)

**Summary:** Small, well-scoped component with the link, icon and tone paths in place and tokens all defined. The most important problems are that `tone` is conveyed by colour alone at the component level, and that the linked stat's accessible name drops the hint and tone.

### Completeness
- **stat-1 · medium** · No loading or empty placeholder · `packages/rax/src/stat/stat.tsx:13`: `value` is a required ReactNode with no `loading` prop, skeleton or `aria-busy`, so every dashboard that fetches a figure has to build its own placeholder. Add a `loading` prop that renders a static placeholder with `aria-busy` on the stat, matching the Button and Progress patterns.
- **stat-2 · low** · Documented behaviour without a test · `packages/rax/src/stat/stat.test.tsx:101`: the test title says "through renderLink or LinkProvider", but only the prop path is tested. The LinkProvider path, the non-string value branch (no generated aria-label, so the link name is the content), and a linked stat that also has a `hint` are not covered.

### Accessibility
- **stat-3 · medium** · Tone is colour only · `packages/rax/src/stat/stat.tsx:20` and `:35`: `tone="danger"` only adds a class that colours the value. DESIGN.md says to pair it with a word or icon, but the component offers no slot or sr-only text for that, and the docs example at `apps/docs/src/pages/stat.tsx:17-18` shows a bare number with `tone="danger"`. Add a visually hidden status word, or a `toneLabel` prop, so the signal reaches colour-blind and screen-reader users.
- **stat-4 · medium** · Linked name omits hint and tone · `packages/rax/src/stat/stat.tsx:32-33`: the link's accessible name is `${label}: ${value}`, which replaces the visible content. A hint such as "3 new today" and the tone meaning are lost to screen-reader users. Include the hint in the name, e.g. `aria-describedby` pointing at the hint span.
- **stat-5 · low** · Label not associated with value · `packages/rax/src/stat/stat.tsx:36-38`: the label and value are sibling divs with no programmatic link, so a screen reader reads two unrelated lines. Use `aria-labelledby` on the value (or a `<dl>`/`<dt>`/`<dd>` structure) so the label is announced with the figure.
- **stat-6 · medium** · Cell dividers vanish in forced-colors mode · `packages/rax/src/stat/stat.css:45-46` and `:76`: the cell dividers are `box-shadow`, which Windows forced-colors mode removes. A non-separate `StatGrid` then renders as one undivided block with only the outer border. Use a `border` on cells (or `outline`) so the dividers survive forced colours.

### Browser translate
- **stat-7 · medium** · Bare value text node beside a sibling · `packages/rax/src/stat/stat.tsx:38`: `{shown}{hint != null && <span …>}` leaves the string value as a bare text node in the same div as the hint span. Page translators replace that text node with a `<font>` element, so a later value update writes to a detached node and shows stale text, and toggling the hint can throw an insertBefore error. Wrap the value in its own `<span className="rax-stat__value-text">` (or move it into a span) so React owns a stable element.
- **stat-8 · low** · Translation does not reach the link's aria-label · `packages/rax/src/stat/stat.tsx:32`: page translation translates the visible text but not `aria-label`, so a translated page can announce the English "Open errors: 12" while showing the translated label. Derive the name from the visible content (`aria-labelledby` on the label span plus the value) instead of a joined English string.

### Bugs
- **stat-9 · low** · Empty value gives a trailing-colon name · `packages/rax/src/stat/stat.tsx:32`: with `value=""` the generated name is `"Label: "`, and a linked stat with an empty figure is announced with a dangling colon. Fall back to the label alone when the value is an empty string.

### Other
- **stat-10 · low** · Prop type not exported · `packages/rax/src/stat/index.ts:1`: `StatLinkProps` is part of the public `renderLink` signature but is not exported from the entry point (only `StatProps` is), so consumers cannot name the type for their own render functions. Export it alongside `StatProps`, as BarList and Breadcrumbs do for their link types.

## theme-toggle

Files read: packages/rax/src/theme-toggle/index.ts, packages/rax/src/theme-toggle/theme-toggle.tsx, packages/rax/src/theme-toggle/theme-toggle.test.tsx, apps/docs/src/pages/theme-toggle.tsx, packages/rax/DESIGN.md (lines 1-40 and the ThemeToggle/useMode section at 262, plus the data-mode rules at 66), packages/rax/src/icon-button/icon-button.tsx

**Summary:** Functionally sound and well tested for the light/dark toggle, persistence and SSR. The main problems are that the button's accessible name and tooltip are hard-coded English with no way to override them, and the module-level store ignores changes made in other tabs.

### Completeness
- **theme-toggle-1 · medium** · No way back to "system" from the toggle · `packages/rax/src/theme-toggle/theme-toggle.tsx:51`: `ThemeToggle` only flips between light and dark, so once a user clicks it the choice is pinned and the page stops following `prefers-color-scheme`. Callers who want a three-way control must build their own UI on `setMode`, and the docs page does not show this. Suggest an optional `includeSystem` mode or a documented example.

### Accessibility
- **theme-toggle-2 · low** · Label change is not announced · `packages/rax/src/theme-toggle/theme-toggle.tsx:53`: after activation the accessible name changes from "Switch to dark mode" to "Switch to light mode" while focus stays on the button. Nothing announces the new mode, so screen reader users get no confirmation that the theme changed. Suggest a visually hidden live region that reads the resolved mode, or `aria-pressed` on a two-state control.

### Browser translate
- **theme-toggle-3 · medium** · Accessible name and tooltip stay English · `packages/rax/src/theme-toggle/theme-toggle.tsx:53`: the `label` is set as both `aria-label` and `title` (via `IconButton`) and is built from the hard-coded string "Switch to ${next} mode". The `Omit<..., "label">` type means callers cannot localize it, and page translation does not reliably translate attributes, so translated pages show a Spanish or French button with an English name and tooltip. Suggest a `label` override prop, or accepting `labels={{ light, dark }}`.
- **theme-toggle-4 · medium** · Mixed text nodes in the docs readout · `apps/docs/src/pages/theme-toggle.tsx:6`: `Page mode: {mode} (resolved {resolved})` puts several dynamic and static text nodes directly in one `<span>`. When a translator replaces those text nodes, the next state update can fail with "Failed to execute removeChild/insertBefore on Node". Wrap each dynamic value in its own `<span>`. The docs page is the only file that does this, but it is the page a user will copy from.

### Bugs
- **theme-toggle-5 · medium** · Stale mode across tabs · `packages/rax/src/theme-toggle/theme-toggle.tsx:16-32`: `getMode()` caches the value in the module variable `mode` on first read, and `subscribe` never listens for the `storage` event. Changing the mode in one tab leaves other open tabs showing the old icon and label, and their `data-mode` stays stale until reload. Suggest a `window` `storage` listener for key `rax-mode` that clears the cache and calls `emit()`.
- **theme-toggle-6 · low** · Hydration flash of the wrong icon and label · `packages/rax/src/theme-toggle/theme-toggle.tsx:43`: the server snapshot is hard-coded to `"light"`, so for a user who stored `dark`, the server HTML shows a "Switch to dark mode" moon and the label and icon only correct after hydration. `modeScript` fixes the `<html>` attribute but not the button. Unverified whether this is visible on fast machines; the fix is minor.

### Other
- **theme-toggle-7 · low** · Naming mismatch · `packages/rax/src/theme-toggle/theme-toggle.tsx:41`: the component is `ThemeToggle` and the hook is `useMode`, while the stored key (`rax-mode`), the `data-mode` attribute and the `Mode` type all use "mode". Pick one term, for example `useTheme`/`theme`, or document the mapping in the component's props.

## timeline

Files read: packages/rax/src/timeline/timeline.tsx, packages/rax/src/timeline/timeline.css, packages/rax/src/timeline/timeline.test.tsx, packages/rax/src/timeline/index.ts, apps/docs/src/pages/timeline.tsx, packages/rax/DESIGN.md (Timeline section and the tone and status-glyph rules), packages/rax/src/lib/status-icon.tsx

**Summary:** Small, clean component with correct prop spreading and tokens that exist. The main problem is that the status tones (ok, warn, danger, info) are conveyed only by an aria-hidden glyph and colour, so screen reader users never hear the status.

### Completeness
- **timeline-1 · low** · No empty state · `packages/rax/src/timeline/timeline.tsx:9`: With `items={[]}` it renders a bare empty `<ol>` with no message. BarList offers an `empty` prop for the same case, so the API is inconsistent. Add an optional `empty` prop or document that the caller must handle it.

### Accessibility
- **timeline-2 · high** · Status tone is not announced · `packages/rax/src/timeline/timeline.tsx:13-15`: The marker is `aria-hidden` and the StatusIcon comment says "the word beside it names the status", but Timeline renders no status word. A screen reader user hears "Deployed, 2 min ago, v1.4.2" with no ok, warn, danger or info, while sighted users see the glyph. Fix: render a visually hidden status word per item (for example "Succeeded", "Warning") inside the title or the item.
- **timeline-3 · low** · Time is not a `<time>` element · `packages/rax/src/timeline/timeline.tsx:20`: The time is a plain span, so no machine-readable `dateTime` can be supplied and assistive tech cannot treat it as a date. Accept an optional `dateTime` or let callers pass a `<time>` node.

### Browser translate
- None found. Title, time and description are wrapped in their own spans, the header wraps with flex-wrap, and the glyphs contain no text.

### Bugs
- **timeline-4 · low** · Falsy `0` renders as stray text · `packages/rax/src/timeline/timeline.tsx:20` and `:22`: `{time && ...}` and `{description && ...}` render "0" when the value is the number 0, because `0 &&` yields a rendered 0. Use `time != null && time !== ""` (same for description), or coerce to string.
- **timeline-5 · low** · Caller icon silently replaces the status glyph · `packages/rax/src/timeline/timeline.tsx:15`: When `icon` is set, `icon ?? ...` drops the StatusIcon even for tone ok, warn, danger or info, but the tone colour still applies to the icon. The status shape is lost with no documented fallback. Either document that the icon replaces the status shape or keep the glyph as a badge.

### Other
- **timeline-6 · low** · Brittle and thin tests · `packages/rax/src/timeline/timeline.test.tsx:67`: The assertion `toHaveTextContent("Deployed2 min agov1.4.2")` depends on the concatenated text with no separators. There is no test for the neutral or accent dot rendering, for the icon combined with a tone, or for the status being spoken. The status-glyph gap in timeline-2 is therefore untested.

## tooltip

Files read: packages/rax/src/tooltip/index.ts, packages/rax/src/tooltip/tooltip.tsx, packages/rax/src/tooltip/tooltip.css, packages/rax/src/tooltip/tooltip.test.tsx, apps/docs/src/pages/tooltip.tsx, packages/rax/DESIGN.md (setup rules and the Popover, Menu, Tooltip section), packages/rax/src/popover/popover.tsx and popover/popover.css (for the shared `.rax-float` styles)

**Summary:** Small and mostly sound: it forwards ref and className and leans on Base UI for focus and ARIA. The main problems are API gaps (no controlled `open`, no `side`) and a per-instance Provider that drops the shared open delay between sibling tooltips. No high-severity problems found.

### Completeness
- **tooltip-1 · medium** · Cannot control open state · `packages/rax/src/tooltip/tooltip.tsx:5,10`: Only `defaultOpen` is accepted, so the parent cannot open or close the tooltip or observe it. Popover accepts `open` and `onOpenChange`, so this is inconsistent. Add `open` and `onOpenChange` and pass them to `T.Root`.
- **tooltip-2 · low** · Content limited to a string · `packages/rax/src/tooltip/tooltip.tsx:5`: `content: string` rules out a shortcut hint or a `<kbd>`, and forces a translated or formatted string into the prop. Widening to `ReactNode` is cheap (unverified whether any current caller needs it).
- **tooltip-3 · low** · Core behaviour untested · `packages/rax/src/tooltip/tooltip.test.tsx:4-9`: The only test renders with `defaultOpen` and checks ref and className. Nothing covers hover or focus opening, Escape closing, or the trigger's `aria-describedby`.

### Accessibility
- **tooltip-4 · low** · Link from trigger to content unverified · `packages/rax/src/tooltip/tooltip.tsx:10-14`: The popup content is only text, and the trigger's accessible name comes from the child's `label` (the docs use `IconButton label`), so the tooltip is supplementary. Whether Base UI sets `aria-describedby` on the trigger when open was not verified from this code. Check it in a test, since the tooltip is the only description some users get.

### Browser translate
- **tooltip-5 · low** · Portal content translated late · `packages/rax/src/tooltip/tooltip.tsx:12-14` (unverified): The popup is mounted into a portal on open, after the page may already have been translated. Translators may not pick up that text until the next pass. Only the caller's English `content` string is affected, and there is no `translate="no"` need in this component.

### Bugs
- **tooltip-6 · medium** · Provider per instance breaks sibling delay · `packages/rax/src/tooltip/tooltip.tsx:9`: Each `Tooltip` wraps its own `<T.Provider>`, which isolates it from its neighbours. In a toolbar of icon buttons, moving between them waits the full open delay every time instead of opening immediately. Fix: remove the Provider here and let the app place one `T.Provider` at the root, or document that.

### Other
- **tooltip-7 · medium** · No `side` prop · `packages/rax/src/tooltip/tooltip.tsx:13`: `sideOffset={6}` is hard-coded and the placement is not exposed, while Popover takes `side`. Tooltips near an edge cannot be placed on another side. Add `side` and pass it to `T.Positioner`.
- **tooltip-8 · low** · Hidden style dependency · `packages/rax/src/tooltip/tooltip.css:2` and `tooltip.tsx:13-14`: The popup relies on `.rax-float` and `.rax-float-pos`, which are defined in popover/popover.css, not in this folder. tooltip.css only sets padding and max-width. This works only if styles.css bundles both files (unverified). Import or name the shared float styles explicitly.
## tile-group

Files read: packages/rax/src/tile-group/index.ts, packages/rax/src/tile-group/tile-group.tsx, packages/rax/src/tile-group/tile-group.css, packages/rax/src/tile-group/tile-group.test.tsx, apps/docs/src/pages/tile-group.tsx, packages/rax/DESIGN.md, packages/rax/src/lib/use-fieldset-disabled.ts, packages/rax/src/styles/tokens.css

**Summary:** Solid base: radio semantics come from Base UI, labels and descriptions are wired with aria-labelledby and aria-describedby, and the fieldset-disabled and reduced-motion cases are handled. The main gaps are that the docs and tests skip `columns` and `size="sm"`, and that the small-size check icon can sit on top of a translated label.

### Completeness
- **tile-group-1 · medium** · Docs and tests skip `columns` and `size="sm"` · `apps/docs/src/pages/tile-group.tsx:17`: the docs page only shows the default size with no `columns`, and DESIGN.md documents `columns` and `size="sm"` but neither is demonstrated. The test file has no check that `columns` sets `--rax-tile-cols` or the `rax-tile-group--cols` class (`packages/rax/src/tile-group/tile-group.tsx:18`). Add one docs example per variant and a small test for the column class and variable.

### Accessibility
- **tile-group-2 · low** · Checked state under forced colors leans on dropped properties · `packages/rax/src/tile-group/tile-group.css:11`: in forced-colors mode the background, the inset box-shadow and the accent border colour are discarded, so a checked tile looks like an unchecked one apart from the check glyph. The glyph's accent background (`tile-group.css:19`) is also dropped. Unverified in a real forced-colors render. A fix would be a `@media (forced-colors: active)` rule that sets a visible border width or outline on `[data-checked]`.

### Browser translate
- **tile-group-3 · medium** · Small-size check can overlap a translated label · `packages/rax/src/tile-group/tile-group.css:23-24` with `packages/rax/src/tile-group/tile-group.tsx:35`: in `size="sm"` the 16px check is absolutely placed at the top right and reserves no space, while the label is centred in a 96px tile. A translated label that is 30 to 100 percent longer wraps and can run under the check. Reserving the corner padding only when a checked tile shows the check would fix it, but that changes the "reserves no space" choice in DESIGN.md, so it is a trade-off for the maintainer.

### Bugs
- **tile-group-4 · low** · Column maths hard-codes the gap · `packages/rax/src/tile-group/tile-group.css:3`: the `--cols` track width uses a literal `12px` that must match `gap: 12px` on `tile-group.css:2`. Changing the gap in one place silently breaks the column width. A shared `--rax-tile-gap` custom property would remove the duplication.
- **tile-group-5 · low** · `columns` is not validated · `packages/rax/src/tile-group/tile-group.tsx:18`: any truthy `columns` goes straight into the calc. A negative or fractional value makes the `grid-template-columns` declaration invalid, so the browser drops it and the grid silently falls back to plain auto-fill. Clamping to a positive integer would make this predictable.

### Other
- None found.

## toast

Files read: packages/rax/src/toast/index.ts, packages/rax/src/toast/toast.tsx, packages/rax/src/toast/toast.css, packages/rax/src/toast/toast.test.tsx, apps/docs/src/pages/toast.tsx, packages/rax/DESIGN.md, packages/rax/src/lib/status-icon.tsx, packages/rax/src/icon-button/icon-button.tsx

**Summary:** The toast core works: sticky by default, opt-in `duration` that pauses on hover and focus, and a persistent polite live region. The main problem is keyboard focus: activating Dismiss removes the focused button and leaves focus on the document body.

### Completeness
- **toast-1 · low** · Dismiss is the only close path, no programmatic close documented · `packages/rax/src/toast/toast.tsx:33`: `useToast()` returns `dismiss`, but DESIGN.md and the docs page never mention it, so callers who need to close a toast after an async step (for example after a retry succeeds) have no documented route. Document `dismiss` or leave it internal.

### Accessibility
- **toast-2 · high** · Focus is lost when a toast is dismissed · `packages/rax/src/toast/toast.tsx:48` and `:88-90`: when a keyboard user activates the Dismiss button, the button unmounts and focus falls back to `<body>`, so the next Tab starts from the top of the page. Fix: after dismissal, move focus to the next toast's Dismiss button or to the live region, or return it to the element that opened the toast.
- **toast-3 · medium** · All toasts are announced politely, including danger · `packages/rax/src/toast/toast.tsx:87`: the single `role="status" aria-live="polite"` region gives a failed deploy the same priority as "Saved". Danger toasts should use `role="alert"` (assertive) or the region should switch politeness by tone.
- **toast-4 · medium** · Dismiss button is shown even when nothing handles it · `packages/rax/src/toast/toast.tsx:48`: the close IconButton renders unconditionally, so static `<Toast>` previews (apps/docs/src/pages/toast.tsx:21-24) show a control that does nothing. Render it only when `onDismiss` is set.
- **toast-5 · low** · Fixed stack has no safe-area inset · `packages/rax/src/toast/toast.css:3`: `bottom: 16px` on phones sits under the iOS home indicator and can cover the page's bottom actions. Add `env(safe-area-inset-bottom)` to the offset.

### Browser translate
- **toast-6 · medium** · Dismiss label stays English under page translation · `packages/rax/src/toast/toast.tsx:48`: `label="Dismiss"` becomes both `aria-label` and `title` (see icon-button.tsx:8). Translators do not reliably rewrite attributes, so screen reader users on a translated page hear English, and `Toast` has no prop to override the label. Add a `dismissLabel` prop, or let the provider accept localized strings.

### Bugs
- **toast-7 · low** · SSR guard contradicts the live-region comment · `packages/rax/src/toast/toast.tsx:86`: the comment says the region is "rendered from the start", but `typeof document !== "undefined"` means the server HTML has no `role="status"` element, so it only appears after hydration. Unverified whether any announcement is lost on the first client render, but the comment and the behaviour disagree. Render the region unconditionally and portal only on the client, or fix the comment.

### Other
- **toast-8 · low** · Tone type is duplicated · `packages/rax/src/toast/toast.tsx:25`: `"info" | "ok" | "warn" | "danger"` repeats `StatusTone` from lib/status-icon.tsx (which also has `"idle"`). Derive the type from one source so the two cannot drift.
- **toast-9 · low** · Tests skip the action and dismiss-focus paths · `packages/rax/src/toast/toast.test.tsx`: no test covers a toast with `action`, the Dismiss button's focus after removal (toast-2), or the static `Toast` without `onDismiss` (toast-4). Add one assertion each.

## tracker

Files read: packages/rax/src/tracker/index.ts, packages/rax/src/tracker/tracker.tsx, packages/rax/src/tracker/tracker.css, packages/rax/src/tracker/tracker.test.tsx, apps/docs/src/pages/tracker.tsx, packages/rax/DESIGN.md (Tracker section and general rules), packages/rax/src/lib/cx (import only), packages/rax/src/styles/tokens.css (token check)

**Summary:** Small, clean component with a text summary on the row, so colour is not the only carrier of meaning. The main gaps are forced-colors mode (segments lose all colour) and the behaviour of `slots={0}`. No high-severity problems found.

### Completeness
- **tracker-1 · low** · Tests skip several behaviours · `packages/rax/src/tracker/tracker.test.tsx:1`: no test covers the `idle` tone, the default `height` of 24px, the merge of caller `className`/`style`, or `slots` combined with `onSelect`. Add one assertion per behaviour so a refactor cannot drop them silently.

### Accessibility
- **tracker-2 · medium** · Segments vanish in forced-colors mode · `packages/rax/src/tracker/tracker.css:4`: segment state is carried only by `background` (lines 4 to 8), and there is no `@media (forced-colors: active)` rule. In Windows High Contrast or similar modes every segment is the same system colour, so a user cannot see which checks failed. Sibling components (progress, bar-list, skeleton) add a `border: 1px solid CanvasText` rule; this one should do the same.
- **tracker-3 · medium** · Segment buttons may be under the 24px target size · `packages/rax/src/tracker/tracker.css:10` and `packages/rax/src/tracker/tracker.tsx:40`: with `onSelect`, every segment is a button. The width is `flex: 1 1 0` with the gap capped at 2px, so a 600-segment row gives segments only a few px wide. Touch users cannot hit most of them. Unverified against a real layout, but the arithmetic points that way. Give the button a minimum hit area, such as a padded pseudo-element, or limit `onSelect` rows to a sane segment count.
- **tracker-4 · low** · Idle and empty segments differ only by opacity · `packages/rax/src/tracker/tracker.css:9`: `--empty` is `opacity: 0.5`, and `idle` has no rule of its own, so it uses the base surface-3 background. The two read as nearly the same tone. The `idle` tone has no CSS rule of its own, which the DESIGN.md text does not mention.

### Browser translate
- **tracker-5 · medium** · Summary and tooltips are not reached by page translation · `packages/rax/src/tracker/tracker.tsx:29` and `:30`, `:40`, `:42`: the row summary is `aria-label`, and each segment's meaning is in `title`. Chrome, Edge and Safari translate text nodes, not these attributes. A translated page keeps an English summary for screen readers and English hover tooltips, even though the rest of the page is in another language. The component cannot translate these itself, so the fix is to document that `label` should be supplied in the page language and to note that it is not auto-translated. The segments hold no text nodes, so the DOM-replacement failure mode does not apply here.

### Bugs
- **tracker-6 · medium** · `slots={0}` shows every item · `packages/rax/src/tracker/tracker.tsx:25`: `slots ? items.slice(-slots) : items` treats 0 as "no limit". A caller who computes `slots` from a container width and gets 0 sees the full history, and the row overflows. Use `slots != null` (or `slots !== undefined`) instead.
- **tracker-7 · low** · Caller props can silently override the summary · `packages/rax/src/tracker/tracker.tsx:31`: `{...rest}` comes after `role` and `aria-label={label}`, so a caller who passes `aria-label` or `role` replaces the required summary and the group or img role without any warning. Probably intended as an escape hatch, but it is undocumented and it undermines the "label is required" rule. Put `{...rest}` first, or drop `aria-label` from the type.

### Other
- None found.

## tag-input

Files read: packages/rax/src/tag-input/index.ts, packages/rax/src/tag-input/tag-input.tsx, packages/rax/src/tag-input/tag-input.css, packages/rax/src/tag-input/tag-input.test.tsx, apps/docs/src/pages/tag-input.tsx, packages/rax/DESIGN.md (TagInput section, FilterChips section, general rules), packages/rax/src/lib/status-icon.tsx, packages/rax/src/styles/tokens.css (checked with grep that every `--rax-*` variable used is defined)

**Summary:** The component is in reasonable shape, with per-tag remove labels, inline errors wired through aria-describedby, and all CSS variables defined. The most important problems are that a `required` TagInput cannot submit in a native form because the tags are not in form data, and that keyboard focus is lost after a tag is removed.

### Completeness
- **tag-input-1 · high** · Native form submission and `required` are broken · `packages/rax/src/tag-input/tag-input.tsx:51`: the text input carries `name` and `required` from `rest`, but its value is only the pending `text`, and no hidden input carries the tags. A form with tags but no pending text fails native validation on `required`, and submitted form data never contains the tags. Fix: render one hidden input per tag with the caller's `name`, and move `required` validation onto the tag list (for example `setCustomValidity` when `value` is empty).
- **tag-input-2 · medium** · Duplicates are dropped silently and suggestions disagree with the dedupe rule · `packages/rax/src/tag-input/tag-input.tsx:27` and `:65`: `commit` skips a duplicate with `continue` and shows no error, while the datalist filter at line 65 uses case-sensitive `value.includes(s)`. If `api` is a tag and `API` is a suggestion, the user picks it and nothing happens, with no feedback. Fix: filter suggestions case-insensitively, or show the same "already added" message the error path uses.
- **tag-input-3 · low** · Disabled and read-only boxes still look interactive · `packages/rax/src/tag-input/tag-input.css:8`: the box keeps the hover border and `cursor: text` (line 4) when `rax-tags--off` is set, so read-only fields invite typing. Fix: scope the hover and cursor rules to `:not(.rax-tags--off)`.
- **tag-input-4 · low** · Docs page shows only the disabled state · `apps/docs/src/pages/tag-input.tsx:22`: there is no read-only, error, or `max` example, so the states that the code handles (`aria-invalid`, `Up to N tags`) are not documented visually.

### Accessibility
- **tag-input-5 · high** · Focus is lost after a tag is removed · `packages/rax/src/tag-input/tag-input.tsx:45`: the remove button is unmounted on click, and the Backspace path at line 61 removes a tag without moving focus, so keyboard focus falls back to `body`. DESIGN.md says FilterChips moves focus to the next remove button, so this component is inconsistent with its sibling. Fix: after removal, focus the next chip's remove button, or the text input if none remain.
- **tag-input-6 · medium** · Errors and tag changes are not announced · `packages/rax/src/tag-input/tag-input.tsx:66` and `:41-50`: the error `<p>` has no `role="alert"` or `aria-live`, so it is reached only through `aria-describedby` while the input has focus. Screen reader users who are not already on the field get no notice of a rejected tag, and adding or removing a tag gives no announcement. Fix: give the error `role="status"` or `aria-live="polite"`, and add a polite live region for the tag count or last change.
- **tag-input-7 · low** · Remove targets are 24px · `packages/rax/src/tag-input/tag-input.css:25`: the 24px button meets the WCAG 2.2 AA minimum but is small for touch on a dense mobile layout. Fix: enlarge the hit area with a pseudo-element if the visual size must stay at 14px.
- **tag-input-8 · low** · Transitions ignore reduced motion · `packages/rax/src/tag-input/tag-input.css:6` and `:27`: the border and background transitions run at 100ms with no `prefers-reduced-motion` guard. Fix: wrap them in a `@media (prefers-reduced-motion: no-preference)` block, or drop them.

### Browser translate
- **tag-input-9 · medium** · Hard-coded English strings that translation does not reach · `packages/rax/src/tag-input/tag-input.tsx:45` and `:28`: the remove label `Remove ${t}` and the messages `Up to N tags` and `Lowercase letters only` style are fixed English. Page translation does not translate `aria-label`, and there is no prop to override these strings, so a translated page gives screen reader users English remove labels and limit messages. Fix: add an optional `labels` prop (remove and max text) and let callers pass translated strings.
- **tag-input-10 · medium** · Tag values need `translate="no"` and a wrapper span · `packages/rax/src/tag-input/tag-input.tsx:42-44`: the user-entered tag text is a bare text node next to the sibling `<button>`, and it changes as tags are added or removed. Translators replace it with `<font>` nodes, which can leave stale text or trigger React removeChild errors. Fix: wrap `{t}` in its own `<span translate="no">`.

### Bugs
- **tag-input-11 · medium** · Text after a rejected tag is dropped on comma · `packages/rax/src/tag-input/tag-input.tsx:56`: with `validate` rejecting `bad`, typing `bad,good,typed` gives `commit(["bad","good"])`, which stops at `bad` and returns `"bad"`, so `setText("bad")` runs and `typed` disappears. Fix: keep the unprocessed remainder, for example `[rejected, ...rest].join(",")`, instead of only the last part.
- **tag-input-12 · medium** · Enter during IME composition commits a tag · `packages/rax/src/tag-input/tag-input.tsx:60`: the Enter handler does not check `e.nativeEvent.isComposing`, so pressing Enter to confirm a Japanese or Chinese candidate also adds a half-typed tag and calls `preventDefault`. Fix: return early when `e.nativeEvent.isComposing` is true.
- **tag-input-13 · low** · Duplicate React keys if values repeat · `packages/rax/src/tag-input/tag-input.tsx:42`: `key={t}` gives a React duplicate-key warning and unstable reconciliation when a caller passes the same value twice. Fix: key by `${i}:${t}`, or dedupe the input in the caller.

### Other
- **tag-input-14 · low** · Focus behaviour differs from FilterChips · `packages/rax/src/tag-input/tag-input.tsx:45`: the DESIGN.md FilterChips entry specifies focus movement after removal, and TagInput has none (see tag-input-5). Align the two so removal behaves the same everywhere.
- **tag-input-15 · low** · Important behaviour has no test · `packages/rax/src/tag-input/tag-input.test.tsx`: there are no tests for `required` or form submission, disabled and read-only behaviour, focus after removal, IME composition, or the comma-after-rejection case in tag-input-11.

