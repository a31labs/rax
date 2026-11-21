import { Stat, StatGrid } from "@a31labs/rax/stat";
import { ComponentPage } from "../ComponentPage";

export function StatPage() {
  return (
    <ComponentPage
      inUse={
        <StatGrid>
          <Stat label="Uptime" value="99.94%" />
          <Stat label="Requests, 24 h" value="1,285,300" />
          <Stat label="p95 latency" value="118 ms" />
          <Stat label="Failing services" value="1" />
        </StatGrid>
      }
      code={`<StatGrid>
  <Stat label="Uptime" value="99.94%" />
  <Stat label="p95 latency" value="118 ms" />
</StatGrid>`}
    />
  );
}
