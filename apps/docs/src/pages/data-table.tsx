import { Badge, type BadgeProps } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { type Column, DataTable } from "@a31labs/rax/data-table";
import { FilterBar } from "@a31labs/rax/filter-bar";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { useEffect, useState } from "react";
import { ComponentPage, Section } from "../ComponentPage";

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
  { id: "region", header: "Region", cell: (s) => s.region, sortValue: (s) => s.region, hideBelow: "md" },
  { id: "req", header: "Requests, 24 h", cell: (s) => fmt.format(s.req), sortValue: (s) => s.req, numeric: true },
  { id: "p95", header: "p95", cell: (s) => (s.p95 == null ? null : `${s.p95} ms`), sortValue: (s) => s.p95, numeric: true },
];
const base = { label: "Services", rows: services, columns, getRowId: (s: Service) => s.id };
const emptyCopy = { title: "No services yet", description: "Services you create appear here with their health and traffic.", action: <Button variant="primary" size="sm">New service</Button> };

function LoadMore() {
  const [count, setCount] = useState(3);
  return <DataTable {...base} label="Recent services" rows={services.slice(0, count)} manual={{ onLoadMore: () => setCount((c) => c + 3), hasMore: count < services.length }} />;
}

type View = "full" | "loading" | "empty" | "error";
const views = (["full", "loading", "empty", "error"] as const).map((v) => ({ value: v, label: v[0]!.toUpperCase() + v.slice(1) }));

function Interactive() {
  const [view, setView] = useState<View>("full");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() => new Set(["worker"]));
  return (
    <div className="docs-stack docs-stack--fill">
      <DataTable
        {...base}
        toolbar={
          <FilterBar query={query} onQueryChange={setQuery} placeholder="Filter services">
            <span className="docs-screen__state"><span aria-hidden>State</span><SegmentedControl label="Table state" value={view} onValueChange={setView} items={views} /></span>
          </FilterBar>
        }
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
    <div className="docs-stack docs-stack--fill">
      <p className="docs-note">Drag a header edge (or focus it and use the arrow keys) to resize; double-click resets. The button at the end of the header row hides and reorders columns (drag a grip, or focus it and use the arrow keys; p95 starts hidden), Requests sorts descending first, and the layout is stored under <code>storageKey</code>.</p>
      <DataTable {...base} columns={layoutColumns} resizable reorderable storageKey="docs-services"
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
    <div className="docs-stack docs-stack--fill">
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
    <ComponentPage
      inUse={<Layout />}
      variants={
        <div className="docs-stack docs-stack--fill">
          <DataTable {...base} label="Compact services" density="compact" columnRules />
          <DataTable {...base} label="Missing values" columns={[columns[0]!, columns[4]!]} />
        </div>
      }
      states={
        <div className="docs-stack docs-stack--fill">
          <DataTable {...base} label="Loading services" state="loading" selectable />
          <DataTable {...base} label="Empty services" rows={[]} empty={emptyCopy} />
          <DataTable {...base} label="Failed services" state="error" error="Could not load services. The API timed out after 10 seconds." onRetry={() => {}} />
        </div>
      }
      code={`import { DataTable, type Column } from "@a31labs/rax/data-table";

const columns: Column<Service>[] = [
  { id: "name", header: "Service", cell: (s) => s.name, subtitle: (s) => s.desc, sortValue: (s) => s.name },
  { id: "req", header: "Requests", cell: (s) => s.req, sortValue: (s) => s.req, numeric: true, firstSort: "desc", hideable: true },
  { id: "p95", header: "p95", cell: (s) => s.p95 == null ? null : \`\${s.p95} ms\`, sortValue: (s) => s.p95, numeric: true, hideable: true, defaultHidden: true },
];

<DataTable label="Services" rows={rows} columns={columns} getRowId={(s) => s.id}
  state={isLoading ? "loading" : error ? "error" : "ready"} error="Could not load services." onRetry={refetch}
  empty={{ title: "No services yet", action: <Button>New service</Button> }}
  selectable selected={selected} onSelectedChange={setSelected}
  globalFilter={query} pageSize={25}
  resizable reorderable storageKey="services" rowHref={(s) => \`/services/\${s.id}\`} onRowNavigate={(href) => router.push(href)} />

// server data: rows render as given, the table reports sort and page intent
<DataTable label="Services" rows={pageRows} columns={columns} getRowId={(s) => s.id}
  manual={{ sort, onSortChange: setSort, page, pageCount, onPageChange: setPage, total }} />`}
    >
      <Section title="Filtering, loading and error" note="Type to filter and switch the table state. Selection survives filtering.">
        <Interactive />
      </Section>
      <Section title="Selection across filtering" note="Filtered to us-east with worker (eu-central) and webhooks selected: the header checkbox is mixed and acts on visible rows only.">
        <DataTable {...base} label="Filtered services" selectable selected={new Set(["worker", "webhooks"])} onSelectedChange={() => {}} globalFilter="us-east" />
      </Section>
      <Section title="Pages" note="Three rows per page. Selection survives paging.">
        <Paged />
      </Section>
      <Section title="Expandable rows and page size" note={<><code>renderExpanded</code> adds a chevron per row; <code>pageSizeOptions</code> adds a Rows per page select and the row range.</>}>
        <DataTable {...base} label="Expandable services" pageSize={3} pageSizeOptions={[3, 5, 10]} renderExpanded={(s) => <p>{s.desc}</p>} />
      </Section>
      <Section title="Server data" note={<>With <code>manual</code> a fake loader answers after 400 ms; the filter debounces by 200 ms.</>}>
        <ServerData />
      </Section>
      <Section title="Load more" note={<>Append-style <code>manual</code> without <code>sort</code> or <code>total</code>: headers are plain and the footer counts the loaded rows.</>}>
        <LoadMore />
      </Section>
    </ComponentPage>
  );
}
