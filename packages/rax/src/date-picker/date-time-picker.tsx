import { Calendar, type PickerBaseProps, PickerShell, useHydrated, usePickerOpen } from "./date-picker";
import { formatPlainDate, parsePlainDate, todayIn, zonedInstant, zonedParts } from "./plain-date";
import { TimeInput } from "./time-input";
import { useExplicitLocale, useLabels } from "../labels";
import { intl } from "../lib/intl";

export type DateTimePickerProps = {
  /** An instant; shown and picked as wall-clock time in `timeZone`. */
  value: Date | null;
  onValueChange: (v: Date | null) => void;
  /** IANA zone name; default the viewer's. */
  timeZone?: string;
} & PickerBaseProps;

/** Calendar plus a time field. `min`/`max` are plain dates in `timeZone`; `name` posts the instant as an ISO string (UTC). */
export function DateTimePicker({ value, onValueChange, timeZone, min, max, name, locale: localeProp, weekStartsOn, clearable = true, today, defaultOpen, labels, ...rest }: DateTimePickerProps) {
  const ctx = useExplicitLocale();
  const locale = localeProp ?? ctx;
  const l = useLabels("dateTimePicker", labels);
  const hydrated = useHydrated();
  const { open, setOpen, focusDay } = usePickerOpen(defaultOpen, rest.readOnly || rest.disabled);
  const instant = value && !Number.isNaN(value.getTime()) ? value : null;
  const parts = instant && zonedParts(instant, timeZone);
  const day = parsePlainDate(today) ? today! : todayIn(timeZone);
  const emit = (date: string, time: string) => { const t = zonedInstant(date, time, timeZone); if (t) onValueChange(t); };
  return (
    <PickerShell {...rest} open={open} onOpenChange={setOpen} focusDay={focusDay} placeholder={rest.placeholder ?? "Pick a date and time"}
      text={instant && (hydrated || (locale && timeZone) ? intl(Intl.DateTimeFormat, locale, { dateStyle: "medium", timeStyle: "short", timeZone }).format(instant)
        : timeZone ? `${parts!.date} ${parts!.time}` : "")}
      onClear={clearable && !rest.required && instant ? () => onValueChange(null) : undefined} labels={l}
      fields={[{ name, value: instant ? instant.toISOString() : "" }]} popupClassName="rax-date__popup--time">
      {/* eslint-disable-next-line jsx-a11y/no-autofocus -- react-day-picker prop, not DOM autofocus */}
      <Calendar navLabel={l.nav} autoFocus={focusDay} mode="single" selected={parsePlainDate(parts?.date) ?? undefined} defaultMonth={parsePlainDate(parts?.date ?? day) ?? undefined}
        locale={locale} weekStartsOn={weekStartsOn} today={day} min={min} max={max}
        onSelect={(d: Date | undefined) => { if (d) emit(formatPlainDate(d), parts?.time ?? "00:00"); }} />
      <div className="rax-date__time">
        <TimeInput aria-label={l.time} value={parts?.time ?? null} onValueChange={(t) => { if (t) emit(parts?.date ?? day, t); }} />
        {timeZone && <span className="rax-date__zone">{timeZone}</span>}
      </div>
    </PickerShell>
  );
}
