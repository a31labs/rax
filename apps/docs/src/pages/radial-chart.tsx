import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartContainer, ChartTooltip, chartVar } from "@a31labs/rax/chart";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage, Section } from "../ComponentPage";

const config = { used: { label: "Used" } };
const Radial = ({ value, height = 200 }: { value: number; height?: number }) => (
  <div className="docs-donut">
    <ChartContainer config={config} label={`Monthly request quota, ${value}% used`} height={height}>
      <RadialBarChart data={[{ used: value }]} innerRadius="70%" outerRadius="100%" startAngle={90} endAngle={-270}>
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <ChartTooltip />
        <RadialBar isAnimationActive={false} dataKey="used" fill={chartVar("used")} background={{ fill: "var(--rax-surface-3)" }} cornerRadius={6} />
      </RadialBarChart>
    </ChartContainer>
    <div className="docs-donut__total" aria-hidden><strong>{value}%</strong><span>of quota</span></div>
  </div>
);

export function RadialChartPage() {
  return (
    <ComponentPage
      inUse={<Panel title="Request quota" description="November" className="docs-fill"><Radial value={72} height={240} /></Panel>}
      variants={<div className="docs-gallery"><figure><figcaption>Low</figcaption><Radial value={18} /></figure><figure><figcaption>Nearly full</figcaption><Radial value={94} /></figure></div>}
      code={`<ChartContainer config={{ used: { label: "Used" } }} label="Monthly request quota, 72% used">
  <RadialBarChart data={[{ used: 72 }]} innerRadius="70%" startAngle={90} endAngle={-270}>
    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
    <RadialBar isAnimationActive={false} dataKey="used" fill={chartVar("used")} background cornerRadius={6} />
  </RadialBarChart>
</ChartContainer>`}
    >
      <Section title="Data alternative">
        <p className="docs-note">7.2 million of 10 million monthly requests used (72%). Use a radial chart for one value against a target only.</p>
      </Section>
    </ComponentPage>
  );
}
