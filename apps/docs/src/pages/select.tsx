import { useState } from "react";
import { Field } from "@a31labs/rax/field";
import { Select } from "@a31labs/rax/select";
import { Frames } from "../Frames";

const items = [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }];

function Demo() {
  const [v, setV] = useState("medium");
  const [e, setE] = useState("");
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 320 }}>
      <Field label="Size" hint="Filled"><Select value={v} onValueChange={setV} items={items} /></Field>
      <Field label="Empty"><Select value={e} onValueChange={setE} items={items} placeholder="Choose a size" /></Field>
      <Field label="Focus"><Select value={v} onValueChange={setV} items={items} data-state="focus" /></Field>
      <Field label="Disabled"><Select value={v} onValueChange={setV} items={items} disabled /></Field>
      <Field label="Error" error="Choose a size"><Select value={e} onValueChange={setE} items={items} placeholder="Choose a size" /></Field>
    </div>
  );
}

export function SelectPage() {
  return (
    <>
      <p>Same shape as Input. The popup is a floating layer.</p>
      <Frames><Demo /></Frames>
      <pre><code>{`<Select value={size} onValueChange={setSize} items={[{ value: "small", label: "Small" }]} />`}</code></pre>
    </>
  );
}
