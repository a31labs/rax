import { useState } from "react";
import { ColorInput } from "@a31labs/rax/color-input";
import { Combobox, type ComboboxItem } from "@a31labs/rax/combobox";
import { Field } from "@a31labs/rax/field";
import { FileDrop } from "@a31labs/rax/file-drop";
import { SearchInput } from "@a31labs/rax/search-input";
import { TagInput } from "@a31labs/rax/tag-input";
import { Frames } from "../Frames";

const col = { display: "grid", gap: 20, maxWidth: 360 } as const;
const regions: ComboboxItem[] = [
  { value: "eu-central", label: "Frankfurt", keywords: ["germany", "eu"] },
  { value: "eu-west", label: "Dublin", keywords: ["ireland", "eu"] },
  { value: "us-east", label: "Virginia", keywords: ["us"] },
  { value: "ap-south", label: "Mumbai", keywords: ["india"] },
];

function Search() {
  const [v, setV] = useState("");
  const [f, setF] = useState("api");
  return (
    <div style={col}>
      <Field label="Search" hint="Escape clears"><SearchInput value={v} onValueChange={setV} placeholder="Service name" /></Field>
      <Field label="Filled"><SearchInput value={f} onValueChange={setF} /></Field>
      <Field label="Loading"><SearchInput value={f} onValueChange={setF} loading /></Field>
      <Field label="Disabled"><SearchInput value="" onValueChange={() => {}} disabled /></Field>
    </div>
  );
}

function Combo() {
  const [items, setItems] = useState(regions);
  const [one, setOne] = useState("eu-central");
  const [many, setMany] = useState(["eu-west", "us-east"]);
  return (
    <div style={col}>
      <Field label="Region" hint="Type a city, code or country"><Combobox value={one} onValueChange={setOne} items={items} placeholder="Choose a region" /></Field>
      <Field label="Replicas in"><Combobox multiple value={many} onValueChange={setMany} items={items} placeholder="Add regions" /></Field>
      <Field label="Creatable" hint="Type a new name">
        <Combobox value="" onValueChange={() => {}} items={items}
          onCreate={(q) => setItems((xs) => [...xs, { value: q.toLowerCase(), label: q }])} />
      </Field>
      <Field label="Error" error="Choose a region"><Combobox value="" onValueChange={() => {}} items={items} placeholder="Choose a region" /></Field>
      <Field label="Disabled"><Combobox value="eu-central" onValueChange={() => {}} items={items} disabled /></Field>
    </div>
  );
}

function Tags() {
  const [v, setV] = useState(["api", "prod"]);
  const [m, setM] = useState(["a31-api-eu-1"]);
  return (
    <div style={col}>
      <Field label="Labels" hint="Enter or comma adds, up to 5">
        <TagInput value={v} onValueChange={setV} max={5} suggestions={["api", "web", "worker", "prod", "staging"]} placeholder="Add a label"
          validate={(t) => (/^[a-z0-9-]+$/.test(t) ? undefined : "Use lowercase letters, digits and dashes")} />
      </Field>
      <Field label="Hosts"><TagInput mono value={m} onValueChange={setM} /></Field>
      <Field label="Disabled"><TagInput value={v} onValueChange={() => {}} disabled /></Field>
    </div>
  );
}

function Color() {
  const [v, setV] = useState("#3366ff");
  const [e, setE] = useState("");
  return (
    <div style={col}>
      <Field label="Accent" hint="#rgb or #rrggbb"><ColorInput value={v} onValueChange={setV} /></Field>
      <Field label="Optional"><ColorInput value={e} onValueChange={setE} allowEmpty placeholder="None" /></Field>
      <Field label="Disabled"><ColorInput value={v} onValueChange={() => {}} disabled /></Field>
    </div>
  );
}

function Drop() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div style={col}>
      <FileDrop multiple accept=".csv,text/csv" maxSize={1e6} hint="CSV, up to 1 MB each" onFiles={setFiles}>
        {files.length > 0 && <ul style={{ margin: 0, paddingLeft: 20 }}>{files.map((f) => <li key={f.name}>{f.name}</li>)}</ul>}
      </FileDrop>
      <FileDrop className="rax-file-drop--over" label="Drag-over state" onFiles={() => {}} />
      <FileDrop disabled label="Uploads are paused" onFiles={() => {}} />
    </div>
  );
}

export function InputsPage() {
  return (
    <>
      <p>Specialised inputs. Each takes <code>value</code> and <code>onValueChange</code>, and works inside Field: id and aria attributes reach the text input.</p>
      <h2>SearchInput</h2>
      <Frames><Search /></Frames>
      <h2>Combobox</h2>
      <Frames><Combo /></Frames>
      <h2>TagInput</h2>
      <Frames><Tags /></Frames>
      <h2>ColorInput</h2>
      <Frames><Color /></Frames>
      <h2>FileDrop</h2>
      <Frames><Drop /></Frames>
      <pre><code>{`<SearchInput aria-label="Search" value={q} onValueChange={setQ} loading={pending} />
<Field label="Region"><Combobox value={region} onValueChange={setRegion} items={regions} /></Field>
<Combobox multiple value={ids} onValueChange={setIds} items={results} onQueryChange={search} onCreate={create} />
<Field label="Labels"><TagInput value={tags} onValueChange={setTags} max={5} /></Field>
<Field label="Accent"><ColorInput value={hex} onValueChange={setHex} /></Field>
<FileDrop accept=".csv" maxSize={1_000_000} hint="CSV, up to 1 MB" onFiles={upload} />`}</code></pre>
    </>
  );
}
