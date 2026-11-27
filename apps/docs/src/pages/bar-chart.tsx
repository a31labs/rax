import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage, Section } from "../ComponentPage";
import { deployConfig, errorShare, weekdays } from "./chart-data";

const surface = { stroke: "var(--rax-surface)", strokeWidth: 2 };
const grid = <CartesianGrid vertical={false} />;
const x = <XAxis dataKey="day" tickLine={false} axisLine={false} />;
const y = <YAxis tickLine={false} axisLine={false} width="auto" />;
const total = weekdays.reduce((a, d) => a + d.deploys, 0);

export function BarChartPage() {
  return (
    <ComponentPage
      inUse={
        <Panel title="Deploys" description="This week" className="docs-fill">
          <ChartContainer config={{ deploys: { label: "Deploys" } }} label="Deploys per weekday">
            <BarChart data={weekdays}>
              {grid}{x}{y}
              <ChartTooltip />
              <Bar isAnimationActive={false} dataKey="deploys" fill={chartVar("deploys")} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
      }
      variants={
        <div className="docs-gallery">
          <figure>
            <figcaption>Grouped</figcaption>
            <ChartContainer config={deployConfig} label="Deploys and rollbacks per weekday, grouped" height={200}>
              <BarChart data={weekdays}>
                {grid}{x}{y}
                <ChartTooltip />
                <ChartLegend />
                <Bar isAnimationActive={false} dataKey="deploys" fill={chartVar("deploys")} radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="rollbacks" fill={chartVar("rollbacks")} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </figure>
          <figure>
            <figcaption>Stacked</figcaption>
            <ChartContainer config={deployConfig} label="Deploys and rollbacks per weekday, stacked" height={200}>
              <BarChart data={weekdays}>
                {grid}{x}{y}
                <ChartTooltip />
                <ChartLegend />
                <Bar isAnimationActive={false} dataKey="deploys" stackId="a" fill={chartVar("deploys")} {...surface} />
                <Bar isAnimationActive={false} dataKey="rollbacks" stackId="a" fill={chartVar("rollbacks")} radius={[4, 4, 0, 0]} {...surface} />
              </BarChart>
            </ChartContainer>
          </figure>
          <figure>
            <figcaption>Horizontal</figcaption>
            <ChartContainer config={{ errors: { label: "Errors" } }} label="Errors by service, horizontal bars" height={200}>
              <BarChart data={errorShare} layout="vertical">
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="service" tickLine={false} axisLine={false} width="auto" />
                <ChartTooltip />
                <Bar isAnimationActive={false} dataKey="errors" fill={chartVar("errors")} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </figure>
        </div>
      }
      code={`<ChartContainer config={{ deploys: { label: "Deploys" } }} label="Deploys per weekday">
  <BarChart data={data}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="day" tickLine={false} axisLine={false} />
    <ChartTooltip />
    <Bar isAnimationActive={false} dataKey="deploys" fill={chartVar("deploys")} radius={[4, 4, 0, 0]} />
  </BarChart>
</ChartContainer>`}
    >
      <Section title="Data alternative">
        <table className="docs-tokens">
          <caption>Deploys and rollbacks per weekday</caption>
          <thead><tr><th>Day</th><th>Deploys</th><th>Rollbacks</th></tr></thead>
          <tbody>{weekdays.map((d) => <tr key={d.day}><th scope="row">{d.day}</th><td>{d.deploys}</td><td>{d.rollbacks}</td></tr>)}</tbody>
          <tfoot><tr><th scope="row">Total</th><td>{total}</td><td>{weekdays.reduce((a, d) => a + d.rollbacks, 0)}</td></tr></tfoot>
        </table>
        <p className="docs-note">Errors by service: {errorShare.map((s) => `${s.service} ${s.errors}`).join(", ")}.</p>
      </Section>
    </ComponentPage>
  );
}
