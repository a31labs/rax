/* eslint-disable jsx-a11y/role-supports-aria-props, jsx-a11y/no-autofocus -- aria-required marks the trigger as a required form field; autoFocus is react-day-picker's prop, not DOM autofocus */
import { CalendarDays, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { DayPicker, type DayPickerProps, getDefaultClassNames, type Matcher } from "react-day-picker";
import { cx } from "../lib/cx";
import { useHydrated } from "../lib/use-hydrated";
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
  /** Copy that is not a date: the clear button, the popup's name, the presets list, the time field, the month navigation. */
  labels?: Partial<PickerLabels>;
} & Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "name" | "form" | "type">;

export type PickerLabels = { clear: string; popup: string; presets: string; time: string; nav: string };
const LABELS: PickerLabels = { clear: "Clear date", popup: "Choose date", presets: "Presets", time: "Time", nav: "Month navigation" };
export const pickerLabels = (own: Partial<PickerLabels>, theirs?: Partial<PickerLabels>): PickerLabels => ({ ...LABELS, ...own, ...theirs });

// the pickers wait for hydration before formatting with the default locale; with an explicit locale (and zone) they render on the server
export { useHydrated };

// the library's markup, renamed into the rax namespace; its stylesheet is never imported
const CLASS_NAMES = Object.fromEntries(Object.entries(getDefaultClassNames()).map(([k, v]) => [k, v.replace("rdp-", "rax-cal-")]));

/** min/max as Date bounds; a bad or crossed pair is dropped so the user is never locked out. */
export function bounds(min?: string, max?: string) {
  let lo = parsePlainDate(min), hi = parsePlainDate(max);
  if (lo && hi && lo > hi) lo = hi = null;
  return { lo, hi };
}

type Own = "locale" | "weekStartsOn" | "today" | "min" | "max" | "labels";
type CalendarProps = { navLabel: string; locale?: string; weekStartsOn?: PickerBaseProps["weekStartsOn"]; today?: string; min?: string; max?: string }
  & (DayPickerProps extends infer P ? (P extends unknown ? Omit<P, Own> : never) : never); // keeps the mode union intact

/** DayPicker with Rax classes, Intl formatting for the locale and min/max as disabled days. */
export function Calendar({ navLabel, locale, weekStartsOn, today, min, max, ...rest }: CalendarProps) {
  const { lo, hi } = bounds(min, max);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o);
  // getWeekInfo() is the standard; some engines ship the older weekInfo getter, others neither (then the library's default)
  const loc = new Intl.Locale(fmt({}).resolvedOptions().locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
  const week = loc.getWeekInfo?.() ?? loc.weekInfo;
  const rel = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const cap = (x: string) => x.charAt(0).toLocaleUpperCase(locale) + x.slice(1);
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
      formatters={{
        formatCaption: (d) => fmt({ month: "long", year: "numeric" }).format(d),
        formatWeekdayName: (d) => fmt({ weekday: "short" }).format(d),
        formatDay: (d) => fmt({ day: "numeric" }).format(d),
      }}
      labels={{
        labelGrid: (d) => fmt({ month: "long", year: "numeric" }).format(d),
        labelWeekday: (d) => fmt({ weekday: "long" }).format(d),
        labelNav: () => navLabel,
        // the target month in the name keeps it apart from a "Last month" preset
        labelPrevious: (m) => `${cap(rel.format(-1, "month"))}${m ? ` (${fmt({ month: "long", year: "numeric" }).format(m)})` : ""}`,
        labelNext: (m) => `${cap(rel.format(1, "month"))}${m ? ` (${fmt({ month: "long", year: "numeric" }).format(m)})` : ""}`,
        // selection is announced through aria-selected on the cell
        labelDayButton: (d, m) => `${m.today ? `${cap(rel.format(0, "day"))}, ` : ""}${fmt({ dateStyle: "full" }).format(d)}`,
      }}
    />
  );
}

/** Open state; a popup open from the first render (defaultOpen) leaves focus alone, one the user opens moves focus to a day. */
export function usePickerOpen(defaultOpen: boolean | undefined, blocked: boolean | undefined) {
  const [state, setState] = useState<"closed" | "initial" | "user">(defaultOpen && !blocked ? "initial" : "closed");
  return { open: state !== "closed", focusDay: state === "user", setOpen: (o: boolean) => setState(o ? "user" : "closed") };
}

type ShellProps = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Move focus into the popup (user opened it) or leave it alone (open from the first render). */
  focusDay: boolean;
  text: string | null;
  onClear?: () => void;
  labels: PickerLabels;
  /** Posted fields; each is a visually hidden input so `required` blocks submit (a type="hidden" input cannot). */
  fields: { name?: string; value: string }[];
  popupClassName?: string;
  children: ReactNode;
} & Omit<PickerBaseProps, "min" | "max" | "name" | "locale" | "weekStartsOn" | "clearable" | "today" | "defaultOpen" | "labels">;

/** Trigger with Input's shape, the calendar popover, the clear button beside the trigger and the form fields. */
export function PickerShell({ open, onOpenChange, focusDay, text, onClear, labels, fields, popupClassName, children, placeholder, readOnly, disabled, required, form, container, className, ref, ...rest }: ShellProps) {
  const own = useRef<HTMLButtonElement | null>(null);
  const setRef = (el: HTMLButtonElement | null) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <div className={cx("rax-date", className)}>
      <Popover open={open && !readOnly && !disabled} onOpenChange={(o) => { if (!o || !(readOnly || disabled)) onOpenChange(o); }} container={container} initialFocus={focusDay} aria-label={labels.popup} className={cx("rax-date__popup", popupClassName)}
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
        <button type="button" className="rax-date__clear" aria-label={labels.clear} onClick={() => { onClear(); own.current?.focus(); }}><X aria-hidden /></button>
      )}
      {(fields[0]?.name || required) && fields.map((f, i) => (
        <input key={i} className="rax-date__value" aria-hidden tabIndex={-1} name={f.name} form={form} value={f.value} required={required && !readOnly} disabled={disabled}
          onChange={() => {}} onInvalid={() => own.current?.focus()} />
      ))}
    </div>
  );
}

export type DatePickerProps = { value: string | null; onValueChange: (v: string | null) => void } & PickerBaseProps;

export function DatePicker({ value, onValueChange, min, max, name, locale, weekStartsOn, clearable = true, today, defaultOpen, labels, ...rest }: DatePickerProps) {
  const { open, setOpen, focusDay } = usePickerOpen(defaultOpen, rest.readOnly || rest.disabled);
  const date = parsePlainDate(value);
  const l = pickerLabels({}, labels);
  const hydrated = useHydrated();
  // re-clicking the selected day keeps it (the library reports undefined); the clear button clears
  return (
    <PickerShell {...rest} open={open} onOpenChange={setOpen} focusDay={focusDay}
      text={date && (hydrated || locale ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date) : value)}
      onClear={clearable && !rest.required && date ? () => onValueChange(null) : undefined} labels={l}
      fields={[{ name, value: date ? value! : "" }]}>
      <Calendar navLabel={l.nav} autoFocus={focusDay} mode="single" selected={date ?? undefined} defaultMonth={date ?? parsePlainDate(today) ?? undefined}
        locale={locale} weekStartsOn={weekStartsOn} today={today} min={min} max={max}
        onSelect={(d: Date | undefined) => { if (d) onValueChange(formatPlainDate(d)); setOpen(false); }} />
    </PickerShell>
  );
}
