import { readFileSync } from "node:fs";
import { formatHex, interpolate, parse } from "culori";

export type AccentInputs = { h: number; c: number; al: number; alDark: number; inkL: number; inkLDark: number };

export const ROLE_NAMES = [
  "bg", "surface", "surface-2", "surface-3", "line", "line-strong", "edge", "ink", "ink-2", "ink-3",
  "focus", "accent", "accent-ink", "accent-soft", "accent-line",
  "ok", "ok-soft", "ok-ink", "warn", "warn-soft", "warn-ink", "danger", "danger-soft", "danger-ink",
];

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

// ponytail: regex parser, fine for our own tokens file; switch to postcss if it grows conditionals.
export function parseBlocks() {
  const blocks = { light: {}, dark: {}, darkMedia: {} } as Record<"light" | "dark" | "darkMedia", Record<string, string>>;
  let seenRoot = 0;
  const contrastAt = css.indexOf("@media (prefers-contrast");
  for (const { 1: sel, 2: body, index } of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (index >= contrastAt) continue; // user preference override, not a mode
    const s = sel!.trim();
    // the first plain :root (inputs) and the light role scope are light; later :root blocks sit in @media rules
    const key = s.startsWith(":root:not") ? "darkMedia" : s === ":root" ? (seenRoot++ ? null : "light")
      : s === ':root, [data-mode="light"]' ? "light" : s.includes('data-mode="dark"') ? "dark" : null;
    if (!key) continue;
    for (const [, name, value] of body!.matchAll(/(--rax-[\w-]+)\s*:\s*([^;]+);/g)) blocks[key][name!] = value!.trim().replace(/\s+/g, " ");
  }
  return blocks;
}

const split = (s: string) => {
  const out: string[] = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
};

function evaluate(v: string): string {
  let m: RegExpExecArray | null;
  // innermost numeric math first: calc(a + b - c), clamp(lo, v, hi), max(...)
  while ((m = /(calc|clamp|max)\(([^()]*)\)/.exec(v))) {
    const args = split(m[2]!);
    const n = m[1] === "calc" ? m[2]!.split(/\s+(?=[+-]\s)/).reduce((s, t) => s + Number(t.replace(/^\+\s*|\s+/g, "")), 0)
      : m[1] === "clamp" ? Math.min(Number(args[2]), Math.max(Number(args[0]), Number(args[1]))) : Math.max(...args.map(Number));
    v = v.replace(m[0], String(n));
  }
  const mix = /^color-mix\(in oklab,(.*)\)$/.exec(v);
  if (mix) {
    const [a, b] = split(mix[1]!).map((p) => {
      const pm = /^(.*?)(?:\s+([\d.]+)%)?$/.exec(p)!;
      return { color: evaluate(pm[1]!.trim()), pct: pm[2] ? Number(pm[2]) : undefined };
    });
    // share of the first colour: its own percentage, else the rest after the second's
    const share = (a!.pct ?? 100 - (b!.pct ?? 50)) / 100;
    return formatHex(interpolate([b!.color, a!.color], "oklab")(share))!;
  }
  const c = parse(v);
  return c ? (formatHex(c) ?? v) : v;
}

export function readTokens(mode: "light" | "dark", inputs: Partial<AccentInputs> = {}): Record<string, string> {
  const { light, dark } = parseBlocks();
  const raw: Record<string, string> = { ...light, ...(mode === "dark" ? dark : {}) };
  const map: Record<string, keyof AccentInputs> = {
    "--rax-h": "h", "--rax-c": "c", "--rax-al": "al", "--rax-al-dark": "alDark",
    "--rax-accent-ink-l": "inkL", "--rax-accent-ink-l-dark": "inkLDark",
  };
  for (const [k, p] of Object.entries(map)) if (inputs[p] !== undefined) raw[k] = String(inputs[p]);
  const sub = (v: string): string => v.replace(/var\((--[\w-]+)\)/g, (_, n) => sub(raw[n] ?? ""));
  return Object.fromEntries(Object.keys(raw).map((k) => [k, evaluate(sub(raw[k]!))]));
}
