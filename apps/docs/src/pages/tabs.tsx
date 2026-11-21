import { KeyValueList } from "@a31labs/rax/key-value-list";
import { TabPanel, Tabs } from "@a31labs/rax/tabs";
import { useState } from "react";
import { ComponentPage } from "../ComponentPage";

const items = [{ value: "overview", label: "Overview" }, { value: "environment", label: "Environment" }, { value: "logs", label: "Logs" }];

function Live() {
  const [tab, setTab] = useState("overview");
  return (
    <Tabs value={tab} onValueChange={setTab} items={items}>
      <TabPanel value="overview"><KeyValueList items={[{ key: "Region", value: "eu-central" }, { key: "p95", value: "118 ms" }]} /></TabPanel>
      <TabPanel value="environment"><KeyValueList items={[{ key: "NODE_ENV", value: "production", mono: true }, { key: "CONCURRENCY", value: "8", mono: true }]} /></TabPanel>
      <TabPanel value="logs"><pre className="docs-screen__logs">{"11:02:14 job 8842 retry 2/5\n11:02:31 queue depth 1,204"}</pre></TabPanel>
    </Tabs>
  );
}

export function TabsPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={<Tabs value="a" onValueChange={() => {}} items={[{ value: "a", label: "Selected" }, { value: "b", label: "Hover", attrs: { "data-state": "hover" } }, { value: "c", label: "Focus", attrs: { "data-state": "focus" } }]} />}
      code={`<Tabs value={tab} onValueChange={setTab} items={[{ value: "overview", label: "Overview" }, { value: "logs", label: "Logs" }]}>
  <TabPanel value="overview">…</TabPanel>
  <TabPanel value="logs">…</TabPanel>
</Tabs>`}
    />
  );
}
