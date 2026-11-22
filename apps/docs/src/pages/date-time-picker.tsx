import { Field } from "@a31labs/rax/field";
import { DateTimePicker } from "@a31labs/rax/date-picker";
import { useState } from "react";
import { ComponentPage, Host, Stack } from "../ComponentPage";

const today = "2026-11-22";
const noop = () => {};
const at = new Date("2026-12-03T08:30:00Z");

function Live() {
  const [v, setV] = useState<Date | null>(at);
  return (
    <Stack narrow>
      <Field label="Deploy at (Europe/Vienna)" hint={v ? `Runs at ${v.toISOString()}` : "Choose a time."}>
        <DateTimePicker value={v} onValueChange={setV} timeZone="Europe/Vienna" today={today} locale="en" />
      </Field>
    </Stack>
  );
}

export function DateTimePickerPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <div className="docs-split">
          <Stack narrow>
            <Field label="Empty"><DateTimePicker value={null} onValueChange={noop} timeZone="UTC" today={today} locale="en" /></Field>
            <Field label="Filled, America/New_York"><DateTimePicker value={at} onValueChange={noop} timeZone="America/New_York" today={today} locale="en" /></Field>
            <Field label="Read-only"><DateTimePicker value={at} onValueChange={noop} timeZone="UTC" today={today} readOnly locale="en" /></Field>
            <Field label="Disabled"><DateTimePicker value={at} onValueChange={noop} timeZone="UTC" today={today} disabled locale="en" /></Field>
            <Field label="Error" error="Choose a time"><DateTimePicker value={null} onValueChange={noop} timeZone="UTC" today={today} locale="en" /></Field>
          </Stack>
          <Host inline height={440}>{(c) => <Field label="Open"><DateTimePicker defaultOpen container={c} value={at} onValueChange={noop} timeZone="UTC" today={today} locale="en" /></Field>}</Host>
        </div>
      }
      code={`<DateTimePicker value={instant} onValueChange={setInstant} timeZone="Europe/Vienna" />
// value is a Date (an instant) or null`}
    />
  );
}
