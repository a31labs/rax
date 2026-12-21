---
"@a31labs/rax": patch
---

Intl formatters are shared instead of created on every render: RelativeTime, DataTable, Pagination, SelectionBar, BarList and the date pickers format the same output, but a table of 1,000 RelativeTime cells re-renders about 50x faster in formatting.
