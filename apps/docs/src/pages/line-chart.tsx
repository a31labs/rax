import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage, Section } from "../ComponentPage";
import { compact, thirty, traffic } from "./chart-data";

const data = thirty.map((d) => ({ day: d.day, requests: d.requests, cached: d.cached }));
const config = { requests: { label: "Requests" }, cached: { label: "Cached" } };
const axes = (
  <>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={32} />
    <YAxis tickLine={false} axisLine={false} width="auto" tickFormatter={(v: number) => compact.format(v)} />
  </>
);
const week = traffic(7);

export function LineChartPage() {
  return (
    <ComponentPage
      inUse={
        <Panel title="Cache hits" description="Last 30 days" className="docs-fill">
          <ChartContainer config={config} label="Requests and cached requests per day, last 30 days">
            <LineChart data={data}>
              {axes}
              <ChartTooltip />
              <ChartLegend />
              <Line isAnimationActive={false} dataKey="requests" type="monotone" stroke={chartVar("requests")} strokeWidth={2} dot={false} />
              <Line isAnimationActive={false} dataKey="cached" type="monotone" stroke={chartVar("cached")} strokeWidth={2} dot={false} />
            </LineChart>
          </ChartContainer>
        </Panel>
      }
      variants={
        <div className="docs-gallery">
          <figure>
            <figcaption>With dots, 7 days</figcaption>
            <ChartContainer config={{ requests: { label: "Requests" } }} label="Requests per day, last 7 days, with points" height={200}>
              <LineChart data={week}>
                {axes}
                <ChartTooltip />
                <Line isAnimationActive={false} dataKey="requests" stroke={chartVar("requests")} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ChartContainer>
          </figure>
        </div>
      }
      code={`<ChartContainer config={config} label="Requests and cached requests per day">
  <LineChart data={data}>
    <ChartTooltip />
    <ChartLegend />
    <Line isAnimationActive={false} dataKey="requests" stroke={chartVar("requests")} strokeWidth={2} dot={false} />
    <Line isAnimationActive={false} dataKey="cached" stroke={chartVar("cached")} strokeWidth={2} dot={false} />
  </LineChart>
</ChartContainer>`}
    >
      <Section title="Data alternative">
        <p className="docs-note">About 58% of requests are served from cache on every day, so the two lines move together and stay a constant distance apart.</p>
      </Section>
    </ComponentPage>
  );
}
