import { Field } from "@a31labs/rax/field";
import { TimeInput } from "@a31labs/rax/date-picker";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const noop = () => {};

function Live() {
  const [t, setT] = useState<string | null>("09:00");
  return <Stack narrow><Field label="Remind me at" hint="The value is always HH:mm; the display follows the browser."><TimeInput value={t} onValueChange={setT} /></Field></Stack>;
}

export function TimeInputPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Stack narrow>
          <Field label="Empty"><TimeInput value={null} onValueChange={noop} /></Field>
          <Field label="Filled"><TimeInput value="14:30" onValueChange={noop} /></Field>
          <Field label="Read-only"><TimeInput value="14:30" onValueChange={noop} readOnly /></Field>
          <Field label="Disabled"><TimeInput value="14:30" onValueChange={noop} disabled /></Field>
          <Field label="Error" error="Choose a time"><TimeInput value={null} onValueChange={noop} /></Field>
        </Stack>
      }
      code={`<Field label="Remind me at">
  <TimeInput value={time} onValueChange={setTime} />
</Field>
// value is "HH:mm" or null`}
    />
  );
}
