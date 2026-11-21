import { Breadcrumbs } from "@a31labs/rax/breadcrumbs";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { TabPanel, Tabs } from "@a31labs/rax/tabs";
import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { Frames } from "../Frames";

const col = { display: "grid", gap: 16, justifyItems: "start" } as const;
const tabItems = [{ value: "overview", label: "Overview" }, { value: "logs", label: "Logs" }, { value: "settings", label: "Settings" }];
const textItems = [{ value: "all", label: "All" }, { value: "open", label: "Open" }, { value: "done", label: "Done" }];
const iconItems = [
  { value: "list", label: <List aria-hidden />, ariaLabel: "List view" },
  { value: "grid", label: <LayoutGrid aria-hidden />, ariaLabel: "Grid view" },
];

function Demo() {
  const [tab, setTab] = useState("overview");
  const [seg, setSeg] = useState("all");
  const [view, setView] = useState("list");
  return (
    <div style={col}>
      <Tabs value={tab} onValueChange={setTab} items={tabItems}>
        <TabPanel value="overview">Overview panel</TabPanel>
        <TabPanel value="logs">Logs panel</TabPanel>
        <TabPanel value="settings">Settings panel</TabPanel>
      </Tabs>
      <SegmentedControl label="Filter" value={seg} onValueChange={setSeg} items={textItems} />
      <SegmentedControl label="View" value={view} onValueChange={setView} items={iconItems} />
      <Breadcrumbs items={[{ label: "Production", href: "#/navigation" }, { label: "Services", href: "#/navigation" }, { label: "api" }]} />
    </div>
  );
}

export function NavigationPage() {
  return (
    <>
      <p>Tabs switch views of content. Segmented control switches a mode or filter and always keeps one item pressed.</p>
      <h2>Tabs</h2>
      <Frames><Demo /></Frames>
      <h3>Hover and focus (forced)</h3>
      <Frames>
        <Tabs value="a" onValueChange={() => {}} items={[{ value: "a", label: "Selected" }, { value: "b", label: "Hover", attrs: { "data-state": "hover" } }, { value: "c", label: "Focus", attrs: { "data-state": "focus" } }]} />
      </Frames>
      <h2>Segmented control</h2>
      <Frames>
        <div style={col}>
          <SegmentedControl label="Text" value="all" onValueChange={() => {}} items={[{ value: "all", label: "Selected" }, { value: "h", label: "Hover", attrs: { "data-state": "hover" } }, { value: "f", label: "Focus", attrs: { "data-state": "focus" } }]} />
          <SegmentedControl label="Icons" value="list" onValueChange={() => {}} items={[{ value: "list", label: <List aria-hidden />, ariaLabel: "List view" }, { value: "grid", label: <LayoutGrid aria-hidden />, ariaLabel: "Grid view (hover)", attrs: { "data-state": "hover" } }]} />
        </div>
      </Frames>
      <h2>Breadcrumbs</h2>
      <Frames><Breadcrumbs items={[{ label: "Production", href: "#/navigation" }, { label: "Hover", href: "#/navigation", attrs: { "data-state": "hover" } }, { label: "Focus", href: "#/navigation", attrs: { "data-state": "focus" } }, { label: "Services" }]} /></Frames>
      <pre><code>{`<Tabs value={v} onValueChange={setV} items={[{ value: "a", label: "Overview" }]}>
  <TabPanel value="a">…</TabPanel>
</Tabs>
<SegmentedControl label="View" value={view} onValueChange={setView}
  items={[{ value: "list", label: <List />, ariaLabel: "List view" }]} />`}</code></pre>
    </>
  );
}
