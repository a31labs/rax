import { CalendarDays, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { DayPicker, type DayPickerProps, getDefaultClassNames, type Matcher } from "react-day-picker";
import { cx } from "../lib/cx";
import { Popover } from "../popover";
import { formatPlainDate, parsePlainDate, todayIn } from "./plain-date";

/** Props every picker shares; native button props (ref, id, aria-*, onBlur) go to the trigger, `className` to the wrapper. */
export type PickerBaseProps = {
  /** Earliest selectable day, `YYYY-MM-DD`. Invalid values, or min after max, are ignored. */
  min?: string;
  /** Latest selectable day, `YYYY-MM-DD`. */
  max?: string;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  form?: string;
  placeholder?: string;
  /** BCP 47 tag; default the browser's. */
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  clearable?: boolean;
  /** Today as `YYYY-MM-DD`, for deterministic demos and tests; default the current day in the viewer's zone. */
  today?: string;
  defaultOpen?: boolean;
  container?: HTMLElement | null;
} & Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "name" | "form" | "type">;

// the library's markup, renamed into the rax namespace; its stylesheet is never imported
const CLASS_NAMES = Object.fromEntries(Object.entries(getDefaultClassNames()).map(([k, v]) => [k, v.replace("rdp-", "rax-cal-")]));

/** min/max as Date bounds; a bad or crossed pair is dropped so the user is never locked out. */
function bounds(min?: string, max?: string) {
  let lo = parsePlainDate(min), hi = parsePlainDate(max);
  if (lo && hi && lo > hi) lo = hi = null;
  return { lo, hi };
}

type Own = "locale" | "weekStartsOn" | "today" | "min" | "max";
type CalendarProps = { locale?: string; weekStartsOn?: PickerBaseProps["weekStartsOn"]; today?: string; min?: string; max?: string }
  & (DayPickerProps extends infer P ? (P extends unknown ? Omit<P, Own> : never) : never); // keeps the mode union intact

/** DayPicker with Rax classes, Intl formatting for the locale and min/max as disabled days. */
export function Calendar({ locale, weekStartsOn, today, min, max, ...rest }: CalendarProps) {
  const { lo, hi } = bounds(min, max);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o);
  // getWeekInfo() is the standard; some engines ship the older weekInfo getter, others neither (then the library's default)
  const loc = new Intl.Locale(fmt({}).resolvedOptions().locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
  const week = loc.getWeekInfo?.() ?? loc.weekInfo;
  const disabled: Matcher[] = [lo && { before: lo }, hi && { after: hi }].filter((m) => !!m);
  return (
    <DayPicker
      {...(rest as DayPickerProps)}
      classNames={CLASS_NAMES}
      lang={locale}
      today={parsePlainDate(today ?? todayIn()) ?? undefined}
      weekStartsOn={weekStartsOn ?? (week ? ((week.firstDay % 7) as 0) : undefined)}
      disabled={disabled}
      startMonth={lo ?? undefined}
      endMonth={hi ?? undefined}
      autoFocus
      formatters={{
        formatCaption: (d) => fmt({ month: "long", year: "numeric" }).format(d),
        formatWeekdayName: (d) => fmt({ weekday: "short" }).format(d),
      }}
      labels={{
        labelGrid: (d) => fmt({ month: "long", year: "numeric" }).format(d),
        labelWeekday: (d) => fmt({ weekday: "long" }).format(d),
        labelDayButton: (d, m) => `${m.today ? "Today, " : ""}${fmt({ dateStyle: "full" }).format(d)}${m.selected ? ", selected" : ""}`,
      }}
    />
  );
}

type ShellProps = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  text: string | null;
  onClear?: () => void;
  clearLabel: string;
  /** Accessible name of the calendar popup. */
  popupLabel: string;
  /** Posted fields; each is a visually hidden input so `required` blocks submit (a type="hidden" input cannot). */
  fields: { name?: string; value: string }[];
  popupClassName?: string;
  children: ReactNode;
} & Omit<PickerBaseProps, "min" | "max" | "name" | "locale" | "weekStartsOn" | "clearable" | "today" | "defaultOpen">;

/** Trigger with Input's shape, the calendar popover, the clear button beside the trigger and the form fields. */
export function PickerShell({ open, onOpenChange, text, onClear, clearLabel, popupLabel, fields, popupClassName, children, placeholder, readOnly, disabled, required, form, container, className, ref, ...rest }: ShellProps) {
  const own = useRef<HTMLButtonElement | null>(null);
  const setRef = (el: HTMLButtonElement | null) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <div className={cx("rax-date", className)}>
      <Popover open={open && !readOnly && !disabled} onOpenChange={onOpenChange} container={container} aria-label={popupLabel} className={cx("rax-date__popup", popupClassName)}
        trigger={
          <button {...rest} ref={setRef} type="button" disabled={disabled} aria-required={required || undefined} data-readonly={readOnly ? "" : undefined}
            data-placeholder={text ? undefined : ""} className={cx("rax-date__trigger", onClear && "rax-date__trigger--clearable")}>
            <CalendarDays aria-hidden className="rax-date__icon" />
            <span className="rax-date__text">{text ?? placeholder ?? "Pick a date"}</span>
          </button>
        }>
        {children}
      </Popover>
      {onClear && !readOnly && !disabled && (
        <button type="button" className="rax-date__clear" aria-label={clearLabel} onClick={() => { onClear(); own.current?.focus(); }}><X aria-hidden /></button>
      )}
      {(fields[0]?.name || required) && fields.map((f, i) => (
        <input key={i} className="rax-date__value" aria-hidden tabIndex={-1} name={f.name} form={form} value={f.value} required={required} disabled={disabled}
          onChange={() => {}} onInvalid={() => own.current?.focus()} />
      ))}
    </div>
  );
}

export type DatePickerProps = { value: string | null; onValueChange: (v: string | null) => void } & PickerBaseProps;

export function DatePicker({ value, onValueChange, min, max, name, locale, weekStartsOn, clearable = true, today, defaultOpen, ...rest }: DatePickerProps) {
  const [open, setOpen] = useState(!!defaultOpen);
  const date = parsePlainDate(value);
  // re-clicking the selected day keeps it (the library reports undefined); the clear button clears
  return (
    <PickerShell {...rest} open={open} onOpenChange={setOpen}
      text={date && new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date)}
      onClear={clearable && !rest.required && date ? () => onValueChange(null) : undefined} clearLabel="Clear date" popupLabel="Choose date"
      fields={[{ name, value: date ? value! : "" }]}>
      <Calendar mode="single" selected={date ?? undefined} defaultMonth={date ?? parsePlainDate(today) ?? undefined}
        locale={locale} weekStartsOn={weekStartsOn} today={today} min={min} max={max}
        onSelect={(d: Date | undefined) => { if (d) onValueChange(formatPlainDate(d)); setOpen(false); }} />
    </PickerShell>
  );
}
