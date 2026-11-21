import { useState } from "react";
import { Field, useBlurValidation } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { Textarea } from "@a31labs/rax/textarea";
import { Frames } from "../Frames";

const stateProps: { name: string; props: Record<string, unknown> }[] = [
  { name: "Empty", props: { placeholder: "https://example.com/health" } },
  { name: "Filled", props: { defaultValue: "https://example.com/health" } },
  { name: "Hover", props: { "data-state": "hover" } },
  { name: "Focus", props: { "data-state": "focus" } },
  { name: "Read-only", props: { readOnly: true, defaultValue: "svc_01HZX" } },
  { name: "Disabled", props: { disabled: true, defaultValue: "Locked" } },
];

function Live() {
  const [v, setV] = useState("loc");
  const { error, onBlur } = useBlurValidation(v, (x) => (x.startsWith("http") ? undefined : "Enter a full URL"));
  return (
    <Field label="Health check URL" hint="Validated on blur, then live" error={error}>
      <Input value={v} onChange={(e) => setV(e.target.value)} onBlur={onBlur} />
    </Field>
  );
}

export function FieldPage() {
  return (
    <>
      <p>Label on top, control, hint below. Validation runs on blur, then live while the user fixes it.</p>
      <h2>Input states</h2>
      <Frames>
        <div style={{ display: "grid", gap: 20, maxWidth: 360 }}>
          {stateProps.map((s) => <Field key={s.name} label={s.name} hint="Hint text"><Input {...s.props} /></Field>)}
          <Field label="Error" error="Enter a full URL"><Input defaultValue="loc" /></Field>
          <Field label="Mono"><Input mono defaultValue="a31-api-eu-1" /></Field>
        </div>
      </Frames>
      <h2>Textarea</h2>
      <Frames>
        <div style={{ display: "grid", gap: 20, maxWidth: 360 }}>
          <Field label="Description" hint="Optional"><Textarea /></Field>
          <Field label="Notes"><Textarea defaultValue="Filled" /></Field>
          <Field label="Read-only"><Textarea readOnly defaultValue="Read-only" /></Field>
          <Field label="Disabled"><Textarea disabled defaultValue="Disabled" /></Field>
          <Field label="Error" error="Required"><Textarea /></Field>
        </div>
      </Frames>
      <h2>Blur validation</h2>
      <Frames><div style={{ maxWidth: 360 }}><Live /></div></Frames>
      <pre><code>{`const { error, onBlur } = useBlurValidation(url, validate);
<Field label="Health check URL" error={error}><Input value={url} onBlur={onBlur} /></Field>`}</code></pre>
    </>
  );
}
