import { AppShell } from "@a31labs/rax/app-shell";
import { Avatar } from "@a31labs/rax/avatar";
import { type Column, DataTable } from "@a31labs/rax/data-table";
import { nav } from "./Workspace";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Activity, ChartColumn, ChartLine, Globe, Route } from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "@a31labs/rax/date-picker";
import { compact, fmt, traffic } from "../pages/chart-data";

const ranges = [...(["7", "30", "90"] as const).map((v) => ({ value: v, label: `${v} d` })), { value: "custom", label: "Custom" }];
type Range = "7" | "30" | "90" | "custom";
const TODAY = "2026-11-22";
const DAY = 86400000;
const DATA_DAYS = 365;
const FIRST = new Date(Date.parse(TODAY) - (DATA_DAYS - 1) * DAY).toISOString().slice(0, 10);
const fmtRange = (r: { from: string; to: string }) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).formatRange(Date.parse(r.from), Date.parse(r.to));

// shares of the range total; the rest is traffic to smaller services
const services = [
  { service: "gateway", share: 0.6 },
  { service: "auth", share: 0.15 },
  { service: "worker", share: 0.115 },
  { service: "search", share: 0.05 },
  { service: "webhooks", share: 0.025 },
];
const regions = [
  { region: "Europe", share: 52 },
  { region: "North America", share: 29 },
  { region: "Asia", share: 14 },
  { region: "Other", share: 5 },
];
type Endpoint = { path: string; method: string; requests: number; errors: number; p95: number };
const endpointShares = [["/v1/sessions", "POST", 0.3, 0.2, 38], ["/v1/projects", "GET", 0.19, 0.1, 52], ["/v1/search", "GET", 0.11, 0.6, 87], ["/v1/invoices", "GET", 0.045, 2.4, 410], ["/v1/webhooks/deliver", "POST", 0.025, 1.1, 124]] as const;
const columns: Column<Endpoint>[] = [
  { id: "path", header: "Endpoint", cell: (e) => e.path, subtitle: (e) => e.method, sortValue: (e) => e.path },
  { id: "req", header: "Requests", cell: (e) => fmt.format(e.requests), sortValue: (e) => e.requests, numeric: true },
  { id: "err", header: "Error rate", cell: (e) => `${e.errors.toFixed(1)}%`, sortValue: (e) => e.errors, numeric: true },
  { id: "p95", header: "p95", cell: (e) => `${e.p95} ms`, sortValue: (e) => e.p95, numeric: true },
];

const trafficConfig = { requests: { label: "Requests" } };
const serviceConfig = { requests: { label: "Requests" } };
const regionConfig = Object.fromEntries(regions.map((r) => [r.region, { label: r.region }]));

function Overview() {
  const [range, setRange] = useState<Range>("30");
  const [custom, setCustom] = useState<{ from: string; to: string } | null>({ from: "2026-11-01", to: "2026-11-14" });
  const all = traffic(DATA_DAYS);
  const sel = range === "custom" ? custom : null;
  // a custom range slices the same daily series by its actual dates
  const data = sel ? all.slice(Math.round((Date.parse(sel.from) - Date.parse(FIRST)) / DAY), Math.round((Date.parse(sel.to) - Date.parse(FIRST)) / DAY) + 1) : traffic(Number(range));
  const days = data.length;
  const what = range === "custom" ? (sel ? fmtRange(sel) : "") : `last ${days} days`;
  const picker = range === "custom" && <DateRangePicker defaultOpen aria-label="Custom range" value={custom} onValueChange={setCustom} today={TODAY} min={FIRST} max={TODAY} locale="en" />;
  if (range === "custom" && !sel) {
    return (
      <div className="docs-screen">
        <PageHeader level={2} icon={<ChartLine />} title="Overview" actions={<>{picker}<SegmentedControl label="Time range" value={range} onValueChange={(v) => setRange(v as Range)} items={ranges} /></>} />
        <p className="docs-note">Pick a range to see traffic.</p>
      </div>
    );
  }
  const total = data.reduce((a, d) => a + d.requests, 0);
  const errors = data.reduce((a, d) => a + d.errors, 0);
  const visitors = Math.round(total / 6.3);
  const serviceData = services.map((s) => ({ service: s.service, requests: Math.round(total * s.share) }));
  const rows: Endpoint[] = endpointShares.map(([path, method, share, err, p95]) => ({ path, method, requests: Math.round(total * share), errors: err, p95 }));
  const peak = data.reduce((a, d) => (d.requests > a.requests ? d : a));
  return (
    <div className="docs-screen">
      <PageHeader level={2} icon={<ChartLine />} title="Overview" actions={<>
        {picker}
        <SegmentedControl label="Time range" value={range} onValueChange={(v) => setRange(v as Range)} items={ranges} />
      </>} />
      <StatGrid>
        <Stat label="Visitors" value={fmt.format(visitors)} />
        <Stat label="Requests" value={compact.format(total)} />
        <Stat label="Error rate" value={`${((errors / total) * 100).toFixed(2)}%`} />
        <Stat label="p95 latency" value={`${days <= 7 ? 112 : days <= 30 ? 118 : 124} ms`} />
      </StatGrid>
      <Panel icon={<Activity />} title="Traffic" description={`Requests per day, ${what}`}>
        <ChartContainer config={trafficConfig} label={`Requests per day, ${what}`}>
          <AreaChart data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={32} />
            <YAxis tickLine={false} axisLine={false} width="auto" tickFormatter={(v: number) => compact.format(v)} />
            <ChartTooltip />
            <Area isAnimationActive={false} dataKey="requests" type="monotone" stroke={chartVar("requests")} fill={chartVar("requests")} fillOpacity={0.12} strokeWidth={2} />
          </AreaChart>
        </ChartContainer>
        <p className="docs-note">Peak: {fmt.format(peak.requests)} requests on {peak.day}.</p>
      </Panel>
      <div className="docs-screen__split">
        <Panel icon={<ChartColumn />} title="Requests by service" description={`${what[0]!.toUpperCase()}${what.slice(1)}`}>
          <ChartContainer config={serviceConfig} label="Requests by service" height={220}>
            <BarChart data={serviceData} layout="vertical">
              <CartesianGrid horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v: number) => compact.format(v)} />
              <YAxis type="category" dataKey="service" tickLine={false} axisLine={false} width="auto" />
              <ChartTooltip />
              <Bar isAnimationActive={false} dataKey="requests" fill={chartVar("requests")} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
          <p className="docs-note">{serviceData[0]!.service} handles {Math.round(services[0]!.share * 100)}% of requests.</p>
        </Panel>
        <Panel icon={<Globe />} iconTone="accent-2" title="Traffic by region" description="Share of requests">
          <ChartContainer config={regionConfig} label="Traffic by region" height={220}>
            <PieChart>
              <ChartTooltip />
              <ChartLegend />
              <Pie isAnimationActive={false} data={regions} dataKey="share" nameKey="region" innerRadius={52} outerRadius="85%" stroke="var(--rax-surface)" strokeWidth={2}>
                {regions.map((r) => <Cell key={r.region} fill={chartVar(r.region)} />)}
              </Pie>
            </PieChart>
          </ChartContainer>
          <p className="docs-note">{regions.map((r) => `${r.region} ${r.share}%`).join(", ")}.</p>
        </Panel>
      </div>
      <DataTable icon={<Route />} iconTone="accent-2" label={`Top endpoints, ${what}`} title={`Top endpoints, ${what}`} rows={rows} columns={columns} getRowId={(e) => e.path} />
    </div>
  );
}

export function AnalyticsScreen() {
  return (
    <AppShell brand="Workspace" nav={nav.map((n) => ({ ...n, current: n.label === "Analytics" }))} actions={<Avatar name="Ada Lovelace" />}>
      <Overview />
    </AppShell>
  );
}
