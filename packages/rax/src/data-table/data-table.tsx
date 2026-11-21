import {
  type ColumnDef,
  type Row as TRow,
  type RowData,
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ChevronUp } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import { Alert } from "../alert";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { EmptyState } from "../empty-state";
import { cx } from "../lib/cx";
import { Pagination } from "../pagination";
import { Panel, type PanelProps } from "../panel";
import { Skeleton } from "../skeleton";

export type Column<Row> = {
  id: string; header: string;
  cell: (row: Row) => ReactNode;
  sortValue?: (row: Row) => string | number | null | undefined; // presence = sortable
  numeric?: boolean;                                              // right-aligned, tabular
  subtitle?: (row: Row) => ReactNode;                             // first column only, inline
};

export type DataTableProps<Row> = {
  rows: Row[]; columns: Column<Row>[]; getRowId: (row: Row) => string;
  state?: "ready" | "loading" | "error"; error?: string; onRetry?: () => void;
  empty?: { title: string; description?: string; action?: ReactNode };
  /** Adds row checkboxes. Select-all acts on every row matching the filter, across pages; in manual mode, on the current page only. */
  selectable?: boolean; selected?: Set<string>; onSelectedChange?: (s: Set<string>) => void;
  /** Filters rows in the browser. The default filter searches columns that have a `sortValue`. Ignored in manual mode: the app owns filtering (e.g. via FilterBar). */
  globalFilter?: string; filterFn?: (row: Row, query: string) => boolean;
  pageSize?: number;            // default 25
  columnRules?: boolean;        // default false
  density?: "default" | "compact";
  /** Server-driven data: `rows` render as given; sorting, filtering and paging are only reported. `page` is 0-based. */
  manual?: {
    sort: { id: string; desc: boolean } | null; onSortChange: (s: { id: string; desc: boolean } | null) => void;
    page: number; pageCount: number; onPageChange: (p: number) => void; total: number;
  };
  label: string;                // accessible table name
} & Omit<PanelProps, "children" | "footer" | "flush">;

const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

type Value = string | number | undefined;
// Ascending comparator for present values. Empty values never reach it: the column's
// `sortUndefined: "last"` is applied before the table reverses the result for descending,
// so a comparator alone cannot keep empties last in both directions.
const compare = (a: Value, b: Value) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });
const isEmpty = (v: unknown) => v == null || v === "" || v === false;
const NO_SELECTION = new Set<string>();

export function DataTable<Row extends RowData>({
  rows, columns, getRowId, state = "ready", error, onRetry, empty, selectable, selected = NO_SELECTION, onSelectedChange,
  globalFilter = "", filterFn, pageSize = 25, columnRules = false, density, manual, label, className, ...rest
}: DataTableProps<Row>) {
  const defs = useMemo<ColumnDef<typeof features, Row>[]>(() => columns.map((c) => ({
    id: c.id,
    header: c.header,
    // null → undefined so the sorter's empty handling sees every missing value
    accessorFn: (r: Row) => c.sortValue?.(r) ?? undefined,
    enableSorting: !!c.sortValue,
    sortUndefined: "last",
    sortDescFirst: false,
    sortFn: (a: TRow<typeof features, Row>, b: TRow<typeof features, Row>, id: string) => compare(a.getValue<Value>(id), b.getValue<Value>(id)),
  })), [columns]);

  const match = useMemo(() => filterFn ?? ((row: Row, q: string) => {
    const needle = q.toLowerCase();
    return columns.some((c) => String(c.sortValue?.(row) ?? "").toLowerCase().includes(needle));
  }), [filterFn, columns]);

  const table = useTable({
    features, data: rows, columns: defs, getRowId: (r: Row) => getRowId(r),
    enableSortingRemoval: false,
    initialState: { pagination: { pageIndex: 0, pageSize } },
    ...(manual && { manualSorting: true, manualFiltering: true, manualPagination: true }),
    state: { globalFilter, ...(manual && { sorting: manual.sort ? [manual.sort] : [] }) },
    ...(manual && { onSortingChange: (u: unknown) => {
      const cur = manual.sort ? [manual.sort] : [];
      const next = (typeof u === "function" ? u(cur) : u) as typeof cur;
      manual.onSortChange(next[0] ?? null);
    } }),
    onGlobalFilterChange: () => {}, // owned by the app
    // run the filter once per row: only the first column takes part
    getColumnCanGlobalFilter: (col) => col.id === columns[0]?.id,
    globalFilterFn: (row: TRow<typeof features, Row>, _id: string, q: string) => match(row.original, q),
  });

  const visible = manual ? table.getRowModel().rows : table.getFilteredRowModel().rows;
  const pageRows = table.getRowModel().rows;
  const visibleIds = visible.map((r) => r.id);
  const visibleSelected = visibleIds.filter((id) => selected.has(id)).length;
  // manual: selections on other server pages count too
  const selectedCount = manual ? selected.size : rows.filter((r) => selected.has(getRowId(r))).length;
  const hidden = manual ? 0 : selectedCount - visibleSelected;
  const allVisible = visibleIds.length > 0 && visibleSelected === visibleIds.length;
  const colSpan = columns.length + (selectable ? 1 : 0);

  const toggleAll = () => {
    const next = new Set(selected);
    for (const id of visibleIds) {
      if (allVisible) next.delete(id); else next.add(id);
    }
    onSelectedChange?.(next);
  };
  const toggle = (id: string, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(id); else next.delete(id);
    onSelectedChange?.(next);
  };

  const ready = state === "ready";
  let body: ReactNode;
  if (state === "loading") {
    body = Array.from({ length: 5 }, (_, i) => (
      <tr key={i}>
        {selectable && <td className="rax-col-check" />}
        {columns.map((c) => <td key={c.id} className={cx(c.numeric && "rax-num")}><Skeleton className="rax-table__skeleton" width={c.numeric ? "48px" : "60%"} /></td>)}
      </tr>
    ));
  } else if (state === "error") {
    body = (
      <tr><td colSpan={colSpan} className="rax-table__state">
        <Alert tone="danger">{error ?? "Could not load data."}</Alert>
        {onRetry && <Button size="sm" onClick={onRetry}>Retry</Button>}
      </td></tr>
    );
  } else if (!pageRows.length) {
    const e = rows.length ? { title: "No matches", description: "Try a different filter." } : (empty ?? { title: "Nothing here yet" });
    body = <tr><td colSpan={colSpan} className="rax-table__state"><EmptyState {...e} /></td></tr>;
  } else {
    body = pageRows.map((r) => {
      const isSel = selectable && selected.has(r.id);
      return (
        <tr key={r.id} aria-selected={selectable ? isSel : undefined}>
          {selectable && (
            <td className="rax-col-check">
              <Checkbox aria-label={`Select ${String(columns[0]?.sortValue?.(r.original) ?? r.id)}`} checked={isSel} onCheckedChange={(on) => toggle(r.id, on)} />
            </td>
          )}
          {columns.map((c, i) => {
            const content = c.cell(r.original);
            const sub = i === 0 ? c.subtitle?.(r.original) : undefined;
            const missing = isEmpty(content);
            return (
              <td key={c.id} className={cx(c.numeric && "rax-num", missing && "rax-cell-empty")}>
                {missing ? "–" : i === 0 ? <><span className="rax-cell-main">{content}</span>{!isEmpty(sub) && <span className="rax-cell-sub">{sub}</span>}</> : content}
              </td>
            );
          })}
        </tr>
      );
    });
  }

  const pageIndex = manual ? manual.page : table.state.pagination.pageIndex;
  const pageCount = manual ? manual.pageCount : table.getPageCount();
  return (
    <Panel {...rest} flush data-density={density} className={cx("rax-data-table", className)}>
      <div className="rax-table-scroll">
        <table aria-label={label} aria-busy={state === "loading" || undefined} className={cx("rax-table", columnRules && "rax-table--rules")}>
          <thead>
            <tr>
              {selectable && (
                <th className="rax-col-check">
                  <Checkbox aria-label="Select all" disabled={!ready || !visibleIds.length} checked={allVisible} indeterminate={visibleSelected > 0 && !allVisible} onCheckedChange={toggleAll} />
                </th>
              )}
              {table.getHeaderGroups()[0]!.headers.map((h, i) => {
                const c = columns[i]!;
                const sorted = h.column.getIsSorted();
                return (
                  <th key={h.id} className={cx(c.numeric && "rax-num")} aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}>
                    {h.column.getCanSort() ? (
                      <button type="button" className="rax-th-sort" onClick={h.column.getToggleSortingHandler()}>
                        {c.header}<ChevronUp aria-hidden className="rax-th-sort__caret" />
                      </button>
                    ) : c.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>{body}</tbody>
        </table>
      </div>
      {ready && rows.length > 0 && (
        <div className="rax-table-foot">
          <span className="rax-table-foot__counts">
            <span>{visible.length} of {manual ? manual.total : rows.length} {label.toLowerCase()}</span>
            {selectedCount > 0 && <span>{hidden > 0 ? `${selectedCount} selected, ${hidden} hidden by filter` : `${selectedCount} selected`}</span>}
          </span>
          {pageCount > 1 && <Pagination aria-label={`${label} pagination`} page={pageIndex} pageCount={pageCount} onPageChange={(p) => (manual ? manual.onPageChange(p) : table.setPageIndex(p))} />}
        </div>
      )}
    </Panel>
  );
}
