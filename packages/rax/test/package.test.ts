// @vitest-environment node
import { execFileSync, execSync } from "node:child_process";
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
}, 300_000); // a full tsup build of every entry; GitHub runners need over two minutes

test("root export has no table dependency", () => {
  expect(read("dist/index.js")).not.toMatch(/@tanstack/);
  expect(read("dist/index.js")).not.toMatch(/recharts/);
  expect(read("dist/index.js")).not.toMatch(/react-day-picker|date-fns/);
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

// a consumer's view: resolve every export by package name (Node self-reference goes through "exports" into dist)
test("every export resolves from dist the way a consumer imports it", () => {
  const pkg = JSON.parse(read("package.json"));
  for (const [key, target] of Object.entries<string | { types: string; import: string }>(pkg.exports))
    for (const file of typeof target === "string" ? [target] : [target.types, target.import]) expect(() => read(file), `${key} -> ${file}`).not.toThrow();
  const code = `const pkg = ${JSON.stringify(pkg.name)};
    for (const k of ${JSON.stringify(Object.keys(pkg.exports).filter((k) => !k.endsWith(".css")))}) {
      const m = await import(k === "." ? pkg : pkg + k.slice(1));
      if (!Object.keys(m).length) throw new Error("empty export " + k);
    }`;
  expect(() => execFileSync("node", ["--input-type=module", "-e", code], { cwd: root, stdio: "pipe" })).not.toThrow();
});

test("dist/styles.css imports resolve inside dist", () => {
  const css = read("dist/styles.css");
  for (const [, rel] of css.matchAll(/@import "(\.[^"]+)"/g)) expect(() => readFileSync(root + "dist/" + rel)).not.toThrow();
});
