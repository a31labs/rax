import { Tracker, type TrackerItem } from "@a31labs/rax/tracker";
import { ComponentPage } from "../ComponentPage";

// 40 checks, a short outage and one slow check near the end.
const checks: TrackerItem[] = Array.from({ length: 40 }, (_, i) => {
  const tone = i === 31 || i === 32 ? "danger" : i === 36 ? "warn" : "ok";
  return { key: String(i), tone, label: `Check ${i + 1}: ${tone === "ok" ? "up" : tone === "warn" ? "degraded" : "down"}` };
});
const days: TrackerItem[] = Array.from({ length: 30 }, (_, i) => ({ key: `d${i}`, tone: i === 12 ? "warn" : i < 3 ? "idle" : "ok", label: `Day ${i + 1}` }));

export function TrackerPage() {
  return (
    <ComponentPage
      inUse={<Tracker label="api.example.com: last 40 checks, 2 down, 1 degraded" items={checks} slots={50} />}
      variants={
        <div style={{ display: "grid", gap: 16 }}>
          <Tracker label="Last 30 days: 26 with checks, 1 below 99.9%" items={days} height={32} />
          <Tracker label="Last 12 checks" items={checks.slice(-12)} slots={20} height={16} />
        </div>
      }
      code={`<Tracker
  label="api.example.com: last 40 checks, 2 down, 1 degraded"
  items={checks.map((c) => ({ key: c.id, tone: c.ok ? "ok" : "danger", label: \`\${c.time}: \${c.status}\` }))}
  slots={50}
/>`}
    />
  );
}
