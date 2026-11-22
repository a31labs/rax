import { BASE } from "../base";
import { Alert } from "@a31labs/rax/alert";
import { AppShell } from "@a31labs/rax/app-shell";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge, type BadgeProps } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { Checkbox } from "@a31labs/rax/checkbox";
import { ConfirmDialog } from "@a31labs/rax/confirm-dialog";
import { CopyField } from "@a31labs/rax/copy-field";
import { type Column, DataTable } from "@a31labs/rax/data-table";
import { Field, useBlurValidation } from "@a31labs/rax/field";
import { FilterBar } from "@a31labs/rax/filter-bar";
import { Input } from "@a31labs/rax/input";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { Select } from "@a31labs/rax/select";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Switch } from "@a31labs/rax/switch";
import { TabPanel, Tabs } from "@a31labs/rax/tabs";
import { ToastProvider, useToast } from "@a31labs/rax/toast";
import { Cpu, Download, Plus, Server, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

type Status = "Healthy" | "Degraded" | "Failing" | "Paused";
export type Row = { name: string; desc: string; status: Status; region: string; req: number | null; p95: number | null; deploy: string };
export const ROWS: Row[] = [
  { name: "gateway",   desc: "Public HTTP entry",    status: "Healthy",  region: "eu-central", req: 812400, p95: 42,  deploy: "2026-11-20" },
  { name: "worker",    desc: "Background jobs",      status: "Degraded", region: "eu-central", req: 154200, p95: 118, deploy: "2026-11-21" },
  { name: "scheduler", desc: "Cron and timers",      status: "Healthy",  region: "us-east",    req: 8600,   p95: 9,   deploy: "2026-11-02" },
  { name: "auth",      desc: "Sessions and tokens",  status: "Healthy",  region: "eu-central", req: 201900, p95: 31,  deploy: "2026-11-18" },
  { name: "mailer",    desc: "Outbound email",       status: "Paused",   region: "us-east",    req: null,   p95: null,  deploy: "2026-10-29" },
  { name: "search",    desc: "Full-text index",      status: "Healthy",  region: "ap-south",   req: 64300,  p95: 87,  deploy: "2026-11-15" },
  { name: "billing",   desc: "Invoices and usage",   status: "Failing",  region: "eu-central", req: 12100,  p95: 410, deploy: "2026-11-21" },
  { name: "webhooks",  desc: "Delivery and retries", status: "Healthy",  region: "us-east",    req: 31800,  p95: 55,  deploy: "2026-11-12" },
];
const tone: Record<Status, BadgeProps["tone"]> = { Healthy: "ok", Degraded: "warn", Failing: "danger", Paused: "idle" };
const fmt = new Intl.NumberFormat("en");
export const columns: Column<Row>[] = [
  { id: "name", header: "Service", cell: (s) => s.name, subtitle: (s) => s.desc, sortValue: (s) => s.name },
  { id: "status", header: "Status", cell: (s) => <Badge tone={tone[s.status]}>{s.status}</Badge>, sortValue: (s) => s.status },
  { id: "region", header: "Region", cell: (s) => s.region, sortValue: (s) => s.region },
  { id: "req", header: "Requests, 24 h", cell: (s) => (s.req == null ? null : fmt.format(s.req)), sortValue: (s) => s.req, numeric: true },
  { id: "p95", header: "p95", cell: (s) => (s.p95 == null ? null : `${s.p95} ms`), sortValue: (s) => s.p95, numeric: true },
  { id: "deploy", header: "Last deploy", cell: (s) => s.deploy, sortValue: (s) => s.deploy },
];
export const nav = [
  { label: "Services", href: `${BASE}screens/workspace`, current: true },
  { label: "Deployments", href: `${BASE}screens/workspace` },
  { label: "Secrets", href: `${BASE}screens/workspace` },
  { label: "Settings", href: `${BASE}screens/workspace` },
];
export const sizes = [{ value: "small", label: "Small, 1 vCPU" }, { value: "medium", label: "Medium, 2 vCPU" }, { value: "large", label: "Large, 4 vCPU" }];
const regions = [{ value: "all", label: "All regions" }, ...["eu-central", "us-east", "ap-south"].map((r) => ({ value: r, label: r }))];
const views = (["full", "loading", "empty", "error"] as const).map((v) => ({ value: v, label: v[0]!.toUpperCase() + v.slice(1) }));
type View = (typeof views)[number]["value"];
export const validateUrl = (x: string) => (/^https?:\/\/\S+$/.test(x) ? undefined : "Enter a full URL, e.g. https://example.com/health");

function Screen() {
  const toast = useToast();
  const [view, setView] = useState<View>("full");
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(() => new Set(["worker"]));
  const [tab, setTab] = useState("overview");
  const [del, setDel] = useState(false);
  const [url, setUrl] = useState("https://worker.example.com/health");
  const { error, onBlur } = useBlurValidation(url, validateUrl);
  const [size, setSize] = useState("medium");
  const [autoscale, setAutoscale] = useState(true);
  const [alerts, setAlerts] = useState(false);
  const [saving, setSaving] = useState(false);
  const save = () => {
    if (validateUrl(url)) { onBlur(); return; }
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.show({ title: "Settings saved", description: "worker will restart with the new size.", tone: "ok" }); }, 600);
  };
  return (
    <AppShell brand="Workspace" nav={nav} actions={<Avatar name="Ada Lovelace" />}>
      <div className="docs-screen">
        <PageHeader level={2} title="Services" breadcrumbs={[{ label: "Production", href: `${BASE}screens/workspace` }, { label: "Services" }]}
          actions={<><Button><Download aria-hidden />Export</Button><Button variant="primary"><Plus aria-hidden />New service</Button></>} />
        <StatGrid>
          <Stat label="Uptime" value="99.94%" />
          <Stat label="Requests, 24 h" value="1,285,300" />
          <Stat label="p95 latency" value="118 ms" />
          <Stat label="Failing services" value="1" />
        </StatGrid>
        <DataTable
          toolbar={
            <FilterBar query={query} onQueryChange={setQuery} placeholder="Filter services">
              <Select aria-label="Region" value={region} onValueChange={setRegion} items={regions} className="docs-screen__region" />
              <span className="docs-screen__state"><span aria-hidden>State</span><SegmentedControl label="Table state" value={view} onValueChange={setView} items={views} /></span>
            </FilterBar>
          }
          icon={<Server />} title="Services" description="All services in production"
          selectable selected={selected} onSelectedChange={setSelected}
          label="Services" rows={view === "empty" ? [] : region === "all" ? ROWS : ROWS.filter((r) => r.region === region)} columns={columns} getRowId={(s) => s.name}
          state={view === "loading" ? "loading" : view === "error" ? "error" : "ready"}
          error="Could not load services. The API timed out after 10 seconds." onRetry={() => setView("full")}
          empty={{ title: "No services yet", description: "Services you create appear here with their health and traffic.", action: <Button variant="primary" size="sm">New service</Button> }}
          globalFilter={query} pageSize={8}
        />
        <div className="docs-screen__split">
          <Panel icon={<Cpu />} title="worker" description="Background jobs"
            footer={<><span className="docs-screen__push"><Button variant="danger" onClick={() => setDel(true)}>Delete service</Button></span><Button>Restart</Button></>}>
            <div className="docs-screen__stack">
              <Tabs value={tab} onValueChange={setTab} items={[{ value: "overview", label: "Overview" }, { value: "environment", label: "Environment" }, { value: "logs", label: "Logs" }]}>
                <TabPanel value="overview">
                  <KeyValueList items={[{ key: "Status", value: <Badge tone="warn">Degraded</Badge> }, { key: "Region", value: "eu-central" }, { key: "Requests, 24 h", value: "154,200" }, { key: "p95", value: "118 ms" }, { key: "Last deploy", value: "2026-11-21", mono: true }]} />
                </TabPanel>
                <TabPanel value="environment">
                  <KeyValueList items={[{ key: "NODE_ENV", value: "production", mono: true }, { key: "QUEUE_URL", value: "amqp://queue.internal", mono: true }, { key: "CONCURRENCY", value: "8", mono: true }]} />
                </TabPanel>
                <TabPanel value="logs"><pre className="docs-screen__logs">{"11:02:14 job 8842 retry 2/5\n11:02:19 job 8842 retry 3/5\n11:02:31 queue depth 1,204"}</pre></TabPanel>
              </Tabs>
              <Alert tone="warn" title="Elevated latency">p95 is 118 ms, above the 100 ms target since the last deploy.</Alert>
            </div>
          </Panel>
          <Panel icon={<SlidersHorizontal />} iconTone="accent-2" title="Settings" description="Applies to worker"
            footer={<><Button variant="ghost">Discard</Button><Button variant="primary" loading={saving} onClick={save}>Save</Button></>}>
            <div className="docs-screen__stack">
              <Field label="Health check URL" error={error}>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} onBlur={onBlur} />
              </Field>
              <div className="rax-field"><span className="rax-label">API key</span><CopyField label="API key" value="rax_live_8f2a91c4d7" /></div>
              <Field label="Instance size"><Select value={size} onValueChange={setSize} items={sizes} /></Field>
              <Checkbox label="Restart on deploy" defaultChecked />
              <Switch label="Autoscaling" checked={autoscale} onCheckedChange={setAutoscale} />
              <Switch label="Email me on failures" checked={alerts} onCheckedChange={setAlerts} />
            </div>
          </Panel>
        </div>
        <ConfirmDialog open={del} onOpenChange={setDel} title="Delete service" description="The worker service will be removed. This cannot be undone." confirmLabel="Delete service" onConfirm={() => { toast.show({ title: "worker deleted", tone: "danger" }); }} />
      </div>
    </AppShell>
  );
}

export function WorkspaceScreen() {
  return <ToastProvider><Screen /></ToastProvider>;
}
