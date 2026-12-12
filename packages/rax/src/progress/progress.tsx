import { Progress as P } from "@base-ui/react/progress";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type ProgressProps = {
  value: number | null;
  max?: number;
  label?: ReactNode;
  valueLabel?: string;
  tone?: "accent" | "accent-2" | "ok" | "warn" | "danger" | "info";
} & Omit<ComponentProps<"div">, "children">;

// progressbar, not meter: this shows completion of a task, and Base UI gives indeterminate for free
export function Progress({ value, max = 100, label, valueLabel, tone = "accent", className, ...rest }: ProgressProps) {
  const known = value != null && Number.isFinite(value);
  const pct = known && max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  const text = known ? valueLabel ?? `${Math.round(pct * 100)}%` : null;
  return (
    <P.Root
      {...rest}
      value={known ? Math.min(Math.max(value, 0), max) : null}
      max={max}
      getAriaValueText={() => text ?? "indeterminate"}
      className={cx("rax-progress", `rax-progress--${tone}`, !known && "rax-progress--indeterminate", className)}
    >
      {(label != null || text != null) && (
        <div className="rax-progress__head">
          {label != null && <P.Label className="rax-progress__label">{label}</P.Label>}
          {text != null && <span className="rax-progress__value" aria-hidden>{text}</span>}
        </div>
      )}
      <P.Track className="rax-progress__track">
        <div className="rax-progress__fill" style={known ? { transform: `scaleX(${pct})` } : undefined} />
      </P.Track>
    </P.Root>
  );
}
