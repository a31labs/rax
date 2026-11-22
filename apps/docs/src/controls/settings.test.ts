import { beforeEach, expect, test } from "vitest";
import { DEFAULT_SETTINGS, applySettings, loadSettings, saveSettings } from "./settings";

beforeEach(() => localStorage.clear());

test("defaults when storage throws", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } } as unknown as Storage;
  expect(loadSettings(broken)).toEqual(DEFAULT_SETTINGS);
  expect(() => saveSettings(DEFAULT_SETTINGS, broken)).not.toThrow();
});
test("round trip", () => {
  const s = { ...DEFAULT_SETTINGS, mode: "dark" as const, density: "compact" as const };
  saveSettings(s, localStorage); expect(loadSettings(localStorage)).toEqual(s);
});
test("applySettings writes attributes and accent inputs", () => {
  applySettings({ ...DEFAULT_SETTINGS, mode: "dark" }, document.documentElement);
  expect(document.documentElement.dataset.mode).toBe("dark");
  expect(document.documentElement.style.getPropertyValue("--rax-h")).toBe("258");
  expect(document.documentElement.style.getPropertyValue("--rax-al-dark")).toBe("0.66");
  expect(document.documentElement.style.getPropertyValue("--rax-accent-ink-l")).toBe("0.99");
});
test("second accent is off by default and its inputs are set only when chosen", () => {
  const root = document.documentElement;
  applySettings({ ...DEFAULT_SETTINGS, accent2: { h: 175, c: 0.13, al: 0.5, alDark: 0.72, inkL: 0.99 } }, root);
  expect(root.style.getPropertyValue("--rax-h2")).toBe("175");
  expect(root.style.getPropertyValue("--rax-al2-dark")).toBe("0.72");
  applySettings(DEFAULT_SETTINGS, root);
  expect(root.style.getPropertyValue("--rax-h2")).toBe("");
  const s = { ...DEFAULT_SETTINGS, accent2: { h: 290, c: 0.17, al: 0.52, alDark: 0.7, inkL: 0.99 } };
  saveSettings(s, localStorage); expect(loadSettings(localStorage)).toEqual(s);
});
test("ignores corrupt stored JSON", () => { localStorage.setItem("rax-docs", "{"); expect(loadSettings(localStorage)).toEqual(DEFAULT_SETTINGS); });
test("no-arg calls survive a throwing localStorage getter", () => {
  const d = Object.getOwnPropertyDescriptor(window, "localStorage")!;
  Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("denied", "SecurityError"); } });
  try {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(DEFAULT_SETTINGS)).not.toThrow();
  } finally { Object.defineProperty(window, "localStorage", d); }
});
