import { expect, test } from "vitest";
import { DEFAULT_PRESETS } from "./date-range-picker";
import { addDays, formatPlainDate, parsePlainDate, zonedInstant, zonedParts } from "./plain-date";

// `pnpm test` also runs this file with TZ=America/Los_Angeles and TZ=Pacific/Auckland
test("the TZ under test is in effect", () => {
  if (process.env.TZ) expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(process.env.TZ);
});

test("plain dates round-trip unchanged in the current zone", () => {
  for (const s of ["2026-03-01", "2026-03-29", "2026-10-25", "2026-12-31", "2024-02-29", "2026-04-05", "2026-09-27"]) {
    const d = parsePlainDate(s)!;
    expect(d.getHours()).toBe(0);
    expect(formatPlainDate(d)).toBe(s);
  }
});

test("invalid plain dates parse to null", () => {
  for (const s of ["2026-02-30", "2025-02-29", "abc", "", "2026-1-01", "2026-13-01", "0099-01-01", "2026-03-01T00:00", null, undefined])
    expect(parsePlainDate(s), String(s)).toBeNull();
});

test("addDays crosses months, years and DST changes by calendar days", () => {
  expect(addDays("2026-03-28", 1)).toBe("2026-03-29");
  expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
  expect(addDays("2026-10-24", 2)).toBe("2026-10-26");
  expect(addDays("2026-04-05", 1)).toBe("2026-04-06");
  expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
});

test("presets are relative to the given today", () => {
  const r = Object.fromEntries(DEFAULT_PRESETS.map((p) => [p.label, p.range("2026-03-10")]));
  expect(r).toEqual({
    Today: { from: "2026-03-10", to: "2026-03-10" },
    "Last 7 days": { from: "2026-03-04", to: "2026-03-10" },
    "Last 30 days": { from: "2026-02-09", to: "2026-03-10" },
    "This month": { from: "2026-03-01", to: "2026-03-10" },
    "Last month": { from: "2026-02-01", to: "2026-02-28" },
  });
  expect(DEFAULT_PRESETS.at(-1)!.range("2026-01-15")).toEqual({ from: "2025-12-01", to: "2025-12-31" });
});

test("zoned wall clock to instant and back", () => {
  expect(zonedInstant("2026-07-01", "09:00", "Europe/Vienna")!.toISOString()).toBe("2026-07-01T07:00:00.000Z");
  expect(zonedInstant("2026-01-15", "09:00", "Europe/Vienna")!.toISOString()).toBe("2026-01-15T08:00:00.000Z");
  expect(zonedParts(new Date("2026-07-01T07:00:00Z"), "Europe/Vienna")).toEqual({ date: "2026-07-01", time: "09:00" });
  expect(zonedParts(new Date("2026-03-01T23:30:00Z"), "Pacific/Auckland")).toEqual({ date: "2026-03-02", time: "12:30" });
});

test("DST: a skipped time moves past the gap, a repeated time takes the earlier instant", () => {
  // Vienna 2026-03-29 02:00 → 03:00; 02:30 does not exist
  expect(zonedInstant("2026-03-29", "02:30", "Europe/Vienna")!.toISOString()).toBe("2026-03-29T01:30:00.000Z");
  // Vienna 2026-10-25 03:00 → 02:00; 02:30 happens twice (CEST 00:30Z, CET 01:30Z)
  expect(zonedInstant("2026-10-25", "02:30", "Europe/Vienna")!.toISOString()).toBe("2026-10-25T00:30:00.000Z");
  expect(zonedInstant("2026-10-25", "03:00", "Europe/Vienna")!.toISOString()).toBe("2026-10-25T02:00:00.000Z");
  expect(zonedInstant("2026-10-25", "01:59", "Europe/Vienna")!.toISOString()).toBe("2026-10-24T23:59:00.000Z");
});

test("DST of other sizes: Troll (2 h) and Lord Howe (30 min) repeated times take the earlier instant", () => {
  // Troll 2026-10-25 03:00 +02 → 01:00 +00; 02:30 at +02 is 00:30Z, at +00 is 02:30Z
  expect(zonedInstant("2026-10-25", "02:30", "Antarctica/Troll")!.toISOString()).toBe("2026-10-25T00:30:00.000Z");
  // Lord Howe 2026-04-05 02:00 +11 → 01:30 +10:30; 01:45 at +11 is 14:45Z the day before, at +10:30 is 15:15Z
  expect(zonedInstant("2026-04-05", "01:45", "Australia/Lord_Howe")!.toISOString()).toBe("2026-04-04T14:45:00.000Z");
});

test("zonedInstant rejects bad input", () => {
  expect(zonedInstant("2026-02-30", "09:00", "Europe/Vienna")).toBeNull();
  expect(zonedInstant("2026-03-01", "24:00", "Europe/Vienna")).toBeNull();
});
