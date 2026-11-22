import { Checkbox } from "@a31labs/rax/checkbox";
import { Field, FieldGroup, useBlurValidation } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const validate = (x: string) => (/^https?:\/\/\S+$/.test(x) ? undefined : "Enter a full URL, e.g. https://example.com/health");

function Live() {
  const [v, setV] = useState("worker.example.com/health");
  const { error, onBlur } = useBlurValidation(v, validate);
  return (
    <Field label="Health check URL" hint="Checked every 30 seconds" error={error}>
      <Input value={v} onChange={(e) => setV(e.target.value)} onBlur={onBlur} />
    </Field>
  );
}

export function FieldPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><Live /></Stack>}
      states={
        <Stack narrow>
          <Field label="With hint" hint="Shown below the control"><Input defaultValue="worker" /></Field>
          <Field label="With error" error="Enter a full URL"><Input defaultValue="localhost" /></Field>
          <FieldGroup label="Notify on" error="Pick at least one"><Checkbox label="Deploy failed" /><Checkbox label="Health check down" /></FieldGroup>
        </Stack>
      }
      code={`const { error, onBlur } = useBlurValidation(url, validate);
<Field label="Health check URL" hint="Checked every 30 seconds" error={error}>
  <Input value={url} onChange={(e) => setUrl(e.target.value)} onBlur={onBlur} />
</Field>`}
    />
  );
}
