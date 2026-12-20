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

const cities: ComboboxItem[] = [
  { value: "fra", label: "Frankfurt", group: "Europe" },
  { value: "dub", label: "Dublin", group: "Europe" },
  { value: "iad", label: "Virginia", group: "Americas" },
  { value: "gru", label: "São Paulo", group: "Americas", disabled: true },
];
const fakeFetch = (q: string) => new Promise<ComboboxItem[]>((r) => setTimeout(() => r(cities.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()))), 600));

function AsyncDemo() {
  const [v, setV] = useState("");
  const [res, setRes] = useState<ComboboxItem[]>(cities);
  const [loading, setLoading] = useState(false);
  const search = (q: string) => { setLoading(true); fakeFetch(q).then((r) => { setRes(r); setLoading(false); }); };
  return (
    <Field label="Async + groups" hint="Debounced 300 ms, fake 600 ms fetch">
      <Combobox value={v} onValueChange={setV} items={res} loading={loading} onQueryChange={search} searchDelay={300}
        renderOption={(i) => <span>{i.label} <small>({i.value})</small></span>} placeholder="Search regions" />
    </Field>
  );
}

function Demo() {
  const [items, setItems] = useState(regions);
  const [one, setOne] = useState("eu-central");
  const [many, setMany] = useState(["eu-west", "us-east"]);
  return (
    <Stack narrow>
      <Field label="Region" hint="Type a city, code or country"><Combobox value={one} onValueChange={setOne} items={items} placeholder="Choose a region" /></Field>
      <Field label="Replicas in"><Combobox multiple value={many} onValueChange={setMany} items={items} placeholder="Add regions" /></Field>
      <AsyncDemo />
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
<Combobox multiple value={ids} onValueChange={setIds} items={results} onQueryChange={search} onCreate={create} />
<Combobox value={v} onValueChange={setV} items={results} loading={busy} onQueryChange={setQ} searchDelay={300} filter={false} renderOption={(i) => <Row {...i} />} />
// items may set group (labelled groups) and disabled`}
    />
  );
}
