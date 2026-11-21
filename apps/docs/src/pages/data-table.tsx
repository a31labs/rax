import { Badge, type BadgeProps } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { type Column, DataTable } from "@a31labs/rax/data-table";
import { FilterBar } from "@a31labs/rax/filter-bar";
import { Pagination } from "@a31labs/rax/pagination";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { useEffect, useState } from "react";
import { Frames } from "../Frames";

type Status = "Healthy" | "Degraded" | "Failing" | "Paused";
type Service = { id: string; desc: string; status: Status; region: string; req: number; p95: number | null };

const services: Service[] = [
  { id: "gateway", desc: "Public HTTP entry", status: "Healthy", region: "eu-central", req: 812400, p95: 42 },
  { id: "worker", desc: "Background jobs", status: "Degraded", region: "eu-central", req: 154200, p95: 118 },
  { id: "scheduler", desc: "Cron and timers", status: "Healthy", region: "us-east", req: 8600, p95: 9 },
  { id: "auth", desc: "Sessions and tokens", status: "Healthy", region: "eu-central", req: 201900, p95: 31 },
  { id: "mailer", desc: "Outbound email", status: "Paused", region: "us-east", req: 0, p95: null },
  { id: "search", desc: "Full-text index", status: "Healthy", region: "ap-south", req: 64300, p95: 87 },
  { id: "billing", desc: "Invoices and usage", status: "Failing", region: "eu-central", req: 12100, p95: 410 },
  { id: "webhooks", desc: "Delivery and retries", status: "Healthy", region: "us-east", req: 31800, p95: 55 },
];
const tone: Record<Status, BadgeProps["tone"]> = { Healthy: "ok", Degraded: "warn", Failing: "danger", Paused: "idle" };
const fmt = new Intl.NumberFormat("en");

const columns: Column<Service>[] = [
  { id: "name", header: "Service", cell: (s) => s.id, subtitle: (s) => s.desc, sortValue: (s) => s.id },
  { id: "status", header: "Status", cell: (s) => <Badge tone={tone[s.status]}>{s.status}</Badge>, sortValue: (s) => s.status },
  { id: "region", header: "Region", cell: (s) => s.region, sortValue: (s) => s.region },
  { id: "req", header: "Requests, 24 h", cell: (s) => fmt.format(s.req), sortValue: (s) => s.req, numeric: true },
  { id: "p95", header: "p95", cell: (s) => (s.p95 == null ? null : `${s.p95} ms`), sortValue: (s) => s.p95, numeric: true },
];
const base = { label: "Services", rows: services, columns, getRowId: (s: Service) => s.id };
const emptyCopy = { title: "No services yet", description: "Services you create appear here with their health and traffic.", action: <Button variant="primary" size="sm">New service</Button> };
const col = { display: "grid", gap: 16 } as const;
const bar = { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" } as const;

type View = "full" | "loading" | "empty" | "error";
const views = (["full", "loading", "empty", "error"] as const).map((v) => ({ value: v, label: v[0]!.toUpperCase() + v.slice(1) }));

function Interactive() {
  const [view, setView] = useState<View>("full");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() => new Set(["worker"]));
  return (
    <div style={col}>
      <div style={bar}>
        <FilterBar query={query} onQueryChange={setQuery} placeholder="Filter services" />
        <SegmentedControl label="Table state" value={view} onValueChange={setView} items={views} />
      </div>
      <DataTable
        {...base}
        rows={view === "empty" ? [] : services}
        state={view === "loading" ? "loading" : view === "error" ? "error" : "ready"}
        error="Could not load services. The API timed out after 10 seconds."
        onRetry={() => setView("full")}
        empty={emptyCopy}
        selectable selected={selected} onSelectedChange={setSelected}
        globalFilter={query}
      />
    </div>
  );
}

function Paged() {
  const [selected, setSelected] = useState(() => new Set<string>());
  return <DataTable {...base} pageSize={3} selectable selected={selected} onSelectedChange={setSelected} />;
}

const layoutColumns: Column<Service>[] = columns.map((c) =>
  c.id === "region" ? { ...c, hideable: true } : c.id === "req" ? { ...c, hideable: true, firstSort: "desc" } : c.id === "p95" ? { ...c, hideable: true, defaultHidden: true } : c);

function Layout() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div style={col}>
      <DataTable {...base} label="Services" title="Services" columns={layoutColumns} resizable storageKey="docs-services"
        rowHref={(s) => `#/services/${s.id}`} onRowNavigate={(_, s) => setOpened(s.id)} />
      <p role="status">{opened ? `Opened ${opened} (Ctrl/⌘-click or middle-click opens a new tab)` : "Click a row to open it."}</p>
    </div>
  );
}

type Sort = { id: string; desc: boolean } | null;
const SERVER_PAGE = 3;
// Fake server: filters, sorts and slices on a timer.
function loadServices(q: string, sort: Sort, page: number) {
  return new Promise<{ rows: Service[]; total: number }>((resolve) => setTimeout(() => {
    const col = columns.find((c) => c.id === sort?.id);
    const hit = services.filter((s) => `${s.id} ${s.region} ${s.status}`.toLowerCase().includes(q.toLowerCase()));
    if (col?.sortValue && sort) {
      const val = col.sortValue;
      const has = hit.filter((s) => val(s) != null), none = hit.filter((s) => val(s) == null);
      has.sort((a, b) => (val(a)! < val(b)! ? -1 : 1) * (sort.desc ? -1 : 1));
      hit.splice(0, hit.length, ...has, ...none);
    }
    resolve({ rows: hit.slice(page * SERVER_PAGE, (page + 1) * SERVER_PAGE), total: hit.length });
  }, 400));
}

function ServerData() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<{ key: string; rows: Service[]; total: number } | null>(null);
  const key = JSON.stringify([query, sort, page]);
  const fresh = data?.key === key ? data : null;
  useEffect(() => {
    let live = true;
    loadServices(query, sort, page).then((d) => live && setData({ key, ...d }));
    return () => { live = false; };
  }, [key, query, sort, page]);
  return (
    <div style={col}>
      <FilterBar query={query} onQueryChange={(q) => { setQuery(q); setPage(0); }} placeholder="Filter services" />
      <DataTable
        {...base} rows={fresh?.rows ?? []} state={fresh ? "ready" : "loading"} pageSize={SERVER_PAGE}
        manual={{ sort, onSortChange: (s) => { setSort(s); setPage(0); }, page, pageCount: Math.max(1, Math.ceil((fresh?.total ?? 0) / SERVER_PAGE)), onPageChange: setPage, total: fresh?.total ?? 0 }}
      />
    </div>
  );
}

export function DataTablePage() {
  return (
    <>
      <p>Client-side sorting, filtering, selection and pagination. Sortable headers cycle ascending and descending; empty values always sort last and show a dash. Selections survive filtering and the footer counts the hidden ones.</p>
      <h2>Full table</h2>
      <Frames><Interactive /></Frames>
      <h2>States</h2>
      <Frames>
        <div style={col}>
          <DataTable {...base} label="Loading services" state="loading" selectable />
          <DataTable {...base} label="Empty services" rows={[]} empty={emptyCopy} />
          <DataTable {...base} label="Failed services" state="error" error="Could not load services. The API timed out after 10 seconds." onRetry={() => {}} />
        </div>
      </Frames>
      <h2>Selection across filtering</h2>
      <p>Filtered to us-east with worker (eu-central) and webhooks selected: the header checkbox is mixed and acts on visible rows only.</p>
      <Frames><DataTable {...base} selectable selected={new Set(["worker", "webhooks"])} onSelectedChange={() => {}} globalFilter="us-east" /></Frames>
      <h2>Missing values</h2>
      <p>mailer is paused and has no p95: the cell shows a dash in ink-3, and it sorts last in both directions.</p>
      <Frames><DataTable {...base} columns={[columns[0]!, columns[4]!]} /></Frames>
      <h2>Column rules</h2>
      <Frames><DataTable {...base} columnRules /></Frames>
      <h2>Compact density</h2>
      <Frames><DataTable {...base} density="compact" selectable selected={new Set(["auth"])} onSelectedChange={() => {}} /></Frames>
      <h2>Pagination</h2>
      <Frames>
        <div style={col}>
          <Paged />
          <Pagination aria-label="First page" page={0} pageCount={3} onPageChange={() => {}} />
          <Pagination aria-label="Middle page" page={1} pageCount={3} onPageChange={() => {}} />
          <Pagination aria-label="Last page" page={2} pageCount={3} onPageChange={() => {}} />
        </div>
      </Frames>
      <h2>Columns, widths and row links</h2>
      <p>Drag a header edge (or focus it and press the arrow keys) to resize; double-click an edge for automatic widths again. The Columns menu shows and hides columns; p95 starts hidden and Requests sorts descending first. With <code>storageKey</code> both frames share one stored layout, so it survives a reload. Rows link to <code>rowHref</code>.</p>
      <Frames><Layout /></Frames>
      <pre><code>{`const columns: Column<Service>[] = [
  { id: "name", header: "Service", cell: (s) => s.name, sortValue: (s) => s.name },
  { id: "req", header: "Requests", cell: (s) => s.req, sortValue: (s) => s.req, numeric: true, firstSort: "desc", hideable: true },
  { id: "p95", header: "p95", cell: (s) => s.p95, sortValue: (s) => s.p95, numeric: true, hideable: true, defaultHidden: true },
];

<DataTable label="Services" rows={rows} columns={columns} getRowId={(s) => s.id}
  resizable storageKey="services" rowHref={(s) => \`/services/\${s.id}\`} onRowNavigate={(href) => router.push(href)} />`}</code></pre>
      <h2>Server data</h2>
      <p>With <code>manual</code>, rows render exactly as given and the table only reports sort and page intent. Here a fake loader answers after 400 ms; the filter bar debounces by 200&nbsp;ms.</p>
      <Frames><ServerData /></Frames>
      <pre><code>{`<DataTable label="Services" rows={pageRows} columns={columns} getRowId={(s) => s.id}
  manual={{ sort, onSortChange: setSort, page, pageCount, onPageChange: setPage, total }} />`}</code></pre>
      <pre><code>{`import { DataTable, type Column } from "@a31labs/rax/data-table";

const columns: Column<Service>[] = [
  { id: "name", header: "Service", cell: (s) => s.name, subtitle: (s) => s.desc, sortValue: (s) => s.name },
  { id: "p95", header: "p95", cell: (s) => s.p95 == null ? null : \`\${s.p95} ms\`, sortValue: (s) => s.p95, numeric: true },
];

<DataTable label="Services" rows={rows} columns={columns} getRowId={(s) => s.id}
  state={isLoading ? "loading" : error ? "error" : "ready"} error="Could not load services." onRetry={refetch}
  empty={{ title: "No services yet", action: <Button>New service</Button> }}
  selectable selected={selected} onSelectedChange={setSelected}
  globalFilter={query} pageSize={25} />`}</code></pre>
    </>
  );
}
