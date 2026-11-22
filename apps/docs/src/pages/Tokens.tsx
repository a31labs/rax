import { Badge } from "@a31labs/rax/badge";
import { CodeBlock } from "@a31labs/rax/code-block";
import { Progress } from "@a31labs/rax/progress";
import { type CSSProperties, useEffect, useState } from "react";
import { Row, Section } from "../ComponentPage";

// Keep in sync with ROLE_NAMES in packages/rax/test/tokens-parse.ts.
const ROLES = [
  "bg", "surface", "surface-2", "surface-3", "line", "line-strong", "edge", "ink", "ink-2", "ink-3",
  "focus", "accent", "accent-ink", "accent-soft", "accent-line", "accent-text", "accent-icon",
  "accent-2", "accent-2-ink", "accent-2-soft", "accent-2-line",
  "ok", "ok-soft", "ok-ink", "warn", "warn-soft", "warn-ink", "danger", "danger-soft", "danger-ink",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6",
];
// role -> background it is meant to sit on
const ON: Record<string, string> = {
  "accent-ink": "accent", "accent-2-ink": "accent-2", "ok-ink": "ok-soft", "warn-ink": "warn-soft", "danger-ink": "danger-soft",
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`chart-${n}`, "surface"])),
  ink: "bg", "ink-2": "bg", "ink-3": "bg", focus: "bg", accent: "bg", "accent-2": "bg", "line-strong": "bg", edge: "bg",
};

type Rgb = [number, number, number];
// Resolve any CSS colour to sRGB via canvas (browser handles oklch/color-mix). No canvas while prerendering; rows fill in on the client.
const ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function toRgb(css: string): Rgb | null {
  if (!ctx) return null;
  // an unparsable colour leaves fillStyle unchanged, so probe with two different sentinels
  ctx.fillStyle = "#000"; ctx.fillStyle = css; const a = ctx.fillStyle;
  ctx.fillStyle = "#fff"; ctx.fillStyle = css; if (a !== ctx.fillStyle) return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0]!, d[1]!, d[2]!];
}
const lum = ([r, g, b]: Rgb) => {
  const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: Rgb, b: Rgb) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

type Row = { role: string; value: string; on?: string; ratio?: number };

function read(): Row[] {
  const cs = getComputedStyle(document.documentElement);
  return ROLES.map((role) => {
    const value = cs.getPropertyValue(`--rax-${role}`).trim();
    const on = ON[role];
    const a = toRgb(value), b = on ? toRgb(cs.getPropertyValue(`--rax-${on}`).trim()) : null;
    return { role, value, on, ratio: a && b ? ratio(a, b) : undefined };
  });
}

// the teal preset as second accent; the demo is its own mode scope, so the accent-2 roles recompute inside it
const SECOND = { "--rax-h2": 175, "--rax-c2": 0.13, "--rax-al2": 0.5, "--rax-al2-dark": 0.72 } as CSSProperties;
const SECOND_CSS = `:root {
  --rax-h2: 175;
  --rax-c2: 0.13;
  --rax-al2: 0.5;
  --rax-al2-dark: 0.72;
}`;

export function Tokens() {
  const [rows, setRows] = useState<Row[]>([]);
  const [mode, setMode] = useState<string>();
  useEffect(() => {
    const update = () => { setRows(read()); setMode(document.documentElement.dataset.mode); };
    update();
    // recompute whenever the control bar changes attributes or inline properties on <html>
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true });
    return () => mo.disconnect();
  }, []);
  return (
    <>
    <table className="docs-tokens">
      <caption>Colour roles, live values and contrast against the background each is meant for</caption>
      <thead><tr><th>Role</th><th>Swatch</th><th>Value</th><th>Contrast</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.role}>
            <th scope="row">--rax-{r.role}</th>
            <td><span className="docs-swatch" style={{ background: `var(--rax-${r.role})` }} /></td>
            <td>{r.value}</td>
            <td>{r.ratio ? `${r.ratio.toFixed(2)}:1 on ${r.on}` : ""}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <Section title="Second accent" note={<>One accent is the default. Set the second accent inputs when the brand needs a second colour; without them <code>--rax-accent-2</code> is the accent. Components use it only where you ask for it, with <code>tone="accent-2"</code> or <code>color: "accent-2"</code>.</>}>
      <div data-mode={mode} style={SECOND} className="docs-stack docs-stack--narrow">
        <Row><Badge tone="accent">Accent</Badge><Badge tone="accent-2">Accent 2</Badge></Row>
        <Progress label="Storage" value={64} />
        <Progress label="Backups" value={38} tone="accent-2" />
        <CodeBlock code={SECOND_CSS} language="css" />
      </div>
    </Section>
    </>
  );
}
