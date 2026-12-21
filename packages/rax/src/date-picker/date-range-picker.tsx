import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { bounds, Calendar, type PickerBaseProps, PickerShell, useHydrated, usePickerOpen } from "./date-picker";
import { addDays, formatPlainDate, parsePlainDate, todayIn } from "./plain-date";
import { useExplicitLocale, useLabels } from "../labels";
import { intl } from "../lib/intl";

export type PlainRange = { from: string; to: string };
export type Preset = { label: string; range: (today: string) => PlainRange };

const firstOfMonth = (s: string, shift = 0) => {
  const d = parsePlainDate(s)!;
  return formatPlainDate(new Date(d.getFullYear(), d.getMonth() + shift, 1));
};

export const DEFAULT_PRESETS: Preset[] = [
  { label: "Today", range: (t) => ({ from: t, to: t }) },
  { label: "Last 7 days", range: (t) => ({ from: addDays(t, -6), to: t }) },
  { label: "Last 30 days", range: (t) => ({ from: addDays(t, -29), to: t }) },
  { label: "This month", range: (t) => ({ from: firstOfMonth(t), to: t }) },
  { label: "Last month", range: (t) => ({ from: firstOfMonth(t, -1), to: addDays(firstOfMonth(t), -1) }) },
];

export type DateRangePickerProps = {
  value: PlainRange | null;
  onValueChange: (v: PlainRange | null) => void;
  /** Quick ranges beside the calendar; `[]` hides the list. */
  presets?: Preset[];
  /** Months side by side; default 2, and 1 below 640px. */
  months?: 1 | 2;
} & PickerBaseProps;

/** `name` posts two fields, `<name>_from` and `<name>_to`. */
export function DateRangePicker({ value, onValueChange, presets = DEFAULT_PRESETS, months, min, max, name, locale: localeProp, weekStartsOn, clearable = true, today, defaultOpen, labels, ...rest }: DateRangePickerProps) {
  const ctx = useExplicitLocale();
  const locale = localeProp ?? ctx;
  const l = useLabels("dateRangePicker", labels);
  const hydrated = useHydrated();
  const { open, setOpen, focusDay } = usePickerOpen(defaultOpen, rest.readOnly || rest.disabled);
  const from = parsePlainDate(value?.from), to = parsePlainDate(value?.to);
  const valid = from && to && from <= to ? { from, to } : null;
  const [draft, setDraft] = useState<DateRange | undefined>();
  const onOpenChange = (o: boolean) => { setOpen(o); setDraft(undefined); };
  const emit = (r: PlainRange) => { onValueChange(r); onOpenChange(false); };
  const narrow = typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 639px)").matches;
  const day = parsePlainDate(today) ? today! : todayIn();
  // presets are clamped to min/max; one entirely outside them is disabled
  const { lo, hi } = bounds(min, max);
  const clamp = ({ from, to }: PlainRange) => {
    const f = lo && from < formatPlainDate(lo) ? formatPlainDate(lo) : from, t = hi && to > formatPlainDate(hi) ? formatPlainDate(hi) : to;
    return f <= t ? { from: f, to: t } : null;
  };
  return (
    <PickerShell {...rest} open={open} onOpenChange={onOpenChange} focusDay={focusDay}
      text={valid && (hydrated || locale ? intl(Intl.DateTimeFormat, locale, { dateStyle: "medium" }).formatRange(valid.from, valid.to) : `${value!.from} – ${value!.to}`)}
      placeholder={rest.placeholder ?? "Pick a range"}
      onClear={clearable && !rest.required && valid ? () => onValueChange(null) : undefined} labels={l}
      fields={[{ name: name && `${name}_from`, value: valid ? value!.from : "" }, { name: name && `${name}_to`, value: valid ? value!.to : "" }]}
      popupClassName="rax-date__popup--range">
      {presets.length > 0 && (
        <ul className="rax-date__presets" aria-label={l.presets}>
          {presets.map((p) => {
            const r = clamp(p.range(day));
            return <li key={p.label}><button type="button" className="rax-date__preset" disabled={!r} onClick={() => r && emit(r)}>{p.label}</button></li>;
          })}
        </ul>
      )}
      {/* eslint-disable-next-line jsx-a11y/no-autofocus -- react-day-picker prop, not DOM autofocus */}
      <Calendar navLabel={l.nav} autoFocus={focusDay} mode="range" resetOnSelect excludeDisabled selected={draft ?? valid ?? undefined}
        numberOfMonths={months ?? (narrow ? 1 : 2)} defaultMonth={valid?.from ?? parsePlainDate(day) ?? undefined}
        locale={locale} weekStartsOn={weekStartsOn} today={today} min={min} max={max}
        onSelect={(r: DateRange | undefined) => {
          // first click starts a new range, the second (before or after it) completes it
          if (r?.from && r.to && draft?.from) emit({ from: formatPlainDate(r.from), to: formatPlainDate(r.to) });
          else setDraft(r?.from ? { from: r.from, to: undefined } : undefined);
        }} />
    </PickerShell>
  );
}
