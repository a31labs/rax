import { type ComponentProps, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "../button";
import { Input } from "../input";
import { cx } from "../lib/cx";

/** `id`, `aria-describedby` and `aria-invalid` go to the input, so it works inside Field (then `label` can be left out). */
export type CopyFieldProps = {
  value: string;
  label?: string;
  showLabel?: boolean;
  display?: string;
  copyable?: boolean;
} & Omit<ComponentProps<"div">, "children">;

export function CopyField({ value, label, showLabel, display, copyable = true, id, "aria-describedby": describedBy, "aria-invalid": invalid, className, ...rest }: CopyFieldProps) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const input = useRef<HTMLInputElement>(null);
  const gen = useId();
  const inputId = id ?? `${gen}-input`;
  const hintId = `${gen}-hint`;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
      timer.current = setTimeout(() => setState("idle"), 2000);
    } catch {
      // the fallback selects the text for Ctrl+C, so it has to show the real value, not `display`
      flushSync(() => setState("blocked"));
      input.current?.focus();
      input.current?.select();
    }
  };
  const visible = label && showLabel;
  const described = [describedBy, state === "blocked" ? hintId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div {...rest} className={cx("rax-copy", className)}>
      {visible && <label className="rax-label rax-copy__label" htmlFor={inputId}>{label}</label>}
      <div className="rax-copy__row">
        <Input ref={input} id={inputId} mono readOnly value={state === "blocked" ? value : display ?? value} aria-label={visible ? undefined : label}
          aria-describedby={described} aria-invalid={invalid} />
        {copyable && <Button onClick={copy}>{state === "copied" ? "Copied" : "Copy"}</Button>}
      </div>
      {state === "blocked" && <p id={hintId} className="rax-copy__hint">Press Ctrl+C or ⌘C to copy</p>}
    </div>
  );
}
