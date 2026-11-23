import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type IndicatorTone = "accent" | "ok" | "warn" | "danger" | "info";
export type IndicatorProps = {
  /** Count or short text in a bubble; omitted shows a dot. */
  label?: ReactNode;
  /** Default `accent`. */
  tone?: IndicatorTone;
  /** Default `top-end`. */
  position?: "top-end" | "top-start" | "bottom-end" | "bottom-start";
  /** A calm ping ring around the mark; off under reduced motion. */
  pulse?: boolean;
  /** Numeric labels above this show as `max+`. Default 99. */
  max?: number;
  /** Hides the mark (and `srLabel`). */
  disabled?: boolean;
  /** Visually hidden text that says what the mark means ("3 unread"). The mark itself is aria-hidden.
   * For a non-interactive child; an interactive child (IconButton) carries the count in its own label instead ("Notifications, 3 unread"). */
  srLabel?: string;
} & ComponentProps<"span">;

export function Indicator({ label, tone = "accent", position = "top-end", pulse, max = 99, disabled, srLabel, className, children, ...rest }: IndicatorProps) {
  const text = typeof label === "number" && label > max ? `${max}+` : label;
  return (
    <span {...rest} className={cx("rax-indicator", className)}>
      {children}
      {!disabled && (
        <>
          <span aria-hidden className={cx("rax-indicator__mark", `rax-indicator__mark--${tone}`, `rax-indicator__mark--${position}`,
            text == null && "rax-indicator__mark--dot", pulse && "rax-indicator__mark--pulse")}>{text}</span>
          {srLabel && <span className="rax-indicator__sr">{srLabel}</span>}
        </>
      )}
    </span>
  );
}
