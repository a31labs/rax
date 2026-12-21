import { type ComponentProps, useEffect, useState } from "react";
import { cx } from "../lib/cx";
import { useHydrated } from "../lib/use-hydrated";
import { useLocale } from "../labels";
import { intl } from "../lib/intl";

export type RelativeTimeProps = {
  date: Date | string | number;
  locale?: string;
  now?: Date | number;
} & Omit<ComponentProps<"time">, "children" | "dateTime">;

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [["second", 60], ["minute", 60], ["hour", 24], ["day", 30], ["month", 12], ["year", Infinity]];

function relative(ms: number, locale?: string) {
  let n = ms / 1000;
  let unit: Intl.RelativeTimeFormatUnit = "second";
  for (const [u, size] of STEPS) {
    unit = u;
    if (Math.abs(Math.round(n)) < size) break; // rounded, so 59.6 minutes reads "1 hour", not "60 minutes"
    n /= size;
  }
  return intl(Intl.RelativeTimeFormat, locale, { numeric: "auto" }).format(Math.round(n), unit);
}

export function RelativeTime({ date, locale: localeProp, now, className, title, ...rest }: RelativeTimeProps) {
  const ctx = useLocale();
  const locale = localeProp ?? ctx;
  const d = new Date(date);
  const t = d.getTime();
  const hydrated = useHydrated();
  // server and browser differ in time zone (and default locale), so until hydration both show the same UTC stamp
  const absolute = Number.isNaN(t) ? "" : hydrated ? intl(Intl.DateTimeFormat, locale, { dateStyle: "medium", timeStyle: "short" }).format(d) : `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
  // null on the server and while hydrating, so the first render matches; a timer then switches to relative text
  const [clock, setClock] = useState<number | null>(null);
  useEffect(() => {
    if (now != null) return;
    const update = () => setClock(Date.now());
    const first = setTimeout(update);
    // under an hour the text changes every few seconds; older dates are left alone
    const id = Math.abs(Date.now() - t) < 3_600_000 ? setInterval(update, 30_000) : undefined;
    return () => { clearTimeout(first); clearInterval(id); };
  }, [t, now]);
  const ref = now != null ? new Date(now).getTime() : clock;
  return (
    <time {...rest} dateTime={Number.isNaN(t) ? undefined : d.toISOString()} title={title ?? absolute} className={cx("rax-time", className)}>
      {ref == null || Number.isNaN(t) ? absolute : relative(t - ref, locale)}
    </time>
  );
}
