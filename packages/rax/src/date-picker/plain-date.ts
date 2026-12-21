import { TZDate } from "react-day-picker";
import { intl } from "../lib/intl";

// A plain date is a "YYYY-MM-DD" string: no time, no zone. The calendar works with Date objects,
// so a plain date maps to local midnight of that day and back through the local getters, never toISOString.

const PLAIN = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** Local midnight of a `YYYY-MM-DD` string; null when missing or not a real calendar day. */
export function parsePlainDate(s: string | null | undefined): Date | null {
  const m = PLAIN.exec(s ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return formatPlainDate(d) === s ? d : null; // rejects 2026-02-30 (rolls over) and years below 100
}

/** The local calendar day of a Date as `YYYY-MM-DD`. */
export function formatPlainDate(d: Date): string {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Shift a valid plain date by whole days (calendar days, so DST never matters). */
export function addDays(s: string, n: number): string {
  const d = parsePlainDate(s)!;
  return formatPlainDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
export const isTime = (s: string | null | undefined): s is string => HHMM.test(s ?? "");

const zoneOf = (timeZone?: string) => timeZone ?? intl(Intl.DateTimeFormat).resolvedOptions().timeZone;

/** The wall-clock date and time of an instant in a zone (default: the viewer's). */
export function zonedParts(instant: Date, timeZone?: string): { date: string; time: string } {
  const parts = intl(Intl.DateTimeFormat, "en-US", {
    timeZone: zoneOf(timeZone), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(instant);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

/** Today as a plain date in a zone (default: the viewer's). */
export const todayIn = (timeZone?: string) => zonedParts(new Date(), timeZone).date;

/**
 * The instant of a wall-clock date and time in a zone. A skipped time (spring forward) moves forward
 * past the gap; a repeated time (fall back) takes the earlier of the two instants, whatever the system zone.
 */
export function zonedInstant(date: string, time: string, timeZone?: string): Date | null {
  const d = parsePlainDate(date);
  if (!d || !isTime(time)) return null;
  const zone = zoneOf(timeZone);
  const t = new TZDate(d.getFullYear(), d.getMonth(), d.getDate(), Number(time.slice(0, 2)), Number(time.slice(3)), zone).getTime();
  // TZDate picks either instant of a repeated time depending on the system zone. Probe earlier instants (largest shift first,
  // so the first hit is the earliest) and keep one Intl shows at the same wall clock; covers 30 min, 1 h and 2 h shifts.
  for (const min of [120, 60, 30]) {
    const earlier = new Date(t - min * 60_000), p = zonedParts(earlier, zone);
    if (p.date === date && p.time === time) return earlier;
  }
  return new Date(t);
}
