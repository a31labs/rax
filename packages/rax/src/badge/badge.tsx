import type { ComponentProps } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";
import { StatusIcon } from "../lib/status-icon";

export type BadgeProps = { tone?: "neutral" | "accent" | "accent-2" | "ok" | "warn" | "danger" | "info" | "idle" } & ComponentProps<"span">;

export function Badge({ tone = "neutral", className, children, ...rest }: BadgeProps) {
  const status = tone === "ok" || tone === "warn" || tone === "danger" || tone === "info" || tone === "idle" ? tone : null;
  return (
    <span {...rest} className={cx("rax-badge", `rax-badge--${tone}`, className)}>
      {status && <StatusIcon tone={status} className="rax-badge__glyph" />}
      {ownText(children)}
    </span>
  );
}
