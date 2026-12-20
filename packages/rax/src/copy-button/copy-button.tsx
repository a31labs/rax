import { Check, Copy, X } from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";

export type CopyButtonProps = {
  value: string;
  /** Visible text next to the icon; without it the button is icon-only. */
  label?: string;
  labels?: LabelsOf<"copyButton">;
} & Omit<ButtonProps, "children" | "value" | "variant" | "tone" | "loading">;

// Clipboard API missing (plain http) or denied: copy through a selected, off-screen textarea next to the button
// (inside an open dialog, so its focus trap keeps it), then give focus back.
function legacyCopy(value: string, button: HTMLButtonElement) {
  const ta = document.createElement("textarea");
  ta.value = value;
  ta.readOnly = true;
  ta.className = "rax-copy-btn__buffer";
  button.after(ta);
  ta.focus();
  ta.select();
  try { return document.execCommand?.("copy") ?? false; } catch { return false; } finally { ta.remove(); button.focus(); }
}

export function CopyButton({ value, label, labels, size = "sm", className, onClick, "aria-label": ariaLabel, ...rest }: CopyButtonProps) {
  const l = useLabels("copyButton", labels);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); // works inside clickable rows
    onClick?.(e);
    clearTimeout(timer.current);
    const button = e.currentTarget;
    let ok: boolean;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = legacyCopy(value, button);
    }
    setState(ok ? "copied" : "failed");
    timer.current = setTimeout(() => setState("idle"), 2000);
  };
  const Icon = state === "copied" ? Check : state === "failed" ? X : Copy;
  const status = state === "copied" ? l.copied : state === "failed" ? l.failed : undefined;
  // the name follows the state, the way CopyField's button text does, so screen readers hear the result
  const name = status ?? ariaLabel ?? (label ? undefined : l.copy);
  return (
    <Button {...rest} variant="ghost" size={size} aria-label={name} title={label ? rest.title : name} onClick={copy}
      className={cx("rax-copy-btn", !label && "rax-btn--icon", state !== "idle" && `rax-copy-btn--${state}`, className)}>
      <Icon aria-hidden />{label && <span>{status ?? label}</span>}
    </Button>
  );
}
