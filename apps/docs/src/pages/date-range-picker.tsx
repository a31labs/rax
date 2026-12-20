import { Field } from "@a31labs/rax/field";
import { DateRangePicker } from "@a31labs/rax/date-picker";
import { useState } from "react";
import { ComponentPage, Host, Section, Stack } from "../ComponentPage";

const today = "2026-11-22";
const noop = () => {};
const r = { from: "2026-11-09", to: "2026-11-15" };

function Live() {
  const [v, setV] = useState<{ from: string; to: string } | null>({ from: "2026-11-16", to: "2026-11-22" });
  return (
    <Stack narrow>
      <Field label="Report period" hint="Presets sit beside the calendar."><DateRangePicker value={v} onValueChange={setV} today={today} locale="en" /></Field>
    </Stack>
  );
}

export function DateRangePickerPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Stack narrow>
            <Field label="Empty"><DateRangePicker value={null} onValueChange={noop} today={today} locale="en" /></Field>
            <Field label="Filled"><DateRangePicker value={r} onValueChange={noop} today={today} locale="en" /></Field>
            <Field label="Without presets"><DateRangePicker value={r} onValueChange={noop} today={today} presets={[]} locale="en" /></Field>
            <Field label="Max today"><DateRangePicker value={r} onValueChange={noop} today={today} max={today} locale="en" /></Field>
            <Field label="Read-only"><DateRangePicker value={r} onValueChange={noop} today={today} readOnly locale="en" /></Field>
            <Field label="Disabled"><DateRangePicker value={r} onValueChange={noop} today={today} disabled locale="en" /></Field>
            <Field label="Error" error="Choose a period"><DateRangePicker value={null} onValueChange={noop} today={today} locale="en" /></Field>
        </Stack>
      }
      code={`<DateRangePicker value={range} onValueChange={setRange} max="2026-11-22" />
// value is { from: "YYYY-MM-DD", to: "YYYY-MM-DD" } or null`}
    >
      <Section title="Open" note="Shown open for review."><Host inline height={460}>{(c) => <Field label="Period"><DateRangePicker defaultOpen container={c} value={r} onValueChange={noop} today={today} locale="en" /></Field>}</Host></Section>
    </ComponentPage>
  );
}
