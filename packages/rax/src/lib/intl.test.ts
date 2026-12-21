import { expect, test } from "vitest";
import { intl } from "./intl";

test("shares one formatter per constructor, locale and options", () => {
  const a = intl(Intl.NumberFormat, "de");
  expect(intl(Intl.NumberFormat, "de")).toBe(a);
  expect(intl(Intl.NumberFormat, "en")).not.toBe(a);
  expect(intl(Intl.NumberFormat, "de", { style: "percent" })).not.toBe(a);
  expect(intl(Intl.DateTimeFormat, "de")).not.toBe(a);
  expect(a.format(1234.5)).toBe("1.234,5");
});

test("stays bounded when callers pass many distinct locales (e.g. from request headers)", () => {
  const first = intl(Intl.NumberFormat, "de-x-p0");
  for (let i = 1; i < 1000; i++) intl(Intl.NumberFormat, `de-x-p${i}`);
  expect(intl(Intl.NumberFormat, "de-x-p0")).not.toBe(first);
});
