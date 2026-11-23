import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type AuraTone = "accent" | "ok" | "warn" | "danger" | "info";
export type AuraProps = {
  /** Colour of the light. Default `accent`. */
  tone?: AuraTone;
  /** `false` turns the effect off without changing the layout. Default `true`. */
  active?: boolean;
  /** `display: inline-flex` instead of `block`, for wrapping a Button or other inline control. */
  inline?: boolean;
} & ComponentProps<"div">;

/** A soft light travelling along the border of its child. Decorative: drawn by a pseudo-element, never in the accessibility tree. */
export function Aura({ tone = "accent", active = true, inline, className, ...rest }: AuraProps) {
  return <div {...rest} className={cx("rax-aura", `rax-aura--${tone}`, inline && "rax-aura--inline", active && "rax-aura--active", className)} />;
}
