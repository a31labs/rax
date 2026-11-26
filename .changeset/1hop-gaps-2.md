---
"@a31labs/rax": minor
---

Panel: `collapsible` (with `open`, `defaultOpen`, `onOpenChange`) turns the head into a full-width toggle; new `badge` slot after the title and `disabled` for read-only body, actions and footer.
Alert: optional trailing `action`, e.g. a Retry button, that wraps under the text on narrow widths.
CopyButton (`@a31labs/rax/copy-button`): a new inline copy button for table cells and values, icon-only or with a label, with a "Copied" confirmation and a fallback for blocked clipboards.
DataTable: in `manual` mode `sort` and `onSortChange` are optional (no sortable columns without `onSortChange`), and the load-more form no longer needs `total` (the footer then counts the loaded rows).
