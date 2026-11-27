import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { Panel } from "@a31labs/rax/panel";
import { InstallCommand } from "../InstallCommand";
import { ComponentPage, Section } from "../ComponentPage";
import { compact, fmt, stackedConfig, thirty, trafficConfig } from "./chart-data";

const axes = (
  <>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={32} />
    <YAxis tickLine={false} axisLine={false} width="auto" tickFormatter={(v: number) => compact.format(v)} />
  </>
);
const peak = thirty.reduce((a, d) => (d.requests > a.requests ? d : a));

export function AreaChartPage() {
  return (
    <ComponentPage
      inUse={
        <Panel title="Requests" description="Last 30 days" className="docs-fill">
          <ChartContainer config={trafficConfig} label="Requests per day, last 30 days">
            <AreaChart data={thirty}>
              {axes}
              <ChartTooltip />
              <Area isAnimationActive={false} dataKey="requests" type="monotone" stroke={chartVar("requests")} fill={chartVar("requests")} fillOpacity={0.12} strokeWidth={2} />
            </AreaChart>
          </ChartContainer>
        </Panel>
      }
      variants={
        <div className="docs-gallery">
          <figure>
            <figcaption>Stacked</figcaption>
            <ChartContainer config={stackedConfig} label="Cached and uncached requests per day, stacked" height={200}>
              <AreaChart data={thirty}>
                {axes}
                <ChartTooltip />
                <ChartLegend />
                <Area isAnimationActive={false} dataKey="cached" stackId="a" type="monotone" stroke={chartVar("cached")} fill={chartVar("cached")} fillOpacity={0.25} strokeWidth={2} />
                <Area isAnimationActive={false} dataKey="requests" stackId="a" type="monotone" stroke={chartVar("requests")} fill={chartVar("requests")} fillOpacity={0.25} strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </figure>
          <figure>
            <figcaption>Step</figcaption>
            <ChartContainer config={trafficConfig} label="Requests per day, step line" height={200}>
              <AreaChart data={thirty}>
                {axes}
                <ChartTooltip />
                <Area isAnimationActive={false} dataKey="requests" type="step" stroke={chartVar("requests")} fill={chartVar("requests")} fillOpacity={0.12} strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </figure>
        </div>
      }
      code={`<ChartContainer config={{ requests: { label: "Requests" } }} label="Requests per day, last 30 days">
  <AreaChart data={data}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="day" tickLine={false} axisLine={false} />
    <ChartTooltip />
    <Area isAnimationActive={false} dataKey="requests" stroke={chartVar("requests")} fill={chartVar("requests")} fillOpacity={0.12} strokeWidth={2} />
  </AreaChart>
</ChartContainer>`}
    >
      <Section title="Setup">
        <p className="docs-note">Charts are built on recharts, which is a peer dependency.</p>
        <InstallCommand block pkg="recharts" />
      </Section>
      <Section title="Data alternative">
        <p className="docs-note">Requests per day rose from {fmt.format(thirty[0]!.requests)} on {thirty[0]!.day} to a peak of {fmt.format(peak.requests)} on {peak.day}, with a dip every weekend.</p>
      </Section>
    </ComponentPage>
  );
}
