---
"@a31labs/rax": patch
---

Fixes from the December 2026 review.

- Translated pages (Chrome and Edge page translation): Button with an icon no longer throws when `loading` starts; Field, FieldGroup, Badge, Alert, ChipGroup, PageHeader and Highlight no longer throw when an error, tone, icon, chip or query changes; Pagination, SelectionBar, Steps, Stat, BarList and the DataTable footer no longer keep a stale count. Text that sits beside other elements now has a `<span>` of its own, and Button always wraps its children in `.rax-btn__label`.
- `translate="no"` on Kbd, CodeBlock code, Avatar initials, mono KeyValueList values and TagInput chips.
- TagInput: `name` posts every tag (one field per tag) and `required` is met by a tag; removing a tag moves focus to the text field.
- Pagination: Previous and Next use `aria-disabled` at the ends, so they keep keyboard focus.
- RelativeTime: the server render is a UTC stamp, so hydration matches in every time zone; 59.6 minutes reads "1 hour ago", not "60 minutes ago".
- Forced colours: the Radio dot, the Switch thumb and state, and the pressed SegmentedControl item are visible.
- ESLint preset: `"Issue #123"`, `"/docs#feed"` and `href="#add"` are no longer reported as hex colours.
- Smaller: an empty-string `error` on Field shows the hint; SearchInput ignores Escape while read-only, disabled or composing; Skeleton keeps `style.width`; Progress with `max={0}` no longer renders `NaN%`; MultiSelect no longer accepts `action` (it was passed to the DOM); `rax-mcp` answers an unknown protocol version with the latest one it speaks.
- DESIGN.md: the light colour table matches `tokens.css` again.
