import { Timeline } from "@a31labs/rax/timeline";
import { GitCommitHorizontal, Rocket } from "lucide-react";
import { ComponentPage } from "../ComponentPage";

const events = [
  { id: "1", title: "Deploy succeeded", time: "2 min ago", description: "v1.4.2 is live in Frankfurt.", tone: "ok" },
  { id: "2", title: "Health check slow", time: "9 min ago", description: "p95 latency above 800ms.", tone: "warn" },
  { id: "3", title: "Build failed", time: "1 h ago", tone: "danger" },
  { id: "4", title: "Release created", time: "2 h ago", icon: <Rocket />, tone: "accent" },
  { id: "5", title: "Preview environment opened", time: "3 h ago", tone: "accent-2" },
  { id: "6", title: "Autoscaler added a replica", time: "5 h ago", tone: "info" },
  { id: "7", title: "Commit pushed by Dana", time: "Yesterday", icon: <GitCommitHorizontal /> },
  { id: "8", title: "Project created", time: "Mar 3" },
] as const;

export function TimelinePage() {
  return (
    <ComponentPage
      inUse={<Timeline items={[...events]} />}
      code={`<Timeline items={[{ id: "1", title: "Deployed", time: "2 min ago", tone: "ok" }]} />`}
    />
  );
}
