import { BarList } from "@a31labs/rax/bar-list";
import { CodeBlock } from "@a31labs/rax/code-block";
import { Progress } from "@a31labs/rax/progress";
import { RelativeTime } from "@a31labs/rax/relative-time";
import { Sparkline } from "@a31labs/rax/sparkline";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Frames } from "../Frames";

const row = { display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" } as const;
const col = { display: "grid", gap: 16, minWidth: 280 } as const;
const now = Date.now();
const pages = [
  { label: "/", value: 4210, href: "#" },
  { label: "/docs/getting-started", value: 2380, href: "#" },
  { label: "/pricing", value: 1460, href: "#" },
  { label: "/blog/a-very-long-post-title-that-truncates-with-an-ellipsis", value: 820, href: "#" },
  { label: "/changelog", value: 310, href: "#" },
  { label: "/about", value: 120, href: "#" },
];
const json = `{
  "service": "api",
  "replicas": 3,
  "region": "eu-central-1"
}`;

export function DataDisplayPage() {
  return (
    <>
      <p>Compact ways to show numbers, time and code inside panels, stats and table cells.</p>
      <h2>Progress</h2>
      <Frames>
        <div style={col}>
          <Progress label="Uploading" value={42} />
          <Progress label="Steps done" value={3} max={5} valueLabel="3 of 5" tone="ok" />
          <Progress label="Storage" value={88} valueLabel="4.4 GB of 5 GB" tone="warn" />
          <Progress label="Error budget used" value={97} tone="danger" />
          <Progress label="Preparing" value={null} />
        </div>
      </Frames>
      <h2>BarList</h2>
      <Frames>
        <div style={col}>
          <BarList label="Top pages" items={pages} showShare limit={4} />
          <BarList label="Referrers" items={[{ label: "google.com", value: 912 }, { label: "github.com", value: 403 }, { label: "Direct", value: 88 }]} />
        </div>
      </Frames>
      <h2>Sparkline</h2>
      <Frames>
        <div style={col}>
          <div style={row}>
            <Sparkline label="Requests, last 7 days: rising from 12 to 40" data={[12, 18, 15, 22, 30, 28, 40]} />
            <Sparkline label="Errors, last 7 days: falling from 9 to 1" data={[9, 7, 8, 4, 3, 2, 1]} area />
            <Sparkline label="Latency, flat at 120 ms" data={[120, 120, 120]} />
            <Sparkline label="Single sample" data={[5]} />
          </div>
          <StatGrid aria-label="Traffic">
            <Stat label="Requests" value={<span style={row}>40k <Sparkline label="Requests, last 7 days: rising" data={[12, 18, 15, 22, 30, 28, 40]} area /></span>} />
          </StatGrid>
        </div>
      </Frames>
      <h2>RelativeTime</h2>
      <Frames>
        <ul style={{ ...col, margin: 0 }}>
          <li>Deployed <RelativeTime date={now - 5 * 60_000} /></li>
          <li>Created <RelativeTime date={now - 3 * 86_400_000} /></li>
          <li>Expires <RelativeTime date={now + 2 * 86_400_000} /></li>
        </ul>
      </Frames>
      <h2>CodeBlock</h2>
      <Frames>
        <div style={col}>
          <CodeBlock title="config.json" language="json" code={json} />
          <CodeBlock code="pnpm add @a31labs/rax react react-dom lucide-react" />
          <CodeBlock title="Wrapped" wrap code={"curl -H 'Authorization: Bearer rax_live_0123456789abcdef0123456789abcdef' https://api.example.com/v1/services?include=replicas,regions,owners"} />
        </div>
      </Frames>
      <pre><code>{`<Progress label="Uploading" value={42} />
<Progress label="Steps" value={3} max={5} valueLabel="3 of 5" tone="ok" />
<BarList label="Top pages" items={[{ label: "/", value: 4210, href: "/" }]} showShare limit={5} />
<Sparkline label="Requests, last 7 days: rising from 12 to 40" data={[12, 18, 40]} area />
<RelativeTime date={deployedAt} />
<CodeBlock title="config.json" language="json" code={json} />`}</code></pre>
    </>
  );
}
