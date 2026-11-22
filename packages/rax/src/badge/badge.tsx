import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type BadgeProps = { tone?: "neutral" | "accent" | "accent-2" | "ok" | "warn" | "danger" | "idle" } & ComponentProps<"span">;

export function Badge({ tone = "neutral", className, children, ...rest }: BadgeProps) {
  const status = tone !== "neutral" && tone !== "accent" && tone !== "accent-2";
  return (
    <span {...rest} className={cx("rax-badge", `rax-badge--${tone}`, className)}>
      {status && <span className="rax-badge__glyph" aria-hidden />}
      {children}
    </span>
  );
}
