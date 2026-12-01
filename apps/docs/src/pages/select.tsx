import { Field } from "@a31labs/rax/field";
import { MultiSelect, Select } from "@a31labs/rax/select";
import { Plus } from "lucide-react";
import { useState } from "react";
import { ComponentPage, Host, Stack } from "../ComponentPage";

const items = [{ value: "small", label: "Small, 1 vCPU" }, { value: "medium", label: "Medium, 2 vCPU" }, { value: "large", label: "Large, 4 vCPU" }];
const noop = () => {};

function Live() {
  const [v, setV] = useState("medium");
  const [r, setR] = useState("");
  const [g, setG] = useState("");
  const [st, setSt] = useState(["open", "acknowledged"]);
  return (
    <Stack narrow>
      <Field label="Instance size"><Select value={v} onValueChange={setV} items={items} /></Field>
      <Field label="Region"><Select value={r} onValueChange={setR} placeholder="Choose a region" items={[{ value: "eu", label: "eu-central" }, { value: "us", label: "us-east" }]} /></Field>
      <Field label="Group (with action)"><Select value={g} onValueChange={setG} items={[{ value: "", label: "No group" }, { value: "api", label: "API" }]} action={{ label: "Add new group", icon: <Plus />, onSelect: () => window.alert("Open a dialog here") }} /></Field>
      <Field label="Status (MultiSelect)"><MultiSelect value={st} onValueChange={setSt} placeholder="Any status" items={[{ value: "open", label: "Open" }, { value: "acknowledged", label: "Acknowledged" }, { value: "resolved", label: "Resolved" }]} /></Field>
    </Stack>
  );
}

export function SelectPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <div className="docs-split">
          <Stack narrow>
            <Field label="Hover"><Select value="medium" onValueChange={noop} items={items} data-state="hover" /></Field>
            <Field label="Focus"><Select value="medium" onValueChange={noop} items={items} data-state="focus" /></Field>
            <Field label="Read-only"><Select value="medium" onValueChange={noop} items={items} readOnly /></Field>
            <Field label="Disabled"><Select value="medium" onValueChange={noop} items={items} disabled /></Field>
            <Field label="Error" error="Choose a size"><Select value="" onValueChange={noop} items={items} placeholder="Choose a size" /></Field>
          </Stack>
          <Host inline height={220}>{(c) => <Field label="Open"><Select defaultOpen modal={false} container={c} value="medium" onValueChange={noop} items={items} /></Field>}</Host>
        </div>
      }
      code={`<Field label="Instance size">
  <Select value={size} onValueChange={setSize} items={[{ value: "small", label: "Small, 1 vCPU" }]} />
</Field>
<Select value={group} onValueChange={setGroup} items={groups} action={{ label: "Add new group", icon: <Plus />, onSelect: openDialog }} />
<MultiSelect value={statuses} onValueChange={setStatuses} placeholder="Any status" items={statusItems} />`}
    />
  );
}
