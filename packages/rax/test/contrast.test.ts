// @vitest-environment node
import { readFileSync } from "node:fs";
import { differenceEuclidean, wcagContrast } from "culori";
import { describe, expect, test } from "vitest";
import { type AccentInputs, parseBlocks, readTokens } from "./tokens-parse";

const contrast = (a: string | undefined, b: string | undefined) => wcagContrast(a!, b!);
const oklabDelta = (a: string, b: string) => 100 * differenceEuclidean("oklab")(a, b);

const PRESETS: Record<string, Partial<AccentInputs>> = {
  blue: { h: 258, c: 0.22, al: 0.55, alDark: 0.66, inkL: 0.99, inkLDark: 0.16 },
  teal: { h: 175, c: 0.13, al: 0.5, alDark: 0.72, inkL: 0.99, inkLDark: 0.16 },
  yellow: { h: 88, c: 0.16, al: 0.8, alDark: 0.82, inkL: 0.16, inkLDark: 0.16, textColor: "oklch(0.54 0.12 80)", iconColor: "oklch(0.64 0.14 85)" },
  violet: { h: 290, c: 0.17, al: 0.52, alDark: 0.7, inkL: 0.99, inkLDark: 0.16 },
  graphite: { h: 260, c: 0, al: 0.25, alDark: 0.9, inkL: 0.99, inkLDark: 0.16 },
};

test("media dark block mirrors the explicit dark block", () => {
  const { dark, darkMedia } = parseBlocks();
  expect(darkMedia).toEqual(dark);
});

for (const mode of ["light", "dark"] as const)
  for (const [name, p] of Object.entries(PRESETS)) {
    const t = readTokens(mode, p);
    describe(`${mode} ${name}`, () => {
      test("text", () => {
        expect(contrast(t["--rax-ink"], t["--rax-surface"])).toBeGreaterThanOrEqual(7);
        expect(contrast(t["--rax-ink-2"], t["--rax-surface"])).toBeGreaterThanOrEqual(7);
        expect(contrast(t["--rax-ink-2"], t["--rax-surface-2"])).toBeGreaterThanOrEqual(7);
        expect(contrast(t["--rax-ink-3"], t["--rax-surface"])).toBeGreaterThanOrEqual(4.5);
      });
      test("edges and focus", () => {
        expect(contrast(t["--rax-edge"], t["--rax-surface"])).toBeGreaterThanOrEqual(3);
        expect(contrast(t["--rax-focus"], t["--rax-surface"])).toBeGreaterThanOrEqual(3);
        expect(contrast(t["--rax-focus"], t["--rax-bg"])).toBeGreaterThanOrEqual(3);
      });
      test("accent", () => {
        expect(contrast(t["--rax-accent-ink"], t["--rax-accent"])).toBeGreaterThanOrEqual(4.5);
      });
      // accent icons (page header, panel, stat, menu, current nav item) are graphics: 3:1 (WCAG 1.4.11)
      test("accent icons read on the surface and the soft fill", () => {
        for (const bg of ["surface", "surface-2", "accent-soft"]) expect(contrast(t["--rax-accent-icon"], t[`--rax-${bg}`]), bg).toBeGreaterThanOrEqual(3);
      });
      test("accent text reads on surface-2", () => {
        expect(contrast(t["--rax-accent-text"], t["--rax-surface-2"])).toBeGreaterThanOrEqual(4.5);
      });
      test("accent-soft and idle badge text", () => {
        expect(contrast(t["--rax-ink"], t["--rax-accent-soft"])).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t["--rax-ink-2"], t["--rax-surface-3"])).toBeGreaterThanOrEqual(4.5);
      });
      // the full colour-vision check is the palette validator run, recorded with the chart module
      test("chart slots: adjacent pairs apart, each mark readable on the surface", () => {
        const slots = [1, 2, 3, 4, 5, 6].map((i) => t[`--rax-chart-${i}`]!);
        for (let i = 0; i < 5; i++) expect(oklabDelta(slots[i]!, slots[i + 1]!), `slots ${i + 1}-${i + 2}`).toBeGreaterThanOrEqual(15);
        for (const [i, c] of slots.entries()) expect(contrast(c, t["--rax-surface"]), `slot ${i + 1}`).toBeGreaterThanOrEqual(3);
      });
      // a single uncoloured series takes the accent; the pale light yellow accent (1.9:1) is the known exception,
      // DESIGN.md tells such apps to colour single series with a slot
      test.skipIf(mode === "light" && name === "yellow")("accent reads as a chart mark on the surface", () => {
        expect(contrast(t["--rax-accent"], t["--rax-surface"])).toBeGreaterThanOrEqual(3);
      });
      test("outline buttons: tone text and edge read on the surface", () => {
        for (const t2 of ["accent-text", "ok-ink", "warn-ink", "danger-ink"]) expect(contrast(t[`--rax-${t2}`], t["--rax-surface"]), t2).toBeGreaterThanOrEqual(4.5);
        for (const e of ["ok", "warn", "danger"]) expect(contrast(t[`--rax-${e}`], t["--rax-surface"]), e).toBeGreaterThanOrEqual(2);
      });
      test("solid status buttons: label on fill", () => {
        expect(contrast(t["--rax-surface"], t["--rax-ok-ink"])).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t["--rax-surface"], t["--rax-danger-ink"])).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t["--rax-warn-on"], t["--rax-warn"])).toBeGreaterThanOrEqual(4.5);
      });
      test("status ink on soft fill", () => {
        for (const s of ["ok", "warn", "danger", "info"])
          expect(contrast(t[`--rax-${s}-ink`], t[`--rax-${s}-soft`]), s).toBeGreaterThanOrEqual(4.5);
      });
      test("info: text on the surface, glyph on the surface and its soft fill", () => {
        expect(contrast(t["--rax-info-ink"], t["--rax-surface"])).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t["--rax-info"], t["--rax-surface"])).toBeGreaterThanOrEqual(3);
        expect(contrast(t["--rax-info"], t["--rax-info-soft"])).toBeGreaterThanOrEqual(3);
      });
      // info must not read as the accent (a 3:1-ish blue next to a blue brand would blur status and brand)
      test("info stays apart from the accent", () => {
        expect(oklabDelta(t["--rax-info"]!, t["--rax-accent"]!)).toBeGreaterThanOrEqual(10);
      });
    });
  }

test("without its own inputs the second accent is the accent", () => {
  for (const mode of ["light", "dark"] as const)
    for (const p of Object.values(PRESETS)) {
      const t = readTokens(mode, p);
      for (const r of ["", "-ink", "-soft", "-line"]) expect(t[`--rax-accent-2${r}`], `${mode} ${r}`).toBe(t[`--rax-accent${r}`]);
    }
});

// the presets hold as a second accent too, next to the default accent
for (const mode of ["light", "dark"] as const)
  for (const [name, p] of Object.entries(PRESETS))
    test(`${mode} ${name} as second accent`, () => {
      const t = readTokens(mode, {}, p);
      expect(contrast(t["--rax-accent-2-ink"], t["--rax-accent-2"])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t["--rax-ink"], t["--rax-accent-2-soft"])).toBeGreaterThanOrEqual(4.5);
      if (name !== "blue") expect(t["--rax-accent-2"]).not.toBe(t["--rax-accent"]);
    });

test("light tokens ignore @media :root overrides", () => {
  const t = readTokens("light");
  expect(t["--rax-ink-2"]).not.toBe(t["--rax-ink"]);
  expect(t["--rax-edge"]).not.toBe(t["--rax-ink"]);
  expect(parseBlocks().light["--rax-edge"]).toMatch(/^oklch\(/);
});

test("shadcn compat: destructive foreground reads on destructive in both modes", () => {
  const compat = readFileSync(new URL("../src/styles/compat/shadcn.css", import.meta.url), "utf8");
  const role = (v: string) => new RegExp(`--${v}:\\s*var\\((--rax-[\\w-]+)\\)`).exec(compat)![1]!;
  for (const mode of ["light", "dark"] as const) {
    const t = readTokens(mode);
    expect(contrast(t[role("destructive-foreground")], t[role("destructive")]), mode).toBeGreaterThanOrEqual(4.5);
  }
});
