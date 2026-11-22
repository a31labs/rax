import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartLegend, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage, Section } from "../ComponentPage";
import { errorConfig, errorShare, errorTotal } from "./chart-data";

const slice = { stroke: "var(--rax-surface)", strokeWidth: 2 };

function Donut({ inner, height = 240, center }: { inner: number; height?: number; center?: boolean }) {
  return (
    <div className="docs-donut">
      <ChartContainer config={errorConfig} label="Errors by service" height={height}>
        <PieChart>
          <ChartTooltip />
          <ChartLegend itemSorter={null} />
          <Pie isAnimationActive={false} data={errorShare} dataKey="errors" nameKey="service" innerRadius={inner} outerRadius="85%" {...slice}>
            {errorShare.map((s) => <Cell key={s.service} fill={chartVar(s.service)} />)}
          </Pie>
        </PieChart>
      </ChartContainer>
      {center && <div className="docs-donut__total" aria-hidden><strong>{errorTotal}</strong><span>errors</span></div>}
    </div>
  );
}

export function PieChartPage() {
  return (
    <ComponentPage
      inUse={<Panel title="Errors by service" description="Last 24 hours" className="docs-wide"><Donut inner={64} center /></Panel>}
      variants={<div className="docs-gallery"><figure><figcaption>Pie</figcaption><Donut inner={0} height={220} /></figure></div>}
      code={`<ChartContainer config={config} label="Errors by service">
  <PieChart>
    <ChartTooltip />
    <ChartLegend itemSorter={null} />
    <Pie isAnimationActive={false} data={data} dataKey="errors" nameKey="service" innerRadius={64} stroke="var(--rax-surface)" strokeWidth={2}>
      {data.map((s) => <Cell key={s.service} fill={chartVar(s.service)} />)}
    </Pie>
  </PieChart>
</ChartContainer>`}
    >
      <Section title="Data alternative">
        <p className="docs-note">{errorTotal} errors in 24 hours: {errorShare.map((s) => `${s.service} ${Math.round((s.errors / errorTotal) * 100)}%`).join(", ")}. Five slices is the practical maximum; fold the rest into "Other".</p>
      </Section>
    </ComponentPage>
  );
}
