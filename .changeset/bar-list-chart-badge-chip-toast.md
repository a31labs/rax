---
"@a31labs/rax": minor
---

BarList: `total` sets the share base when the list is only the top N.
BarList: a `renderLink` prop for rows with `href`, which wins over LinkProvider.
BarList: `empty` (`{ title, description }`) shows an empty state when there are no items.
BarList: items take `description` (a second line in ink-2) and `action` (a control at the end of the row, outside the link).
ChartTooltipContent supports Recharts' `labelFormatter` for the heading.
Badge sizes a leading icon in neutral and accent badges to 14px.
ChipGroup: new `FilterChips` for removable active-filter chips with "Remove <label>" buttons.
Toast: opt-in `duration` (ms) auto-dismisses non-danger toasts, paused while hovered or focused.
