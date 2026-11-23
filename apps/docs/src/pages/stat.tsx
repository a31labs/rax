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
      variants={
        <StatGrid separate>
          <Stat label="Open issues" value="12" href="#issues" size="lg" tone="danger" hint="3 new today" />
          <Stat label="Expiring certificates" value="2" href="#certs" size="lg" tone="warn" />
          <Stat label="Monitors up" value="48" href="#monitors" size="lg" />
        </StatGrid>
      }
      code={`<StatGrid>
  <Stat label="Uptime" value="99.94%" />
  <Stat label="p95 latency" value="118 ms" />
</StatGrid>

<Stat label="Open issues" value="12" href="/issues?status=open" tone="danger" size="lg" />`}
    />
  );
}
