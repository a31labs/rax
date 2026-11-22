import { Field } from "@a31labs/rax/field";
import { DatePicker } from "@a31labs/rax/date-picker";
import { useState } from "react";
import { ComponentPage, Host, Stack } from "../ComponentPage";

const today = "2026-11-22";
const noop = () => {};

function Live() {
  const [d, setD] = useState<string | null>("2026-12-03");
  const [e, setE] = useState<string | null>(null);
  return (
    <Stack narrow>
      <Field label="Arrival" hint="Check-in is from 15:00."><DatePicker value={d} onValueChange={(v) => { setD(v); if (v && e && e < v) setE(v); }} today={today} min={today} locale="en" /></Field>
      <Field label="Departure"><DatePicker value={e} onValueChange={setE} today={today} min={d ?? today} placeholder="Choose a date" locale="en" /></Field>
    </Stack>
  );
}

export function DatePickerPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <div className="docs-split">
          <Stack narrow>
            <Field label="Empty"><DatePicker value={null} onValueChange={noop} today={today} locale="en" /></Field>
            <Field label="Filled"><DatePicker value="2026-12-03" onValueChange={noop} today={today} locale="en" /></Field>
            <Field label="Min and max (30 Nov to 15 Dec)"><DatePicker value="2026-12-03" onValueChange={noop} today={today} min="2026-11-30" max="2026-12-15" locale="en" /></Field>
            <Field label="Read-only"><DatePicker value="2026-12-03" onValueChange={noop} today={today} readOnly locale="en" /></Field>
            <Field label="Disabled"><DatePicker value="2026-12-03" onValueChange={noop} today={today} disabled locale="en" /></Field>
            <Field label="Error" error="Choose a date"><DatePicker value={null} onValueChange={noop} today={today} locale="en" /></Field>
          </Stack>
          <Host inline height={380}>{(c) => <Field label="Open"><DatePicker defaultOpen container={c} value="2026-12-03" onValueChange={noop} today={today} locale="en" /></Field>}</Host>
        </div>
      }
      code={`<Field label="Arrival">
  <DatePicker value={date} onValueChange={setDate} min="2026-11-22" />
</Field>
// value is "YYYY-MM-DD" or null`}
    />
  );
}
