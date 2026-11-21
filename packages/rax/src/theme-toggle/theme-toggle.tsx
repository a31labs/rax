import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { IconButton, type IconButtonProps } from "../icon-button";

export type Mode = "light" | "dark" | "system";
const KEY = "rax-mode";
const isMode = (v: unknown): v is "light" | "dark" => v === "light" || v === "dark";

/** Put in a `<script>` in `<head>` to apply the stored mode before first paint. */
export const modeScript = `try{var m=localStorage.getItem("${KEY}");if(m==="light"||m==="dark")document.documentElement.setAttribute("data-mode",m)}catch(e){}`;

// module-level store: every useMode() shares it, no provider needed
let mode: Mode | undefined;
const listeners = new Set<() => void>();
const dark = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
const getMode = (): Mode => {
  if (mode) return mode;
  try { const v = localStorage.getItem(KEY); mode = isMode(v) ? v : "system"; } catch { mode = "system"; }
  return mode;
};
const apply = (m: Mode) => {
  const html = document.documentElement;
  if (m === "system") html.removeAttribute("data-mode"); else html.setAttribute("data-mode", m);
};
const emit = () => listeners.forEach((l) => l());
function subscribe(cb: () => void) {
  if (!listeners.size) apply(getMode());
  listeners.add(cb);
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
  mq?.addEventListener("change", cb);
  return () => { listeners.delete(cb); mq?.removeEventListener("change", cb); };
}
function setMode(m: Mode) {
  mode = m;
  try { if (m === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, m); } catch { /* storage blocked: keep it in memory */ }
  apply(m);
  emit();
}
const getResolved = () => { const m = getMode(); return m === "system" ? (dark() ? "dark" : "light") : m; };

export function useMode(): { mode: Mode; resolved: "light" | "dark"; setMode: (m: Mode) => void } {
  const m = useSyncExternalStore(subscribe, getMode, () => "system" as const);
  const resolved = useSyncExternalStore(subscribe, getResolved, () => "light" as const);
  return { mode: m, resolved, setMode };
}

export type ThemeToggleProps = Omit<IconButtonProps, "label" | "icon">;

export function ThemeToggle({ onClick, ...rest }: ThemeToggleProps) {
  const { resolved, setMode } = useMode();
  const next = resolved === "dark" ? "light" : "dark";
  return (
    <IconButton variant="ghost" {...rest} label={`Switch to ${next} mode`} icon={next === "dark" ? <Moon aria-hidden /> : <Sun aria-hidden />}
      onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) setMode(next); }} />
  );
}
