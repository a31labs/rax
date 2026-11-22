---
"@a31labs/rax": minor
---

DataTable: Shift-click on a row checkbox selects or clears the range from the last clicked row (client and manual mode).
DataTable: the whole checkbox cell toggles the checkbox and never follows `rowHref`.
DataTable: column `actions` (hidden header, end-aligned, never main/sortable/hideable, clicks never navigate) and `headerHidden` (visually hidden header that keeps its name).
DataTable: column `main: false` drops the first column's weight-600 emphasis.
DataTable: `getRowAttrs(row)` adds `data-*`/`aria-*` attributes per row; `data-disabled` dims the row.
DataTable and EmptyState: `empty.description` / `description` accept rich content (ReactNode).
DataTable: `state="refreshing"` keeps the current rows, dimmed and `aria-busy`, while new data loads.
DataTable: column `hideBelow` (`sm` | `md` | `lg`) hides the column under 640, 768 or 1024px.
DataTable: `manual.onLoadMore` with `hasMore` and `loadingMore` shows a "Load more" button instead of the pager.
