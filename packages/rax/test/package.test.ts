// @vitest-environment node
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { expect, test } from "vitest";

const root = new URL("../", import.meta.url).pathname;
const read = (p: string) => readFileSync(root + p, "utf8");
const componentDirs = () => readdirSync(root + "src").filter((d) => d !== "lib" && d !== "styles" && statSync(`${root}src/${d}`).isDirectory());

test("package passes publint and exports every component", () => {
  execSync("pnpm build && pnpm exec publint --strict", { cwd: root, stdio: "pipe" });
  const pkg = JSON.parse(read("package.json"));
  for (const dir of componentDirs()) expect(pkg.exports[`./${dir}`]).toBeDefined();
  expect(pkg.files).toContain("DESIGN.md");
}, 120_000);

test("root export has no table dependency", () => {
  expect(read("dist/index.js")).not.toMatch(/@tanstack/);
});

test("DESIGN.md names every exported component", () => {
  for (const dir of componentDirs()) expect(read("DESIGN.md")).toContain(`@a31labs/rax/${dir}`);
});

const jsFiles = (d: string): string[] =>
  readdirSync(root + d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? jsFiles(`${d}/${e.name}`) : e.name.endsWith(".js") ? [`${d}/${e.name}`] : []));

test("every dist JS file starts with the use client directive", () => {
  const files = jsFiles("dist");
  expect(files.length).toBeGreaterThan(30);
  for (const f of files) expect(read(f).startsWith('"use client";'), f).toBe(true);
});

test("dist/styles.css imports resolve inside dist", () => {
  const css = read("dist/styles.css");
  for (const [, rel] of css.matchAll(/@import "(\.[^"]+)"/g)) expect(() => readFileSync(root + "dist/" + rel)).not.toThrow();
});
