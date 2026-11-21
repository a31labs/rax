import { type ComponentProps, useEffect, useId, useRef, useState } from "react";
import { Button } from "../button";
import { Input } from "../input";
import { cx } from "../lib/cx";

export type CopyFieldProps = { value: string; label: string } & Omit<ComponentProps<"div">, "children">;

export function CopyField({ value, label, className, ...rest }: CopyFieldProps) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
      timer.current = setTimeout(() => setState("idle"), 2000);
    } catch {
      input.current?.focus();
      input.current?.select();
      setState("blocked");
    }
  };
  return (
    <div {...rest} className={cx("rax-copy", className)}>
      <div className="rax-copy__row">
        <Input ref={input} mono readOnly value={value} aria-label={label} aria-describedby={state === "blocked" ? hintId : undefined} />
        <Button onClick={copy}>{state === "copied" ? "Copied" : "Copy"}</Button>
      </div>
      {state === "blocked" && <p id={hintId} className="rax-copy__hint">Press Ctrl+C or ⌘C to copy</p>}
    </div>
  );
}
