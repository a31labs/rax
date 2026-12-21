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
import { ChevronRight, ChevronUp, Columns3 } from "lucide-react";
import { type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, useId, useMemo, useRef, useState } from "react";
import { Alert } from "../alert";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { EmptyState } from "../empty-state";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";
import { Pagination } from "../pagination";
import { Panel, type PanelProps } from "../panel";
import { Popover } from "../popover";
import { Select } from "../select";
import { Skeleton } from "../skeleton";
import { SortableList } from "../sortable-list";
import { useTableLayout } from "./use-table-layout";
import { type LabelsOf, useLabels, useLocale } from "../labels";
import { intl } from "../lib/intl";

export type Column<Row> = {
  id: string; header: string;
  cell: (row: Row) => ReactNode;
  sortValue?: (row: Row) => string | number | null | undefined; // presence = sortable
  numeric?: boolean;                                              // right-aligned, tabular
  wrap?: boolean;                                                 // text wraps onto more lines (long descriptions); the row grows
  subtitle?: (row: Row) => ReactNode;                             // first column only, inline
  firstSort?: "asc" | "desc";                                     // direction of the first click, default asc
  hideable?: boolean;                                             // listed in the Columns menu (never the first column)
  defaultHidden?: boolean;                                        // hidden until the user shows it
  main?: boolean;                                                 // first column only: false drops the weight-600 emphasis
  headerHidden?: boolean;                                         // header visually hidden, still the column's accessible name
  actions?: boolean;                                              // row actions: hidden header, end-aligned, never main, sortable or hideable, clicks never navigate
  hideBelow?: "sm" | "md" | "lg";                                 // hidden under 640, 768 or 1024px wide
};

type Paging =
  | { page: number; pageCount: number; onPageChange: (p: number) => void; total: number }
  | { /** Append-style paging: a "Load more" button replaces the pager. Without `total` the footer counts the loaded rows. */
      onLoadMore: () => void; hasMore: boolean; loadingMore?: boolean; total?: number };

export type DataTableProps<Row> = {
  rows: Row[]; columns: Column<Row>[]; getRowId: (row: Row) => string;
  /** `refreshing` keeps the current rows on screen, dimmed and `aria-busy`, while new data loads. */
  state?: "ready" | "loading" | "refreshing" | "error"; error?: string; onRetry?: () => void;
  labels?: LabelsOf<"dataTable">;
  empty?: { title: string; description?: ReactNode; action?: ReactNode };
  /** Adds row checkboxes; Shift-click selects or clears the range from the last clicked row. Select-all acts on every row matching the filter, across pages; in manual mode, on the current page only. */
  selectable?: boolean; selected?: Set<string>; onSelectedChange?: (s: Set<string>) => void;
  /** Filters rows in the browser. The default filter searches columns that have a `sortValue`. Ignored in manual mode: the app owns filtering (e.g. via FilterBar). */
  globalFilter?: string; filterFn?: (row: Row, query: string) => boolean;
  pageSize?: number;            // default 25
  columnRules?: boolean;        // default false
  density?: "default" | "compact";
  /** Server-driven data: `rows` render as given; sorting, filtering and paging are only reported. `page` is 0-based. Without `onSortChange` no column is sortable. */
  manual?: {
    sort?: { id: string; desc: boolean } | null; onSortChange?: (s: { id: string; desc: boolean } | null) => void;
  } & Paging;
  label: string;                // accessible table name
  /** Drag (or arrow keys on) the header edge to set column widths; double-click an edge to go back to automatic widths. */
  resizable?: boolean;
  /** Lets users reorder every column but the first, from the Columns menu (drag the grip, or arrow keys on it). */
  reorderable?: boolean;
  /** Persists column widths, visibility and order in localStorage under `rax-table:<storageKey>`. */
  storageKey?: string;
  /** Makes whole rows links. Ctrl/⌘/Shift-click and middle-click open a new tab. */
  rowHref?: (row: Row) => string | undefined;
  /** Client-side navigation for plain clicks (e.g. a router's push). Default: `location.assign`. */
  onRowNavigate?: (href: string, row: Row) => void;
  /** A row inside the panel above the table, for FilterBar and view controls. */
  toolbar?: ReactNode;
  /** Per-row `data-*` and `aria-*` attributes; `data-disabled` dims the row. */
  getRowAttrs?: (row: Row) => RowAttrs;
  /** Adds a chevron toggle per row; the detail row spans every column. */
  renderExpanded?: (row: Row) => ReactNode;
  /** Adds a "Rows per page" select to the footer. */
  pageSizeOptions?: number[]; onPageSizeChange?: (size: number) => void;
  /** Locale for sorting and footer numbers; default: the LabelsProvider locale (en-US). */
  locale?: string;
} & Omit<PanelProps, "children" | "footer" | "flush">;

export type RowAttrs = { [k: `data-${string}` | `aria-${string}`]: string | number | boolean | undefined };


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
const compare = (a: Value, b: Value, locale: string) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), locale, { numeric: true });
const isEmpty = (v: unknown) => v == null || v === "" || v === false;
const NO_SELECTION = new Set<string>();
const MIN_W = 64, MAX_W = 800, KEY_STEP = 16;
const clampW = (w: number) => Math.round(Math.min(MAX_W, Math.max(MIN_W, w)));
// clicks on these keep their own meaning inside a linked row
const INTERACTIVE = "a, button, input, select, textarea, label, [role=checkbox], [role=separator], .rax-col-check, .rax-col-actions";
const newTab = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey;
// rowHref may come from user data: only http(s) and relative URLs become links (no javascript:, data:, ...)
export const safeHref = (href: string | undefined) => {
  if (!href) return undefined;
  try { return ["http:", "https:"].includes(new URL(href, location.href).protocol) ? href : undefined; } catch { return undefined; }
};

export function DataTable<Row extends RowData>({
  rows, columns, getRowId, state = "ready", error, onRetry, empty, selectable, selected = NO_SELECTION, onSelectedChange,
  globalFilter = "", filterFn, pageSize = 25, columnRules = false, density, manual, label,
  resizable, reorderable, storageKey, rowHref, onRowNavigate, toolbar, getRowAttrs, renderExpanded, pageSizeOptions, onPageSizeChange, locale: localeProp, labels, actions, className, ...rest
}: DataTableProps<Row>) {
  const t = useLabels("dataTable", labels);
  const ctxLocale = useLocale();
  const locale = localeProp ?? ctxLocale;
  const [open, setOpen] = useState<Set<string>>(new Set());
  const detailId = useId();
  const [layout, setLayout] = useTableLayout(storageKey);
  const [drag, setDrag] = useState<{ id: string; width: number } | null>(null);
  const thRefs = useRef(new Map<string, HTMLTableCellElement>());
  const anchor = useRef<string | null>(null); // last clicked row checkbox, for Shift-click ranges
  const hiddenIds = new Set(layout.hidden ?? columns.filter((c) => c.defaultHidden).map((c) => c.id));
  // the first column stays first; stored ids come first, columns the stored order does not know keep their place at the end
  const ordered = useMemo(() => {
    const [first, ...others] = columns;
    if (!first || !reorderable || !layout.order) return columns;
    const rank = (id: string) => { const i = layout.order!.indexOf(id); return i < 0 ? Infinity : i; };
    return [first, ...others.sort((a, b) => rank(a.id) - rank(b.id))]; // stable, so unknown columns keep their relative order
  }, [columns, reorderable, layout.order]);
  const canHide = (c: Column<Row>) => !!c.hideable && !c.actions;
  const hideable = ordered.filter((c, i) => i > 0 && canHide(c));
  const menuColumns = reorderable ? ordered.slice(1) : hideable;
  const shown = ordered.filter((c, i) => i === 0 || !(canHide(c) && hiddenIds.has(c.id)));
  const widthOf = (id: string) => (drag?.id === id ? drag.width : layout.widths[id]);
  // automatic layout until the first resize; from then on every shown column has a width and the tail column takes the rest
  const fixed = !!resizable && shown.some((c) => widthOf(c.id) != null);
  // tail column: fills the leftover width after a resize and holds the Columns menu at the end of the header row
  const tail = fixed || menuColumns.length > 0;
  const tailMin = menuColumns.length > 0 ? 48 : 0;
  const customised = layout.hidden !== null || layout.order !== null || Object.keys(layout.widths).length > 0;
  const sortable = !manual || !!manual.onSortChange; // manual sorting needs someone to report to
  const defs = useMemo<ColumnDef<typeof features, Row>[]>(() => columns.map((c) => ({
    id: c.id,
    header: c.header,
    // null → undefined so the sorter's empty handling sees every missing value
    accessorFn: (r: Row) => c.sortValue?.(r) ?? undefined,
    enableSorting: !!c.sortValue && !c.actions && sortable,
    sortUndefined: "last",
    sortDescFirst: c.firstSort === "desc",
    sortFn: (a: TRow<typeof features, Row>, b: TRow<typeof features, Row>, id: string) => compare(a.getValue<Value>(id), b.getValue<Value>(id), locale),
  })), [columns, sortable, locale]);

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
      manual.onSortChange?.(next[0] ?? null);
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
  const colSpan = shown.length + (selectable ? 1 : 0) + (renderExpanded ? 1 : 0) + (tail ? 1 : 0);
  const filler = tail && <td className="rax-col-tail" aria-hidden="true" />;

  // widths of every shown column, measuring the ones still on automatic layout
  const frozenWidths = () => {
    const w = { ...layout.widths };
    for (const c of shown) w[c.id] ??= clampW(thRefs.current.get(c.id)?.getBoundingClientRect().width ?? 0);
    return w;
  };
  const resetWidths = () => setLayout({ ...layout, widths: {} });
  const startResize = (id: string, e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const base = frozenWidths(), startX = e.clientX, start = base[id]!, el = e.currentTarget;
    let width = start;
    setLayout({ ...layout, widths: base });
    el.setPointerCapture?.(e.pointerId);
    const move = (ev: PointerEvent) => { width = clampW(start + ev.clientX - startX); setDrag({ id, width }); };
    const up = () => {
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      setDrag(null);
      setLayout({ ...layout, widths: { ...base, [id]: width } }); // committed once, so storage is written once per drag
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const keyResize = (id: string, e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? KEY_STEP : e.key === "ArrowLeft" ? -KEY_STEP : 0;
    if (!step) return;
    e.preventDefault();
    const base = frozenWidths();
    setLayout({ ...layout, widths: { ...base, [id]: clampW(base[id]! + step) } });
  };
  const toggleColumn = (id: string, on: boolean) =>
    setLayout({ ...layout, hidden: on ? [...hiddenIds].filter((h) => h !== id) : [...hiddenIds, id] });

  const go = (href: string, row: Row, tab: boolean) => {
    if (tab) window.open(href, "_blank", "noopener");
    else if (onRowNavigate) onRowNavigate(href, row);
    else location.assign(href);
  };

  const toggleAll = () => {
    const next = new Set(selected);
    for (const id of visibleIds) {
      if (allVisible) next.delete(id); else next.add(id);
    }
    onSelectedChange?.(next);
  };
  // Shift extends from the last clicked row within the rows on screen, to the clicked row's new state
  const toggle = (id: string, on: boolean, shift: boolean) => {
    const ids = pageRows.map((r) => r.id);
    const from = shift && anchor.current ? ids.indexOf(anchor.current) : -1, to = ids.indexOf(id);
    const range = from >= 0 && to >= 0 ? ids.slice(Math.min(from, to), Math.max(from, to) + 1) : [id];
    const next = new Set(selected);
    for (const r of range) { if (on) next.add(r); else next.delete(r); }
    anchor.current = id;
    onSelectedChange?.(next);
  };
  const colClass = (c: Column<Row>) => cx(c.numeric && "rax-num", c.wrap && "rax-col-wrap", c.actions && "rax-col-actions", c.hideBelow && `rax-hide-below-${c.hideBelow}`);

  const refreshing = state === "refreshing";
  const ready = state === "ready" || refreshing;
  let body: ReactNode;
  if (state === "loading") {
    body = Array.from({ length: 5 }, (_, i) => (
      <tr key={i}>
        {selectable && <td className="rax-col-check" />}
        {renderExpanded && <td className="rax-col-expand" />}
        {shown.map((c) => <td key={c.id} className={colClass(c)}><Skeleton className="rax-table__skeleton" width={c.numeric || c.actions ? "48px" : "60%"} /></td>)}
        {filler}
      </tr>
    ));
  } else if (state === "error") {
    body = (
      <tr><td colSpan={colSpan} className="rax-table__state">
        <Alert tone="danger">{error ?? "Could not load data."}</Alert>
        {onRetry && <Button size="sm" onClick={onRetry}>{t.retry}</Button>}
      </td></tr>
    );
  } else if (!pageRows.length) {
    const e = rows.length ? { title: t.noMatches, description: t.noMatchesHint } : (empty ?? { title: t.empty });
    body = <tr><td colSpan={colSpan} className="rax-table__state"><EmptyState {...e} /></td></tr>;
  } else {
    body = pageRows.map((r) => {
      const isSel = selectable && selected.has(r.id);
      const href = safeHref(rowHref?.(r.original));
      const link = href ? {
        className: "rax-row-link",
        onClick: (e: MouseEvent) => { if (!(e.target as Element).closest(INTERACTIVE) && !getSelection()?.toString()) go(href, r.original, newTab(e)); },
        onAuxClick: (e: MouseEvent) => { if (e.button === 1 && !(e.target as Element).closest(INTERACTIVE)) go(href, r.original, true); },
      } : {};
      const isOpen = !!renderExpanded && open.has(r.id);
      const row = (
        <tr key={r.id} {...getRowAttrs?.(r.original)} aria-selected={selectable ? isSel : undefined} {...link}>
          {selectable && (
            // the whole cell is the checkbox's hit area
            <td className="rax-col-check" onClick={(e) => { if (e.target === e.currentTarget) toggle(r.id, !isSel, e.shiftKey); }}>
              <Checkbox aria-label={`Select ${String(columns[0]?.sortValue?.(r.original) ?? r.id)}`} checked={isSel}
                onCheckedChange={(on, d) => toggle(r.id, on, !!(d.event as { shiftKey?: boolean } | undefined)?.shiftKey)} />
            </td>
          )}
          {renderExpanded && (
            <td className="rax-col-expand">
              <IconButton size="sm" variant="ghost" label={isOpen ? t.collapse : t.expand} aria-expanded={isOpen} aria-controls={isOpen ? `${detailId}-${r.id}` : undefined}
                icon={<ChevronRight aria-hidden className="rax-expand-caret" />}
                onClick={() => setOpen((o) => { const n = new Set(o); if (isOpen) n.delete(r.id); else n.add(r.id); return n; })} />
            </td>
          )}
          {shown.map((c, i) => {
            const content = c.cell(r.original);
            const sub = i === 0 ? c.subtitle?.(r.original) : undefined;
            const missing = isEmpty(content);
            let main: ReactNode = missing ? "–" : i === 0 && c.main !== false && !c.actions ? <span className="rax-cell-main">{content}</span> : content;
            // the first cell carries a real link, so keyboard and screen-reader users reach the row target too
            if (href && i === 0) main = (
              <a href={href} className="rax-cell-link" onClick={(e) => {
                if (onRowNavigate && e.button === 0 && !newTab(e) && !e.altKey) { e.preventDefault(); onRowNavigate(href, r.original); }
              }}>{main}</a>
            );
            return (
              <td key={c.id} className={cx(colClass(c), missing && "rax-cell-empty")}>
                {main}{i === 0 && !missing && !isEmpty(sub) && <span className="rax-cell-sub">{sub}</span>}
              </td>
            );
          })}
          {filler}
        </tr>
      );
      return isOpen ? [row, <tr key={`${r.id}-detail`} id={`${detailId}-${r.id}`} className="rax-row-detail"><td colSpan={colSpan}>{renderExpanded(r.original)}</td></tr>] : row;
    });
  }

  const pageIndex = manual && "page" in manual ? manual.page : table.state.pagination.pageIndex;
  const pageCount = manual ? ("pageCount" in manual ? manual.pageCount : 1) : table.getPageCount();
  const curSize = manual ? pageSize : table.state.pagination.pageSize;
  const nf = intl(Intl.NumberFormat, locale);
  const grand = manual ? ("onLoadMore" in manual ? undefined : manual.total) : visible.length;
  const rangeText = grand != null && pageRows.length > 0 && (pageCount > 1 || pageSizeOptions)
    ? t.range(nf.format(pageIndex * curSize + 1), nf.format(pageIndex * curSize + pageRows.length), nf.format(grand)) : undefined;
  const headers = new Map(table.getHeaderGroups()[0]!.headers.map((h) => [h.id, h]));
  const total = fixed ? shown.reduce((sum, c) => sum + (widthOf(c.id) ?? MIN_W), (selectable ? 48 : 0) + (renderExpanded ? 48 : 0) + tailMin) : 0;
  const columnItem = (c: Column<Row>) => canHide(c)
    ? <Checkbox key={c.id} label={c.header} checked={!hiddenIds.has(c.id)} onCheckedChange={(on) => toggleColumn(c.id, on)} />
    : <span key={c.id} className="rax-table-cols__name">{c.header}</span>;
  const columnMenu = menuColumns.length > 0 && (
    <Popover trigger={<IconButton size="sm" variant="ghost" label={t.columns} icon={<Columns3 aria-hidden />} />} side="bottom">
      <div className={cx("rax-table-cols", reorderable && "rax-table-cols--sortable")} role="group" aria-label={`${label} columns`}>
        {reorderable ? (
          <SortableList items={menuColumns} getId={(c) => c.id} itemLabel={(c) => c.header} label={`${label} column order`} renderItem={columnItem}
            onReorder={(next) => setLayout({ ...layout, order: next.map((c) => c.id) })} />
        ) : menuColumns.map(columnItem)}
        {customised && <Button size="sm" variant="ghost" className="rax-table-cols__reset" onClick={() => setLayout({ widths: {}, hidden: null, order: null })}>{t.resetColumns}</Button>}
      </div>
    </Popover>
  );
  return (
    <Panel {...rest} actions={actions} flush data-density={density} className={cx("rax-data-table", className)}>
      {toolbar != null && <div className="rax-data-table__toolbar">{toolbar}</div>}
      <div className="rax-table-scroll">
        <table aria-label={label} aria-busy={state === "loading" || refreshing || undefined} style={fixed ? { width: `max(100%, ${total}px)` } : undefined}
          className={cx("rax-table", columnRules && "rax-table--rules", fixed && "rax-table--fixed", refreshing && "rax-table--refreshing")}>
          {fixed && (
            <colgroup>
              {selectable && <col style={{ width: 48 }} />}
              {renderExpanded && <col style={{ width: 48 }} />}
              {shown.map((c) => <col key={c.id} className={cx(c.hideBelow && `rax-hide-below-${c.hideBelow}`)} style={{ width: widthOf(c.id) ?? MIN_W }} />)}
              <col />
            </colgroup>
          )}
          <thead>
            <tr>
              {selectable && (
                <th className="rax-col-check">
                  <Checkbox aria-label={t.selectAll} disabled={!ready || !visibleIds.length} checked={allVisible} indeterminate={visibleSelected > 0 && !allVisible} onCheckedChange={toggleAll} />
                </th>
              )}
              {renderExpanded && <th className="rax-col-expand"><span className="rax-th-sr">{t.expand}</span></th>}
              {shown.map((c) => {
                const h = headers.get(c.id)!;
                const sorted = h.column.getIsSorted();
                const w = widthOf(c.id);
                const name = c.headerHidden || c.actions ? <span className="rax-th-sr">{c.header}</span> : c.header;
                return (
                  <th key={c.id} ref={(el) => { if (el) thRefs.current.set(c.id, el); else thRefs.current.delete(c.id); }}
                    className={cx(colClass(c), resizable && "rax-th--resizable")} aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}>
                    {h.column.getCanSort() ? (
                      <button type="button" className="rax-th-sort" onClick={h.column.getToggleSortingHandler()}>
                        {name}<ChevronUp aria-hidden className="rax-th-sort__caret" />
                      </button>
                    ) : name}
                    {resizable && (
                      // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- focusable ARIA separator (window splitter), arrow-key resize
                      <div role="separator" aria-orientation="vertical" tabIndex={0} className="rax-th-resize" aria-label={`Resize ${c.header} column`}
                        aria-valuenow={w ?? MIN_W} aria-valuemin={MIN_W} aria-valuemax={MAX_W} aria-valuetext={w == null ? "Automatic width" : `${w} pixels`}
                        onPointerDown={(e) => startResize(c.id, e)} onKeyDown={(e) => keyResize(c.id, e)} onDoubleClick={resetWidths} />
                    )}
                  </th>
                );
              })}
              {/* role none: not a column header, the menu button stays reachable */}
              {/* eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role -- role=none th hides the header role on purpose */}
              {tail && <th className="rax-col-tail" role="none">{columnMenu}</th>}
            </tr>
          </thead>
          <tbody>{body}</tbody>
        </table>
      </div>
      {ready && rows.length > 0 && (
        <div className="rax-table-foot">
          <span className="rax-table-foot__counts">
            <span>{`${manual && manual.total == null ? visible.length : `${visible.length} of ${manual ? manual.total : rows.length}`} ${label.toLowerCase()}`}</span>
            {rangeText && <span>{rangeText}</span>}
            {selectedCount > 0 && <span>{hidden > 0 ? `${selectedCount} selected, ${hidden} hidden by filter` : `${selectedCount} selected`}</span>}
          </span>
          {pageSizeOptions && !(manual && "onLoadMore" in manual) && (
            <span className="rax-table-foot__size">
              <span id={`${detailId}-size`}>{t.rowsPerPage}</span>
              <Select aria-labelledby={`${detailId}-size`} value={String(curSize)} items={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
                onValueChange={(v) => { if (!manual) table.setPageSize(Number(v)); onPageSizeChange?.(Number(v)); }} />
            </span>
          )}
          {manual && "onLoadMore" in manual
            ? manual.hasMore && <Button size="sm" loading={manual.loadingMore} onClick={manual.onLoadMore}>{t.loadMore}</Button>
            : (pageCount > 1) && <Pagination aria-label={`${label} pagination`} locale={locale} page={pageIndex} pageCount={pageCount} onPageChange={(p) => (manual && "onPageChange" in manual ? manual.onPageChange(p) : table.setPageIndex(p))} />}
        </div>
      )}
    </Panel>
  );
}
