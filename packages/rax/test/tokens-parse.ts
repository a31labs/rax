import { readFileSync } from "node:fs";
import { formatHex, interpolate, parse } from "culori";

export type AccentInputs = { h: number; c: number; al: number; alDark: number; inkL: number; inkLDark: number; textColor: string; iconColor: string };

export const ROLE_NAMES = [
  "bg", "surface", "surface-2", "surface-3", "line", "line-strong", "edge", "ink", "ink-2", "ink-3",
  "focus", "accent", "accent-ink", "accent-soft", "accent-line", "accent-text", "accent-icon",
  "accent-2", "accent-2-ink", "accent-2-soft", "accent-2-line",
  "ok", "ok-soft", "ok-ink", "warn", "warn-soft", "warn-ink", "danger", "danger-soft", "danger-ink", "info", "info-soft", "info-ink", "warn-on",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6",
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
  while ((m = /max\(([^()]*)\)/.exec(v))) v = v.replace(m[0], String(Math.max(...split(m[1]!).map(Number))));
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

const INPUTS: Record<keyof AccentInputs, [string, string]> = {
  h: ["--rax-h", "--rax-h2"], c: ["--rax-c", "--rax-c2"], al: ["--rax-al", "--rax-al2"], alDark: ["--rax-al-dark", "--rax-al2-dark"],
  inkL: ["--rax-accent-ink-l", "--rax-accent-2-ink-l"], inkLDark: ["--rax-accent-ink-l-dark", "--rax-accent-2-ink-l-dark"],
  // light-mode colours for pale accents; the second accent has no text or icon role
  textColor: ["--rax-accent-text-color", ""], iconColor: ["--rax-accent-icon-color", ""],
};

/** Resolves the tokens of a mode; `inputs` set the accent, `inputs2` the optional second accent (unset ones fall back). */
export function readTokens(mode: "light" | "dark", inputs: Partial<AccentInputs> = {}, inputs2: Partial<AccentInputs> = {}): Record<string, string> {
  const { light, dark } = parseBlocks();
  const raw: Record<string, string> = { ...light, ...(mode === "dark" ? dark : {}) };
  for (const [p, [one, two]] of Object.entries(INPUTS) as [keyof AccentInputs, [string, string]][]) {
    if (inputs[p] !== undefined) raw[one] = String(inputs[p]);
    if (inputs2[p] !== undefined && two) raw[two] = String(inputs2[p]);
  }
  // var(--name) or var(--name, fallback); the fallback may nest two levels, e.g. color-mix(in oklab, var(--rax-accent) 60%, ...)
  const sub = (v: string): string =>
    v.replace(/var\((--[\w-]+)(?:,\s*((?:[^()]|\((?:[^()]|\([^()]*\))*\))*))?\)/g, (_, n: string, fb?: string) => sub(raw[n] ?? fb ?? ""));
  return Object.fromEntries(Object.keys(raw).map((k) => [k, evaluate(sub(raw[k]!))]));
}
