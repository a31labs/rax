import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

/** `separate` sets each stat apart as its own card instead of cells in one panel. */
export function StatGrid({ separate, className, ...rest }: ComponentProps<"div"> & { separate?: boolean }) {
  return <div role="group" {...rest} className={cx("rax-stats", separate && "rax-stats--separate", className)} />;
}

export type StatProps = {
  label: string; value: ReactNode;
  /** A short note beside the value, e.g. "in the next 30 days". */
  hint?: ReactNode;
  /** A decorative icon on a tinted tile, top right. */
  icon?: ReactNode;
  iconTone?: "accent" | "accent-2" | "ok" | "warn" | "danger" | "info" | "neutral";
} & Omit<ComponentProps<"div">, "children">;

export function Stat({ label, value, hint, icon, iconTone = "accent", className, ...rest }: StatProps) {
  return (
    <div {...rest} className={cx("rax-stat", icon != null && "rax-stat--icon", className)}>
      <div className="rax-stat__label">{label}</div>
      {icon != null && <span className={cx("rax-stat__icon", `rax-stat__icon--${iconTone}`)} aria-hidden>{icon}</span>}
      <div className="rax-stat__value">{value}{hint != null && <span className="rax-stat__hint">{hint}</span>}</div>
    </div>
  );
}
