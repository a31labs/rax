import { Field } from "@a31labs/rax/field";
import { PasswordInput } from "@a31labs/rax/password-input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Live() {
  const [v, setV] = useState("");
  return <Field label="Password" hint="12 characters or more"><PasswordInput autoComplete="new-password" value={v} onChange={(e) => setV(e.target.value)} /></Field>;
}

export function PasswordInputPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><Live /></Stack>}
      states={
        <Stack narrow>
          <Field label="Hover"><PasswordInput defaultValue="hunter2hunter2" data-state="hover" /></Field>
          <Field label="Focus"><PasswordInput defaultValue="hunter2hunter2" data-state="focus" /></Field>
          <Field label="Disabled"><PasswordInput defaultValue="hunter2hunter2" disabled /></Field>
          <Field label="Error" error="Use 12 characters or more"><PasswordInput defaultValue="hunter2" /></Field>
        </Stack>
      }
      code={`<Field label="Password"><PasswordInput autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>`}
    />
  );
}
