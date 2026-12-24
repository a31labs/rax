// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { parseBlocks, ROLE_NAMES } from "./tokens-parse";

const root = new URL("../src", import.meta.url).pathname;
const walk = (d: string): string[] =>
  readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith(".css") ? [join(d, e.name)] : []);
const allCss = () => walk("");
const cssFilesExcept = (ex: string[]) => allCss().filter((f) => !ex.includes(f.replace(/^styles\//, "")));
const read = (f: string) => readFileSync(join(root, existsSync(join(root, f)) ? f : `styles/${f}`), "utf8");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");

// top-level statements: [prelude, hasBlock]
function statements(src: string) {
  const out: { head: string; block: boolean }[] = [];
  let depth = 0, cur = "";
  for (const ch of strip(src)) {
    if (ch === "{") { if (!depth++) { out.push({ head: cur.trim(), block: true }); cur = ""; continue; } }
    else if (ch === "}") { if (!--depth) continue; }
    else if (ch === ";" && !depth) { out.push({ head: cur.trim(), block: false }); cur = ""; continue; }
    if (!depth) cur += ch;
  }
  return out;
}
const firstStatement = (f: string) => statements(read(f))[0]!.head + ";";
const topLevelRulesOutsideLayer = (f: string, layer: string) =>
  statements(read(f)).filter((s) => s.head !== `@layer ${layer}` && !s.head.startsWith("@import")).map((s) => s.head);
const FONT_LITERAL = /font-family:(?!\s*var\()/i;
const literals = (f: string, re: RegExp) => (strip(read(f)).match(new RegExp(re, "gi")) ?? []);

test("layer order is declared first", () => {
  expect(firstStatement("styles.css")).toBe("@layer theme, base, rax, components, utilities;");
});
test("every rule outside tokens lives in @layer rax", () => {
  for (const f of cssFilesExcept(["tokens.css", "tailwind.css", "compat/shadcn.css", "styles.css"]))
    expect(topLevelRulesOutsideLayer(f, "rax"), f).toEqual([]);
});
test("no literal colours or font families outside tokens.css", () => {
  for (const f of cssFilesExcept(["tokens.css"]))
    expect(literals(f, new RegExp(`(oklch|rgb|hsl)\\(|#[0-9a-f]{3,8}\\b|${FONT_LITERAL.source}`, "i")), f).toEqual([]);
});
// a stylesheet missing from styles.css ships its component unstyled, without any error
test("styles.css imports every stylesheet", () => {
  const imported = [...read("styles.css").matchAll(/@import "\.\.?\/([^"]+)"/g)].map((m) => m[1]);
  for (const f of cssFilesExcept(["styles.css", "tailwind.css", "compat/shadcn.css"])) expect(imported, f).toContain(f.replace(/^styles\//, ""));
});

// DESIGN.md ships in the package and is what rax-mcp serves, so its colour tables must not drift from the tokens
test("DESIGN.md colour tables match tokens.css", () => {
  const design = readFileSync(new URL("../DESIGN.md", import.meta.url), "utf8");
  const { light, dark } = parseBlocks();
  const norm = (v: string) => v.replace(/var\(--rax-(\w+)\)/g, "$1").replace(/\d*\.?\d+/g, (n) => String(Number(n)));
  const rows = [
    ...[...design.matchAll(/^\| `(--rax-[\w-]+)` \| (oklch\(.+?\)) \| (oklch\(.+?\)) \|$/gm)].map((m) => [m[1]!, m[2]!, m[3]!] as const),
    ...[...design.matchAll(/^\| (\d) \| (oklch\(.+?\)) \| (oklch\(.+?\)) \|$/gm)].map((m) => [`--rax-chart-${m[1]}`, m[2]!, m[3]!] as const),
  ];
  expect(rows.length).toBeGreaterThanOrEqual(17);
  for (const [name, l, d] of rows) expect([name, norm(l), norm(d)]).toEqual([name, norm(light[name]!), norm(dark[name]!)]);
});

test("no transition: all", () => { for (const f of allCss()) expect(read(f)).not.toMatch(/transition:\s*all/); });
test("tailwind bridge covers every role", () => {
  for (const role of ROLE_NAMES) expect(read("tailwind.css")).toContain(`var(--rax-${role})`);
});
test("shadcn compat maps the common shadcn variables", () => {
  for (const v of ["background","foreground","card","card-foreground","popover","popover-foreground","primary","primary-foreground","secondary","secondary-foreground","muted","muted-foreground","accent","accent-foreground","destructive","destructive-foreground","border","input","ring","radius","font-sans","font-mono","sidebar","sidebar-foreground","sidebar-primary","sidebar-primary-foreground","sidebar-accent","sidebar-accent-foreground","sidebar-border","sidebar-ring"])
    expect(read("compat/shadcn.css")).toMatch(new RegExp(`--${v}:\\s*var\\(--rax-`));
});
test("font-family rule allows var() and catches literals", () => {
  expect("font-family: var(--rax-mono)").not.toMatch(FONT_LITERAL);
  expect('font-family: "Inter"').toMatch(FONT_LITERAL);
});

// simple specificity for this file's selector shapes: attributes/pseudo-classes count as b, a leading tag/:root as c
const spec = (sel: string) => (sel.match(/\[[^\]]+\]/g)?.length ?? 0) * 10 + (sel.startsWith(":root") ? 10 : 0);

test("coarse-pointer sizes win the cascade over every density selector", () => {
  const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
  const coarse = css.indexOf("@media (pointer: coarse)");
  const coarseSels = css.slice(coarse).split("{")[1]!.split(",").map((x) => x.trim());
  const densitySels = [...css.slice(0, coarse).matchAll(/([^{}]*data-density[^{}]*)\{/g)].flatMap((m) => m[1]!.split(",").map((x) => x.trim()));
  expect(densitySels.length).toBeGreaterThanOrEqual(4);
  // every density selector has an equal-specificity twin in the later coarse block, so source order decides
  for (const d of densitySels) expect(coarseSels.some((c) => c === d && spec(c) === spec(d)), d).toBe(true);
  const body = css.slice(coarse).split("{")[2]!.split("}")[0]!;
  for (const [k, v] of Object.entries({ "h-ctl": "44px", "h-ctl-sm": "40px", "px-ctl": "16px", "row-h": "48px", "cell-px": "16px" }))
    expect(body, k).toMatch(new RegExp(`--rax-${k}:\\s*${v};`));
});

// iOS zooms into a text field below 16px on focus: on touch screens every text field takes --rax-fs-input (16px)
const TEXT_FIELD = /\.rax-(input|textarea|combobox__input|tags__input)\b/;
test("text fields use --rax-fs-input, which coarse pointers set to 16px", () => {
  const tokens = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
  const coarse = tokens.slice(tokens.indexOf("@media (pointer: coarse)"));
  expect(coarse.split("{")[2]!.split("}")[0]).toMatch(/--rax-fs-input:\s*16px;/);
  let fields = 0;
  for (const f of cssFilesExcept(["tokens.css"]))
    for (const [, sel, body] of strip(read(f)).matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (TEXT_FIELD.test(sel!) && /font-size:/.test(body!)) {
        fields++;
        expect(body, `${f}: ${sel!.trim()}`).toMatch(/font-size:\s*var\(--rax-fs-input,/);
      }
  expect(fields).toBeGreaterThanOrEqual(6);
});

// a 64px minimum per tab made the bar scroll sideways on a 360px phone with six or more items
test("phone tab bar tabs share its width", () => {
  const css = strip(read("rail-shell/rail-shell.css"));
  const phone = css.slice(css.indexOf("@media (max-width: 639px)"));
  expect(phone).toMatch(/\.rax-rail__list\s*\{\s*display:\s*contents;/);
  expect(phone).toMatch(/\.rax-rail__link\s*\{[^}]*min-width:\s*0;/);
});

test("prefers-contrast: more wins over every mode scope", () => {
  const css = strip(readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8"));
  const at = css.indexOf("@media (prefers-contrast: more)");
  const [sels, body] = css.slice(at).split("{").slice(1, 3).map((x) => x.split("}")[0]!);
  const contrastSels = sels!.split(",").map((x) => x.trim());
  const modeSels = [...css.slice(0, at).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => /--rax-(ink-2|edge):/.test(m[2]!)).flatMap((m) => m[1]!.split(",").map((x) => x.trim()));
  expect(modeSels.length).toBeGreaterThanOrEqual(5);
  // identical selectors have identical specificity, and the contrast block comes later, so it wins in every scope
  for (const s of modeSels) expect(contrastSels, s).toContain(s);
  expect(body).toMatch(/--rax-ink-2:\s*var\(--rax-ink\);/);
  expect(body).toMatch(/--rax-edge:\s*var\(--rax-ink\);/);
});

// A misspelled var(--rax-*) without a fallback resolves to nothing and fails silently, so every one must be defined somewhere
// (CSS, or an inline style in a component). var(--rax-x, fallback) is allowed: optional inputs such as --rax-h2 work that way.
const sources = (d: string): string[] =>
  readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(d, e.name)) : /\.(css|tsx?)$/.test(e.name) && !e.name.includes(".test.") ? [join(d, e.name)] : []);
function undefinedVars(files: string[]) {
  const defined = new Set(files.flatMap((s) => [...s.matchAll(/["']?(--rax-[\w-]+)["']?\s*:/g)].map((m) => m[1]!)));
  return files.flatMap((s) => [...s.matchAll(/var\(\s*(--rax-[\w-]+)\s*\)/g)].map((m) => m[1]!)).filter((v) => !defined.has(v));
}
test("undefinedVars catches a missing token and accepts fallbacks and inline definitions", () => {
  expect(undefinedVars([":root { --rax-ink: #000; }", ".a { color: var(--rax-inc); }"])).toEqual(["--rax-inc"]);
  expect(undefinedVars([".a { color: var(--rax-h2, var(--rax-h)); }", 'style={{ "--rax-h": 1 }}'])).toEqual([]);
});
test("every var(--rax-*) without a fallback is defined", () => {
  const files = sources("").map((f) => strip(readFileSync(join(root, f), "utf8")));
  expect(files.length).toBeGreaterThan(100);
  expect(undefinedVars(files)).toEqual([]);
});

test("padding follows the density, and compact stays tighter than phones", () => {
  const css = strip(read("tokens.css"));
  const phone = css.indexOf("@media (max-width: 639.98px)"), compact = css.indexOf(':root[data-density="compact"]');
  expect(phone).toBeGreaterThan(0);
  expect(compact).toBeGreaterThan(phone);
  const px = (from: number) => Number(css.slice(from).match(/--rax-pad-x:\s*(\d+)px/)![1]);
  expect(px(compact)).toBeLessThan(px(phone));
  expect(px(phone)).toBeLessThan(px(0));
  for (const f of ["panel/panel.css", "stat/stat.css", "data-table/data-table.css"]) expect(read(f), f).toContain("var(--rax-pad-x)");
});
