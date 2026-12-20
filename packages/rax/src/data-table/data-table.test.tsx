import userEvent from "@testing-library/user-event";
import { render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { type Column, DataTable, safeHref } from "./data-table";
import { parseLayout } from "./use-table-layout";

type Row = { id: string; name: string; desc: string; p95: number | null };
const rows: Row[] = [
  { id: "auth", name: "auth", desc: "Sessions and tokens", p95: 31 },
  { id: "mailer", name: "mailer", desc: "Outbound email", p95: null },
  { id: "search", name: "search", desc: "Full-text index", p95: 87 },
];
const cols: Column<Row>[] = [
  { id: "name", header: "Service", cell: (r) => r.name, subtitle: (r) => r.desc, sortValue: (r) => r.name },
  { id: "p95", header: "p95", cell: (r) => (r.p95 == null ? null : `${r.p95} ms`), sortValue: (r) => r.p95, numeric: true },
];
const firstColumnTexts = () =>
  screen.getAllByRole("row").slice(1).map((tr) => tr.querySelector(".rax-cell-main")!.textContent);

test("sorting puts empty values last in both directions", async () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} />);
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(firstColumnTexts()).toEqual(["auth", "search", "mailer"]);
  expect(screen.getByRole("columnheader", { name: /p95/ })).toHaveAttribute("aria-sort", "ascending");
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(firstColumnTexts()).toEqual(["search", "auth", "mailer"]);
  expect(screen.getByRole("columnheader", { name: /p95/ })).toHaveAttribute("aria-sort", "descending");
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(firstColumnTexts()).toEqual(["auth", "search", "mailer"]); // asc → desc → asc, never unsorted
});

test("missing values render a dash", () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} />);
  const cell = within(screen.getByRole("row", { name: /mailer/ })).getAllByRole("cell")[1]!;
  expect(cell).toHaveTextContent(/^–$/);
  expect(cell).toHaveClass("rax-cell-empty");
});

test("wrap marks a column's cells as wrapping", () => {
  const wrapCols: Column<Row>[] = [cols[0]!, { id: "desc", header: "About", cell: (r) => r.desc, wrap: true }];
  render(<DataTable label="Services" rows={rows} columns={wrapCols} getRowId={(r) => r.id} />);
  const [name, desc] = within(screen.getByRole("row", { name: /auth/ })).getAllByRole("cell");
  expect(desc).toHaveClass("rax-col-wrap");
  expect(name).not.toHaveClass("rax-col-wrap");
});

test("subtitle sits on the same line as the name", () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} />);
  const cell = within(screen.getByRole("row", { name: /auth/ })).getAllByRole("cell")[0]!;
  const main = cell.querySelector(".rax-cell-main")!;
  const sub = cell.querySelector(".rax-cell-sub")!;
  expect(main.tagName).toBe("SPAN");
  expect(sub.tagName).toBe("SPAN");
  expect(main.nextElementSibling).toBe(sub);
  expect(sub).toHaveTextContent("Sessions and tokens");
});

test("select all only adds visible rows; hidden selections are counted", async () => {
  const onSelectedChange = vi.fn();
  const props = { label: "Services", rows, columns: cols, getRowId: (r: Row) => r.id, selectable: true, onSelectedChange };
  const { rerender } = render(<DataTable {...props} selected={new Set(["auth", "mailer", "search"])} globalFilter="" />);
  rerender(<DataTable {...props} selected={new Set(["auth", "mailer", "search"])} globalFilter="auth" />);
  expect(screen.getByText("1 of 3 services")).toBeInTheDocument();
  expect(screen.getByText("3 selected, 2 hidden by filter")).toBeInTheDocument();
  const all = screen.getByRole("checkbox", { name: "Select all" });
  expect(all).toHaveAttribute("aria-checked", "true"); // the only visible row is selected
  await userEvent.click(all);
  expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["mailer", "search"]));

  // nothing visible selected: select all adds only the visible row
  rerender(<DataTable {...props} selected={new Set(["mailer"])} globalFilter="h" />); // auth, search visible; mailer hidden
  expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "false");
  expect(screen.getByText("1 selected, 1 hidden by filter")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
  expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["mailer", "auth", "search"]));
});

test("header checkbox is mixed when some visible rows are selected; rows toggle and mark selection", async () => {
  const onSelectedChange = vi.fn();
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} selectable selected={new Set(["auth"])} onSelectedChange={onSelectedChange} />);
  expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed");
  expect(screen.getByRole("row", { name: /auth/ })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByText("1 selected")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("checkbox", { name: "Select search" }));
  expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["auth", "search"]));
  await userEvent.click(screen.getByRole("checkbox", { name: "Select auth" }));
  expect(onSelectedChange).toHaveBeenLastCalledWith(new Set());
});

test("custom filterFn decides visibility", () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} globalFilter="email" filterFn={(r, q) => r.desc.toLowerCase().includes(q)} />);
  expect(firstColumnTexts()).toEqual(["mailer"]);
});

test("states: loading skeleton, empty, error with retry", async () => {
  const props = { label: "Services", columns: cols, getRowId: (r: Row) => r.id };
  const { rerender, container } = render(<DataTable {...props} rows={rows} state="loading" />);
  expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  expect(container.querySelectorAll("tbody tr")).toHaveLength(5);
  expect(container.querySelectorAll("tbody .rax-skeleton").length).toBeGreaterThan(0);

  rerender(<DataTable {...props} rows={[]} empty={{ title: "No services yet", description: "Create one." }} />);
  expect(screen.getByText("No services yet")).toBeInTheDocument();

  const onRetry = vi.fn();
  rerender(<DataTable {...props} rows={rows} state="error" error="Could not load services." onRetry={onRetry} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Could not load services.");
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(onRetry).toHaveBeenCalledOnce();
});

test("column rules are off by default", () => {
  const { rerender } = render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} />);
  expect(screen.getByRole("table")).not.toHaveClass("rax-table--rules");
  rerender(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} columnRules />);
  expect(screen.getByRole("table")).toHaveClass("rax-table--rules");
});

test("table scrolls inside its panel, is labelled and supports compact density", () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} density="compact" />);
  const table = screen.getByRole("table", { name: "Services" });
  expect(table.parentElement).toHaveClass("rax-table-scroll");
  expect(table.closest(".rax-panel")).toHaveAttribute("data-density", "compact");
});

test("paginates with pageSize and the Pagination controls", async () => {
  const many = Array.from({ length: 5 }, (_, i) => ({ id: `s${i}`, name: `s${i}`, desc: "", p95: i }));
  render(<DataTable label="Services" rows={many} columns={cols} getRowId={(r) => r.id} pageSize={2} />);
  expect(firstColumnTexts()).toEqual(["s0", "s1"]);
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(firstColumnTexts()).toEqual(["s2", "s3"]);
});

test("root spreads native props and takes ref", () => {
  const ref = { current: null as HTMLElement | null };
  render(<DataTable ref={ref} data-x="1" className="extra" label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-panel", "rax-data-table", "extra");
});

const manualProps = (o = {}) => ({ sort: null, onSortChange: vi.fn(), page: 0, pageCount: 3, onPageChange: vi.fn(), total: 60, ...o });

test("manual mode reports sort intent and does not reorder", async () => {
  const manual = manualProps();
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} manual={manual} />);
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(manual.onSortChange).toHaveBeenCalledWith({ id: "p95", desc: false });
  expect(firstColumnTexts()).toEqual(["auth", "mailer", "search"]);
  expect(screen.getByText(/of 60 services/)).toBeInTheDocument();
});

test("manual mode cycles asc to desc, reflects sort, ignores globalFilter, pages via callbacks", async () => {
  const manual = manualProps({ sort: { id: "p95", desc: false } });
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} manual={manual} globalFilter="zzz" />);
  expect(screen.getByRole("columnheader", { name: /p95/ })).toHaveAttribute("aria-sort", "ascending");
  expect(firstColumnTexts()).toEqual(["auth", "mailer", "search"]);
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(manual.onSortChange).toHaveBeenCalledWith({ id: "p95", desc: true });
  await userEvent.click(screen.getByRole("button", { name: /next/i }));
  expect(manual.onPageChange).toHaveBeenCalledWith(1);
});

test("row checkbox name uses the first column sort value, else the id", () => {
  const named = [{ id: "r1", name: "Gateway", desc: "", p95: 1 }];
  render(<DataTable label="S" rows={named} columns={cols} getRowId={(r) => r.id} selectable />);
  expect(screen.getByRole("checkbox", { name: "Select Gateway" })).toBeInTheDocument();
});

test("without a density prop the table inherits an ancestor's density", () => {
  render(<div data-density="compact"><DataTable label="S" rows={rows} columns={cols} getRowId={(r) => r.id} /></div>);
  expect(document.querySelector(".rax-data-table")).not.toHaveAttribute("data-density");
});

test("manual mode footer counts selections from other server pages", () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} manual={manualProps()} selectable selected={new Set(["auth", "on-page-2"])} onSelectedChange={() => {}} />);
  expect(screen.getByText("2 selected")).toBeInTheDocument();
});

afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
type Wide = Row & { region: string };
const wide: Wide[] = rows.map((r, i) => ({ ...r, region: ["eu", "us", "ap"][i]! }));
const wideCols: Column<Wide>[] = [
  ...(cols as Column<Wide>[]),
  { id: "region", header: "Region", cell: (r) => r.region, hideable: true, defaultHidden: true },
];
const headerNames = () => screen.getAllByRole("columnheader").map((h) => h.textContent);

test("firstSort desc sorts descending on the first click", async () => {
  const c: Column<Row>[] = [cols[0]!, { ...cols[1]!, firstSort: "desc" }];
  render(<DataTable label="Services" rows={rows} columns={c} getRowId={(r) => r.id} />);
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(screen.getByRole("columnheader", { name: /p95/ })).toHaveAttribute("aria-sort", "descending");
});

test("Columns menu shows hideable columns, respects defaultHidden, persists and resets", async () => {
  const { unmount } = render(<DataTable label="Services" storageKey="svc" rows={wide} columns={wideCols} getRowId={(r) => r.id} />);
  expect(headerNames()).toEqual(["Service", "p95"]);
  await userEvent.click(screen.getByRole("button", { name: "Columns" }));
  const group = await screen.findByRole("group", { name: "Services columns" });
  expect(within(group).queryByRole("checkbox", { name: "Service" })).toBeNull(); // first column is never hideable
  await userEvent.click(within(group).getByRole("checkbox", { name: "Region" }));
  expect(headerNames()).toEqual(["Service", "p95", "Region"]);
  expect(JSON.parse(localStorage.getItem("rax-table:svc")!).hidden).toEqual([]);
  unmount();
  render(<DataTable label="Services" storageKey="svc" rows={wide} columns={wideCols} getRowId={(r) => r.id} />);
  expect(headerNames()).toEqual(["Service", "p95", "Region"]); // restored
  await userEvent.click(screen.getByRole("button", { name: "Columns" }));
  await userEvent.click(await screen.findByRole("button", { name: "Reset columns" }));
  expect(headerNames()).toEqual(["Service", "p95"]);
});

test("reorderable: grips move columns, the first column stays first, order persists and resets", async () => {
  const { unmount } = render(<DataTable label="Services" reorderable storageKey="svc" rows={wide} columns={wideCols} getRowId={(r) => r.id} />);
  await userEvent.click(screen.getByRole("button", { name: "Columns" }));
  const list = await screen.findByRole("list", { name: "Services column order" });
  expect(within(list).queryByRole("button", { name: "Reorder Service" })).toBeNull();
  await userEvent.click(within(list).getByRole("checkbox", { name: "Region" }));
  within(list).getByRole("button", { name: "Reorder Region" }).focus();
  await userEvent.keyboard("{Home}");
  expect(headerNames()).toEqual(["Service", "Region", "p95"]);
  unmount();
  render(<DataTable label="Services" reorderable storageKey="svc" rows={wide} columns={[...wideCols, { id: "new", header: "New", cell: () => "x" }]} getRowId={(r) => r.id} />);
  expect(headerNames()).toEqual(["Service", "Region", "p95", "New"]); // restored; a column the stored order lacks goes last
  await userEvent.click(screen.getByRole("button", { name: "Columns" }));
  await userEvent.click(await screen.findByRole("button", { name: "Reset columns" }));
  expect(headerNames()).toEqual(["Service", "p95", "New"]);
});

test("stored layout is validated", () => {
  expect(parseLayout("not json")).toBeNull();
  expect(parseLayout(JSON.stringify({ widths: { a: 120, b: "x", c: -1 }, hidden: ["r", 3], order: ["b", null] }))).toEqual({ widths: { a: 120 }, hidden: ["r"], order: ["b"] });
  expect(parseLayout(JSON.stringify({}))).toEqual({ widths: {}, hidden: null, order: null });
});

test("resize handles: arrow keys switch to fixed widths, double-click returns to automatic", async () => {
  render(<DataTable label="Services" resizable rows={rows} columns={cols} getRowId={(r) => r.id} />);
  const handle = screen.getByRole("separator", { name: "Resize Service column" });
  expect(handle).toHaveAttribute("aria-valuetext", "Automatic width");
  expect(screen.getByRole("table")).not.toHaveClass("rax-table--fixed");
  handle.focus();
  await userEvent.keyboard("{ArrowRight}");
  // jsdom measures 0px, so the column starts at the 64px minimum
  expect(handle).toHaveAttribute("aria-valuenow", "80");
  expect(screen.getByRole("table")).toHaveClass("rax-table--fixed");
  // the leftover width goes to a header cell too, so the header background reaches the right edge
  expect(screen.getByRole("table").querySelector("thead tr")!.lastElementChild).toHaveProperty("tagName", "TH");
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(handle).toHaveAttribute("aria-valuenow", "64"); // clamped
  await userEvent.dblClick(handle);
  expect(screen.getByRole("table")).not.toHaveClass("rax-table--fixed");
});

test("rowHref: row clicks navigate, modifier and middle clicks open a tab, controls keep their meaning", async () => {
  const nav = vi.fn();
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  render(<DataTable label="Services" selectable rows={rows} columns={cols} getRowId={(r) => r.id} rowHref={(r) => `/s/${r.id}`} onRowNavigate={nav} />);
  const row = screen.getByRole("row", { name: /search/ });
  expect(within(row).getByRole("link", { name: "search" })).toHaveAttribute("href", "/s/search");
  await userEvent.click(within(row).getAllByRole("cell")[2]!);
  expect(nav).toHaveBeenCalledWith("/s/search", rows[2]);
  await userEvent.click(within(row).getByRole("link"));
  expect(nav).toHaveBeenCalledTimes(2); // the link routes through onRowNavigate too
  const user = userEvent.setup(); // modifier state lives in one session
  await user.keyboard("{Control>}");
  await user.click(within(row).getAllByRole("cell")[2]!);
  await user.keyboard("{/Control}");
  expect(open).toHaveBeenCalledWith("/s/search", "_blank", "noopener");
  await userEvent.pointer({ keys: "[MouseMiddle]", target: within(row).getAllByRole("cell")[2]! });
  expect(open).toHaveBeenCalledTimes(2);
  await userEvent.click(within(row).getByRole("checkbox"));
  expect(nav).toHaveBeenCalledTimes(2); // selecting is not navigating
});

test("rowHref only accepts http(s) and relative URLs", async () => {
  expect(safeHref("/s/a")).toBe("/s/a");
  expect(safeHref("https://example.com/x")).toBe("https://example.com/x");
  for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "vbscript:x"]) expect(safeHref(bad), bad).toBeUndefined();
  const nav = vi.fn();
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} rowHref={() => "javascript:alert(1)"} onRowNavigate={nav} />);
  const row = screen.getByRole("row", { name: /auth/ });
  expect(within(row).queryByRole("link")).toBeNull();
  await userEvent.click(within(row).getAllByRole("cell")[1]!);
  expect(nav).not.toHaveBeenCalled();
});

test("toolbar renders inside the panel, above the table", () => {
  const { container } = render(<DataTable label="S" rows={[]} columns={[]} getRowId={() => ""} toolbar={<button type="button">Filter</button>} />);
  const bar = container.querySelector(".rax-data-table__toolbar")!;
  expect(bar).toContainElement(screen.getByRole("button", { name: "Filter" }));
  expect(bar.compareDocumentPosition(screen.getByRole("table")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

const many = Array.from({ length: 6 }, (_, i) => ({ id: `s${i}`, name: `s${i}`, desc: "", p95: i }));

test("Shift-click selects and clears the range from the last clicked row, in client and manual mode", async () => {
  for (const manual of [undefined, manualProps()]) {
    const onSelectedChange = vi.fn();
    const props = { label: "S", rows: many, columns: cols, getRowId: (r: Row) => r.id, selectable: true, onSelectedChange, manual };
    const { rerender, unmount } = render(<DataTable {...props} selected={new Set()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: "Select s1" }));
    rerender(<DataTable {...props} selected={new Set(["s1"])} />);
    await user.keyboard("{Shift>}");
    await user.click(screen.getByRole("checkbox", { name: "Select s4" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["s1", "s2", "s3", "s4"]));
    rerender(<DataTable {...props} selected={new Set(["s1", "s2", "s3", "s4"])} />);
    await user.click(screen.getByRole("checkbox", { name: "Select s2" })); // clears s2..s4, the anchor moved to s4
    await user.keyboard("{/Shift}");
    expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["s1"]));
    unmount();
  }
});

test("the selection cell padding toggles the checkbox and never follows rowHref", async () => {
  const nav = vi.fn(), onSelectedChange = vi.fn();
  render(<DataTable label="S" rows={rows} columns={cols} getRowId={(r) => r.id} selectable selected={new Set()} onSelectedChange={onSelectedChange} rowHref={(r) => `/s/${r.id}`} onRowNavigate={nav} />);
  await userEvent.click(within(screen.getByRole("row", { name: /search/ })).getAllByRole("cell")[0]!);
  expect(onSelectedChange).toHaveBeenLastCalledWith(new Set(["search"]));
  expect(nav).not.toHaveBeenCalled();
});

test("actions column: hidden but named header, end-aligned, not main, sortable or hideable, clicks never navigate", async () => {
  const nav = vi.fn(), edit = vi.fn();
  const c: Column<Row>[] = [...cols, { id: "act", header: "Actions", cell: (r) => <button type="button" onClick={edit}>Edit {r.name}</button>, actions: true, sortValue: (r) => r.name, hideable: true }];
  render(<DataTable label="S" rows={rows} columns={c} getRowId={(r) => r.id} rowHref={(r) => `/s/${r.id}`} onRowNavigate={nav} />);
  const th = screen.getByRole("columnheader", { name: "Actions" });
  expect(th.querySelector(".rax-th-sr")).toHaveTextContent("Actions");
  expect(within(th).queryByRole("button")).toBeNull();
  expect(screen.queryByRole("button", { name: "Columns" })).toBeNull(); // never hideable
  const cell = within(screen.getByRole("row", { name: /auth/ })).getAllByRole("cell")[2]!;
  expect(cell).toHaveClass("rax-col-actions");
  expect(cell.querySelector(".rax-cell-main")).toBeNull();
  await userEvent.click(within(cell).getByRole("button", { name: "Edit auth" }));
  await userEvent.click(cell);
  expect(edit).toHaveBeenCalledOnce();
  expect(nav).not.toHaveBeenCalled();
});

test("headerHidden hides a header visually and keeps its name", () => {
  render(<DataTable label="S" rows={rows} columns={[cols[0]!, { ...cols[1]!, headerHidden: true }]} getRowId={(r) => r.id} />);
  const th = screen.getByRole("columnheader", { name: "p95" });
  expect(within(th).getByRole("button", { name: "p95" }).querySelector(".rax-th-sr")).toHaveTextContent("p95");
});

test("main: false drops the first column's emphasis", () => {
  render(<DataTable label="S" rows={rows} columns={[{ ...cols[0]!, main: false }, cols[1]!]} getRowId={(r) => r.id} />);
  expect(document.querySelector(".rax-cell-main")).toBeNull();
  expect(screen.getByRole("row", { name: /auth/ })).toBeInTheDocument();
});

test("getRowAttrs adds data and aria attributes to rows", () => {
  render(<DataTable label="S" rows={rows} columns={cols} getRowId={(r) => r.id} getRowAttrs={(r) => ({ "data-disabled": r.p95 == null || undefined, "aria-description": "x" })} />);
  expect(screen.getByRole("row", { name: /mailer/ })).toHaveAttribute("data-disabled", "true");
  expect(screen.getByRole("row", { name: /auth/ })).not.toHaveAttribute("data-disabled");
  expect(screen.getByRole("row", { name: /auth/ })).toHaveAttribute("aria-description", "x");
});

test("empty description takes rich content", () => {
  render(<DataTable label="S" rows={[]} columns={cols} getRowId={(r) => r.id} empty={{ title: "No links", description: <>Run <code>1hop import</code></> }} />);
  expect(screen.getByText("1hop import").tagName).toBe("CODE");
});

test("refreshing keeps rows, marks the table busy and dims it without skeletons", () => {
  const { container } = render(<DataTable label="S" rows={rows} columns={cols} getRowId={(r) => r.id} state="refreshing" />);
  const table = screen.getByRole("table");
  expect(table).toHaveAttribute("aria-busy", "true");
  expect(table).toHaveClass("rax-table--refreshing");
  expect(firstColumnTexts()).toEqual(["auth", "mailer", "search"]);
  expect(container.querySelector(".rax-skeleton")).toBeNull();
  expect(screen.getByText("3 of 3 s")).toBeInTheDocument();
});

test("hideBelow marks header and cells for the breakpoint and keeps the column in sorting", async () => {
  render(<DataTable label="S" rows={rows} columns={[cols[0]!, { ...cols[1]!, hideBelow: "md" }]} getRowId={(r) => r.id} />);
  expect(screen.getByRole("columnheader", { name: /p95/ })).toHaveClass("rax-hide-below-md");
  expect(within(screen.getByRole("row", { name: /auth/ })).getAllByRole("cell")[1]).toHaveClass("rax-hide-below-md");
  await userEvent.click(screen.getByRole("button", { name: /p95/ }));
  expect(firstColumnTexts()).toEqual(["auth", "search", "mailer"]);
});

test("manual onLoadMore shows a Load more button instead of the pager", async () => {
  const onLoadMore = vi.fn();
  const manual = { sort: null, onSortChange: vi.fn(), total: 10, onLoadMore, hasMore: true };
  const props = { label: "S", rows, columns: cols, getRowId: (r: Row) => r.id };
  const { rerender } = render(<DataTable {...props} manual={manual} />);
  expect(screen.queryByRole("navigation")).toBeNull();
  expect(screen.getByText("3 of 10 s")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Load more" }));
  expect(onLoadMore).toHaveBeenCalledOnce();
  rerender(<DataTable {...props} manual={{ ...manual, loadingMore: true }} />);
  expect(screen.getByRole("button", { name: "Load more" })).toHaveAttribute("aria-busy", "true");
  rerender(<DataTable {...props} manual={{ ...manual, hasMore: false }} />);
  expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
});

test("manual load-more without sort or total: headers are not sortable and the footer counts loaded rows", () => {
  render(<DataTable label="Links" rows={rows} columns={cols} getRowId={(r) => r.id} manual={{ onLoadMore: vi.fn(), hasMore: true }} />);
  expect(screen.queryByRole("button", { name: /p95|Service/ })).toBeNull();
  expect(screen.getByRole("columnheader", { name: "p95" })).not.toHaveAttribute("aria-sort");
  expect(screen.getByText("3 links")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();
});

test("manual sort without onSortChange shows the server's order but cannot be changed", () => {
  render(<DataTable label="Links" rows={rows} columns={cols} getRowId={(r) => r.id} manual={{ sort: { id: "p95", desc: true }, onLoadMore: vi.fn(), hasMore: false, total: 3 }} />);
  expect(screen.getByRole("columnheader", { name: "p95" })).toHaveAttribute("aria-sort", "descending");
  expect(screen.queryByRole("button", { name: /p95/ })).toBeNull();
  expect(screen.getByText("3 of 3 links")).toBeInTheDocument();
});

test("renderExpanded: chevron toggles a detail row spanning all columns", async () => {
  render(<DataTable label="Services" rows={rows} columns={cols} getRowId={(r) => r.id} selectable renderExpanded={(r) => <p>Detail {r.name}</p>} />);
  const btn = screen.getAllByRole("button", { name: "Expand row" })[0]!;
  expect(btn).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(btn);
  const open = screen.getByRole("button", { name: "Collapse row" });
  expect(open).toHaveAttribute("aria-expanded", "true");
  const detail = screen.getByText("Detail auth").closest("td")!;
  expect(detail).toHaveAttribute("colspan", "4");
  expect(document.getElementById(open.getAttribute("aria-controls")!)).toBe(detail.parentElement);
  await userEvent.click(open);
  expect(screen.queryByText("Detail auth")).toBeNull();
});

test("pageSizeOptions shows a Rows per page select and the row range", async () => {
  const many = Array.from({ length: 60 }, (_, i) => ({ id: `r${i}`, name: `n${i}`, desc: "", p95: i }));
  const onSize = vi.fn();
  render(<DataTable label="Services" rows={many} columns={cols} getRowId={(r) => r.id} pageSize={25} pageSizeOptions={[25, 50]} onPageSizeChange={onSize} locale="en" />);
  expect(screen.getByText("1–25 of 60")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
  await userEvent.click(await screen.findByRole("option", { name: "50" }));
  expect(onSize).toHaveBeenCalledWith(50);
  expect(screen.getByText("1–50 of 60")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("51–60 of 60")).toBeInTheDocument();
});
