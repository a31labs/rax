import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, chartVar } from "@a31labs/rax/chart";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage, Section } from "../ComponentPage";
import { deployConfig, weekdays } from "./chart-data";

export function ChartTooltipPage() {
  return (
    <ComponentPage
      inUse={
        <Panel title="Deploys" description="Hover or focus a bar" className="docs-fill">
          <ChartContainer config={deployConfig} label="Deploys and rollbacks per weekday">
            <BarChart data={weekdays} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <ChartTooltip defaultIndex={3} />
              <Bar isAnimationActive={false} dataKey="deploys" fill={chartVar("deploys")} radius={[4, 4, 0, 0]} />
              <Bar isAnimationActive={false} dataKey="rollbacks" fill={chartVar("rollbacks")} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
      }
      variants={
        <div className="docs-stack">
          <p className="docs-note">The panel is plain markup, so it also renders on its own. Outside a container no config is known, so keys show raw with a neutral key, and missing values show a dash.</p>
          <ChartTooltipContent
            active
            label="Thursday"
            payload={[{ graphicalItemId: "x", dataKey: "deploys", name: "deploys", value: 24 }, { graphicalItemId: "x", dataKey: "rollbacks", name: "rollbacks", value: 3 }, { graphicalItemId: "x", dataKey: "hotfix", name: "hotfix", value: undefined }]}
          />
        </div>
      }
      code={`<ChartTooltip formatter={(value) => \`\${value} deploys\`} />
// custom content: <ChartTooltip content={<MyTooltip />} /> and read colours with useChartConfig()`}
    >
      <Section title="Props">
        <p className="docs-note"><code>formatter(value, key)</code> formats each value; <code>hideLabel</code> drops the heading. Text is always ink, never the series colour.</p>
      </Section>
    </ComponentPage>
  );
}
