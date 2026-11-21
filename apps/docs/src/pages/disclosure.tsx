import { Accordion } from "@a31labs/rax/accordion";
import { Button } from "@a31labs/rax/button";
import { Drawer } from "@a31labs/rax/drawer";
import { Field } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { Steps } from "@a31labs/rax/steps";
import { ThemeToggle, useMode } from "@a31labs/rax/theme-toggle";
import { Timeline } from "@a31labs/rax/timeline";
import { GitCommitHorizontal, Rocket } from "lucide-react";
import { useState } from "react";
import { Frames } from "../Frames";

const faq = [
  { value: "billing", title: "How is usage billed?", content: "Usage is metered per hour and billed at the end of the month." },
  { value: "limits", title: "What are the rate limits?", content: "1,000 requests per minute per key. Contact us for more." },
  { value: "regions", title: "Which regions are available?", content: "Frankfurt, Virginia and Singapore." },
];
const steps = [
  { label: "Account", description: "Name and email", status: "done" },
  { label: "Billing", description: "Payment method", status: "current" },
  { label: "Review", status: "todo" },
] as const;
const events = [
  { id: "1", title: "Deploy succeeded", time: "2 min ago", description: "v1.4.2 is live in Frankfurt.", tone: "ok" },
  { id: "2", title: "Health check slow", time: "9 min ago", description: "p95 latency above 800ms.", tone: "warn" },
  { id: "3", title: "Build failed", time: "1 h ago", tone: "danger" },
  { id: "4", title: "Release created", time: "2 h ago", icon: <Rocket />, tone: "accent" },
  { id: "5", title: "Commit pushed by Dana", time: "Yesterday", icon: <GitCommitHorizontal /> },
  { id: "6", title: "Project created", time: "Mar 3" },
] as const;

function DrawerDemo() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [side, setSide] = useState<"left" | "right" | null>(null);
  // the transform makes the drawer's fixed layers resolve against this box
  return (
    <div ref={setEl} style={{ position: "relative", height: 360, overflow: "hidden", transform: "translateZ(0)", display: "flex", gap: 8, alignItems: "flex-start" }}>
      <Button onClick={() => setSide("right")}>Open right</Button>
      <Button onClick={() => setSide("left")}>Open left</Button>
      {el && (
        <Drawer open={side !== null} onOpenChange={(o) => { if (!o) setSide(null); }} side={side ?? "right"} container={el}
          title="Edit service" description="Changes apply on the next deploy." footer={<><Button variant="ghost" onClick={() => setSide(null)}>Cancel</Button><Button variant="primary">Save</Button></>}>
          <Field label="Name"><Input defaultValue="worker" /></Field>
        </Drawer>
      )}
    </div>
  );
}

function ModeReadout() {
  const { mode, resolved } = useMode();
  return <span>Page mode: {mode} (resolved {resolved})</span>;
}

export function DisclosurePage() {
  return (
    <>
      <p>Show and hide content, walk through steps, and follow activity over time.</p>
      <h2>Accordion</h2>
      <Frames><Accordion items={faq} defaultValue={["billing"]} /></Frames>
      <h2>Drawer</h2>
      <p>A sheet from the left or right edge, for mobile navigation and side forms. Focus is trapped, Escape closes.</p>
      <Frames><DrawerDemo /></Frames>
      <h2>ThemeToggle</h2>
      <p>Toggles the page between light and dark (the frames keep their own mode). Add <code>modeScript</code> to the head to avoid a flash.</p>
      <Frames><div style={{ display: "flex", gap: 12, alignItems: "center" }}><ThemeToggle /><ModeReadout /></div></Frames>
      <h2>Steps</h2>
      <p>Horizontal stacks below 480px. Status is spoken as text, not only shown by colour.</p>
      <Frames><div style={{ display: "grid", gap: 32 }}><Steps items={[...steps]} /><Steps orientation="vertical" items={[...steps]} /></div></Frames>
      <h2>Timeline</h2>
      <Frames><Timeline items={[...events]} /></Frames>
      <h2>Usage</h2>
      <pre><code>{`<Accordion items={[{ value: "a", title: "Question", content: "Answer" }]} multiple />
<Drawer open={open} onOpenChange={setOpen} side="left" title="Menu">…</Drawer>
<ThemeToggle />  // const { mode, resolved, setMode } = useMode();
<script dangerouslySetInnerHTML={{ __html: modeScript }} />
<Steps items={[{ label: "Account", status: "done" }, { label: "Billing", status: "current" }]} />
<Timeline items={[{ id: "1", title: "Deployed", time: "2 min ago", tone: "ok" }]} />`}</code></pre>
    </>
  );
}
