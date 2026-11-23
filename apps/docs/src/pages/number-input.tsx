import { Field } from "@a31labs/rax/field";
import { NumberInput } from "@a31labs/rax/number-input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Live() {
  const [replicas, setReplicas] = useState<number | null>(3);
  const [budget, setBudget] = useState<number | null>(1200);
  return (
    <Stack narrow>
      <Field label="Replicas" hint="1 to 10"><NumberInput min={1} max={10} value={replicas} onValueChange={setReplicas} /></Field>
      <Field label="Monthly budget"><NumberInput step={50} min={0} format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} value={budget} onValueChange={setBudget} /></Field>
    </Stack>
  );
}

export function NumberInputPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      variants={<Stack narrow><Field label="Without step buttons"><NumberInput controls={false} defaultValue={8080} format={{ useGrouping: false }} /></Field></Stack>}
      states={
        <Stack narrow>
          <Field label="Hover"><NumberInput defaultValue={3} data-state="hover" /></Field>
          <Field label="Focus"><NumberInput defaultValue={3} data-state="focus" /></Field>
          <Field label="Read-only"><NumberInput defaultValue={3} readOnly /></Field>
          <Field label="Disabled"><NumberInput defaultValue={3} disabled /></Field>
          <Field label="Error" error="Enter at least 1"><NumberInput defaultValue={0} /></Field>
        </Stack>
      }
      code={`<Field label="Replicas"><NumberInput min={1} max={10} value={n} onValueChange={setN} /></Field>`}
    />
  );
}
