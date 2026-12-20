import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

// Runtime-locale formatting differs between server and browser (hydration mismatch) and ignores LabelsProvider.
const BAD = [
  /\.toLocale(?:Date|Time)?String\(\s*\)/,
  /\.localeCompare\(\s*[^,()]*(?:\([^()]*\))?\s*\)/, // one argument: no locale
  /\.localeCompare\([^,()]*(?:\([^()]*\))?\s*,\s*undefined/,
];
export const violations = (src: string) => src.split("\n").flatMap((l, i) => (BAD.some((r) => r.test(l)) ? [`${i + 1}: ${l.trim()}`] : []));

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [join(dir, e.name)] : []));

test("guard catches a bad fixture", () => {
  expect(violations("n.toLocaleString()")).toHaveLength(1);
  expect(violations("d.toLocaleDateString()")).toHaveLength(1);
  expect(violations("a.localeCompare(b)")).toHaveLength(1);
  expect(violations("a.localeCompare(String(b), undefined, { numeric: true })")).toHaveLength(1);
  expect(violations("n.toLocaleString(locale)")).toHaveLength(0);
  expect(violations("a.localeCompare(b, locale)")).toHaveLength(0);
});

test("src never formats or compares with the runtime locale", () => {
  const bad = files(join(__dirname, "../src")).flatMap((f) => violations(readFileSync(f, "utf8")).map((v) => `${f}:${v}`));
  expect(bad).toEqual([]);
});
