import { type Column, DataTable } from "@a31labs/rax/data-table";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { useState } from "react";
import { compact, fmt, traffic } from "../pages/chart-data";

const ranges = (["7", "30", "90"] as const).map((v) => ({ value: v, label: `${v} d` }));
type Range = (typeof ranges)[number]["value"];
// scale factors keep the numbers plausible for each window
const SCALE: Record<Range, number> = { 7: 1, 30: 4.1, 90: 12.4 };

const services = [
  { service: "gateway", requests: 812400 },
  { service: "auth", requests: 201900 },
  { service: "worker", requests: 154200 },
  { service: "search", requests: 64300 },
  { service: "webhooks", requests: 31800 },
];
const regions = [
  { region: "Europe", share: 52 },
  { region: "North America", share: 29 },
  { region: "Asia", share: 14 },
  { region: "Other", share: 5 },
];
type Endpoint = { path: string; method: string; requests: number; errors: number; p95: number };
const endpoints: Endpoint[] = [
  { path: "/v1/sessions", method: "POST", requests: 412300, errors: 0.2, p95: 38 },
  { path: "/v1/projects", method: "GET", requests: 268900, errors: 0.1, p95: 52 },
  { path: "/v1/search", method: "GET", requests: 154800, errors: 0.6, p95: 87 },
  { path: "/v1/invoices", method: "GET", requests: 61200, errors: 2.4, p95: 410 },
  { path: "/v1/webhooks/deliver", method: "POST", requests: 31800, errors: 1.1, p95: 124 },
];
const columns: Column<Endpoint>[] = [
  { id: "path", header: "Endpoint", cell: (e) => e.path, subtitle: (e) => e.method, sortValue: (e) => e.path },
  { id: "req", header: "Requests", cell: (e) => fmt.format(e.requests), sortValue: (e) => e.requests, numeric: true },
  { id: "err", header: "Error rate", cell: (e) => `${e.errors.toFixed(1)}%`, sortValue: (e) => e.errors, numeric: true },
  { id: "p95", header: "p95", cell: (e) => `${e.p95} ms`, sortValue: (e) => e.p95, numeric: true },
];

const trafficConfig = { requests: { label: "Requests" } };
const serviceConfig = { requests: { label: "Requests" } };
const regionConfig = Object.fromEntries(regions.map((r) => [r.region, { label: r.region }]));

export function AnalyticsScreen() {
  const [range, setRange] = useState<Range>("30");
  const days = Number(range);
  const data = traffic(days);
  const total = data.reduce((a, d) => a + d.requests, 0);
  const errors = data.reduce((a, d) => a + d.errors, 0);
  const visitors = Math.round(total / 6.3);
  const scale = SCALE[range];
  return (
    <div className="docs-screen">
      <PageHeader title="Overview" actions={<SegmentedControl label="Time range" value={range} onValueChange={setRange} items={ranges} />} />
      <StatGrid>
        <Stat label="Visitors" value={fmt.format(visitors)} />
        <Stat label="Requests" value={compact.format(total)} />
        <Stat label="Error rate" value={`${((errors / total) * 100).toFixed(2)}%`} />
        <Stat label="p95 latency" value={`${range === "7" ? 112 : range === "30" ? 118 : 124} ms`} />
      </StatGrid>
      <Panel title="Traffic" description={`Requests per day, last ${days} days`}>
        <ChartContainer config={trafficConfig} label={`Requests per day, last ${days} days`}>
          <AreaChart data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={32} />
            <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={(v: number) => compact.format(v)} />
            <ChartTooltip />
            <Area isAnimationActive={false} dataKey="requests" type="monotone" stroke={chartVar("requests")} fill={chartVar("requests")} fillOpacity={0.12} strokeWidth={2} />
          </AreaChart>
        </ChartContainer>
      </Panel>
      <div className="docs-screen__split">
        <Panel title="Requests by service" description={`Last ${days} days`}>
          <ChartContainer config={serviceConfig} label="Requests by service" height={220}>
            <BarChart data={services.map((s) => ({ ...s, requests: Math.round(s.requests * scale / 4.1) }))} layout="vertical">
              <CartesianGrid horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v: number) => compact.format(v)} />
              <YAxis type="category" dataKey="service" tickLine={false} axisLine={false} width={76} />
              <ChartTooltip />
              <Bar isAnimationActive={false} dataKey="requests" fill={chartVar("requests")} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
        <Panel title="Traffic by region" description="Share of requests">
          <ChartContainer config={regionConfig} label="Traffic by region" height={220}>
            <PieChart>
              <ChartTooltip />
              <ChartLegend itemSorter={null} />
              <Pie isAnimationActive={false} data={regions} dataKey="share" nameKey="region" innerRadius={52} outerRadius="85%" stroke="var(--rax-surface)" strokeWidth={2}>
                {regions.map((r) => <Cell key={r.region} fill={chartVar(r.region)} />)}
              </Pie>
            </PieChart>
          </ChartContainer>
        </Panel>
      </div>
      <DataTable label="Top endpoints" title="Top endpoints" rows={endpoints} columns={columns} getRowId={(e) => e.path} />
    </div>
  );
}
