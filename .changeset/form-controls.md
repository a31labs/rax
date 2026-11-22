---
"@a31labs/rax": minor
---

Field: rows stay at the top next to a taller grid neighbour (`align-content: start`).
Field: new `FieldGroup` (fieldset + legend styled as the label, hint, error, `aria-describedby`/`aria-invalid`) and `FieldError` (the error line on its own), exported from `field` and the root.
Select: a long value truncates with an ellipsis instead of wrapping.
Select: per-item `disabled`; an item with value `""` (e.g. "Any") is selectable and shown as the value instead of the placeholder.
Checkbox, Radio, RadioGroup, Switch, TileGroup and FileDrop follow a disabled ancestor `<fieldset>` (except inside its first legend).
SegmentedControl: per-item `disabled` and `title`.
CopyField: `showLabel`, `display` (shown value, `value` is copied), `copyable={false}`; `id`, `aria-describedby` and `aria-invalid` go to the input so it works inside Field (`label` is now optional).
TileGroup: `size="sm"` for rows of small samples (96px minimum, compact padding, check reserves no space).
FileDrop: `loading` (spinner after 100ms, `aria-busy`, new files ignored).
Inline `<code>` outside CodeBlock gets a style in base.css (mono, surface-2, badge radius, at least 14px).
