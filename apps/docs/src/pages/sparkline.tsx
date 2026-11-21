import { Sparkline } from "@a31labs/rax/sparkline";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { ComponentPage, Row } from "../ComponentPage";

const up = [12, 18, 15, 22, 30, 28, 40];

export function SparklinePage() {
  return (
    <ComponentPage
      inUse={
        <StatGrid aria-label="Traffic">
          <Stat label="Requests" value={<Row>40k <Sparkline label="Requests, last 7 days: rising from 12 to 40" data={up} area /></Row>} />
        </StatGrid>
      }
      variants={
        <Row>
          <Sparkline label="Requests, last 7 days: rising from 12 to 40" data={up} />
          <Sparkline label="Errors, last 7 days: falling from 9 to 1" data={[9, 7, 8, 4, 3, 2, 1]} area />
        </Row>
      }
      states={
        <Row>
          <Sparkline label="Latency, flat at 120 ms" data={[120, 120, 120]} />
          <Sparkline label="Single sample" data={[5]} />
        </Row>
      }
      code={`<Sparkline label="Requests, last 7 days: rising from 12 to 40" data={[12, 18, 40]} area />`}
    />
  );
}
