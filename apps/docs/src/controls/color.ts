import type { Accent } from "./settings";

// sRGB <-> OKLab, the published reference matrices. Only for the docs colour picker.
type Rgb = [number, number, number];
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b; // linear channels

function hexToLinear(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255)) as Rgb;
}

function linearToOklch([r, g, b]: Rgb) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { L, C: Math.hypot(A, B), H: h < 0 ? h + 360 : h };
}

function oklchToLinear(L: number, C: number, H: number): Rgb {
  const A = C * Math.cos((H * Math.PI) / 180), B = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

/** Accent inputs for any picked colour: its own lightness in light mode, a readable lightness in dark mode, and the ink that reads on it. */
export function hexToAccent(hex: string): Accent {
  const lin = hexToLinear(hex);
  const { L, C, H } = linearToOklch(lin);
  const white = 1.05 / (luminance(lin) + 0.05);
  return {
    h: round(C < 0.005 ? 0 : H, 1),
    c: round(C, 3),
    al: round(L, 3),
    // ponytail: fixed band so a dark pick stays visible on the dark surface and a pale one stays a fill
    alDark: round(Math.min(Math.max(L, 0.62), 0.85), 3),
    inkL: white >= 4.5 ? 0.99 : 0.16,
  };
}

/** The light-mode accent as #rrggbb, clipped into sRGB. */
export function accentToHex(a: Accent): string {
  return "#" + oklchToLinear(a.al, a.c, a.h).map((v) => Math.round(Math.min(Math.max(toGamma(Math.min(Math.max(v, 0), 1)), 0), 1) * 255).toString(16).padStart(2, "0")).join("");
}
