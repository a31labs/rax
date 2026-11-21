export type Accent = { h: number; c: number; al: number; alDark: number; inkL: number };
export type Settings = { mode: "light" | "dark"; accent: Accent; density: "default" | "compact" };

export const PRESETS: Record<string, Accent> = {
  blue: { h: 258, c: 0.2, al: 0.55, alDark: 0.66, inkL: 0.99 },
  teal: { h: 175, c: 0.13, al: 0.5, alDark: 0.72, inkL: 0.99 },
  yellow: { h: 88, c: 0.16, al: 0.8, alDark: 0.82, inkL: 0.16 },
  violet: { h: 290, c: 0.17, al: 0.52, alDark: 0.7, inkL: 0.99 },
  graphite: { h: 260, c: 0, al: 0.25, alDark: 0.9, inkL: 0.99 },
};

export const DEFAULT_SETTINGS: Settings = { mode: "light", accent: PRESETS.blue!, density: "default" };
const KEY = "rax-docs";

export function loadSettings(storage?: Storage): Settings {
  try {
    storage ??= localStorage;
    const raw = JSON.parse(storage.getItem(KEY) ?? "null");
    if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
    const a = { ...DEFAULT_SETTINGS.accent, ...raw.accent };
    return {
      mode: raw.mode === "dark" ? "dark" : "light",
      density: raw.density === "compact" ? "compact" : "default",
      accent: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, Number.isFinite(v) ? v : (DEFAULT_SETTINGS.accent as Record<string, number>)[k]])) as Accent,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings, storage?: Storage): void {
  try { (storage ?? localStorage).setItem(KEY, JSON.stringify(s)); } catch { /* blocked storage: settings stay in memory */ }
}

export function applySettings(s: Settings, root: HTMLElement = document.documentElement): void {
  root.dataset.mode = s.mode;
  root.dataset.density = s.density;
  const { h, c, al, alDark, inkL } = s.accent;
  for (const [k, v] of Object.entries({ h, c, al, "al-dark": alDark, "accent-ink-l": inkL })) root.style.setProperty(`--rax-${k}`, String(v));
}
