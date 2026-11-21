import { ColorInput } from "@a31labs/rax/color-input";
import { Field } from "@a31labs/rax/field";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Demo() {
  const [v, setV] = useState("#3366ff");
  const [e, setE] = useState("");
  return (
    <Stack narrow>
      <Field label="Accent" hint="#rgb or #rrggbb"><ColorInput value={v} onValueChange={setV} /></Field>
      <Field label="Optional"><ColorInput value={e} onValueChange={setE} allowEmpty placeholder="None" /></Field>
    </Stack>
  );
}

export function ColorInputPage() {
  return (
    <ComponentPage
      inUse={<Demo />}
      states={<Stack narrow><Field label="Disabled"><ColorInput value="#3366ff" onValueChange={() => {}} disabled /></Field></Stack>}
      code={`<Field label="Accent"><ColorInput value={hex} onValueChange={setHex} /></Field>`}
    />
  );
}
