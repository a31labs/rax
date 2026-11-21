import { Combobox, type ComboboxItem } from "@a31labs/rax/combobox";
import { Field } from "@a31labs/rax/field";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const regions: ComboboxItem[] = [
  { value: "eu-central", label: "Frankfurt", keywords: ["germany", "eu"] },
  { value: "eu-west", label: "Dublin", keywords: ["ireland", "eu"] },
  { value: "us-east", label: "Virginia", keywords: ["us"] },
  { value: "ap-south", label: "Mumbai", keywords: ["india"] },
];

function Demo() {
  const [items, setItems] = useState(regions);
  const [one, setOne] = useState("eu-central");
  const [many, setMany] = useState(["eu-west", "us-east"]);
  return (
    <Stack narrow>
      <Field label="Region" hint="Type a city, code or country"><Combobox value={one} onValueChange={setOne} items={items} placeholder="Choose a region" /></Field>
      <Field label="Replicas in"><Combobox multiple value={many} onValueChange={setMany} items={items} placeholder="Add regions" /></Field>
      <Field label="Creatable" hint="Type a new name">
        <Combobox value="" onValueChange={() => {}} items={items} onCreate={(q) => setItems((xs) => [...xs, { value: q.toLowerCase(), label: q }])} />
      </Field>
    </Stack>
  );
}

export function ComboboxPage() {
  const noop = () => {};
  return (
    <ComponentPage
      inUse={<Demo />}
      states={
        <Stack narrow>
          <Field label="Error" error="Choose a region"><Combobox value="" onValueChange={noop} items={regions} placeholder="Choose a region" /></Field>
          <Field label="Disabled"><Combobox value="eu-central" onValueChange={noop} items={regions} disabled /></Field>
        </Stack>
      }
      code={`<Field label="Region"><Combobox value={region} onValueChange={setRegion} items={regions} /></Field>
<Combobox multiple value={ids} onValueChange={setIds} items={results} onQueryChange={search} onCreate={create} />`}
    />
  );
}
