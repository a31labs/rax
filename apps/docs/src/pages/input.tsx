import { Field } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { ComponentPage, Stack } from "../ComponentPage";

export function InputPage() {
  return (
    <ComponentPage
      inUse={
        <Stack narrow>
          <Field label="Service name"><Input defaultValue="worker" /></Field>
          <Field label="Repository" hint="Owner and name"><Input placeholder="a31labs/worker" /></Field>
        </Stack>
      }
      variants={<Stack narrow><Field label="Mono, for IDs and keys"><Input mono defaultValue="svc_01HZX8F2A9" /></Field></Stack>}
      states={
        <Stack narrow>
          <Field label="Hover"><Input defaultValue="worker" data-state="hover" /></Field>
          <Field label="Focus"><Input defaultValue="worker" data-state="focus" /></Field>
          <Field label="Read-only"><Input readOnly defaultValue="eu-central" /></Field>
          <Field label="Disabled"><Input disabled defaultValue="Locked" /></Field>
          <Field label="Error" error="Enter a name"><Input /></Field>
        </Stack>
      }
      code={`<Field label="Service name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>`}
    />
  );
}
