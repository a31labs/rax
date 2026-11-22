import { type ComponentProps, type MouseEvent, useId } from "react";
import { cx } from "../lib/cx";
import { Spinner } from "../spinner";

export type ButtonProps = {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  /** Colour of a primary or outline button: approve with `ok`, request changes with `warn`, decline with `danger`. Default `accent`. */
  tone?: "accent" | "ok" | "warn" | "danger";
  size?: "default" | "sm";
  loading?: boolean;
} & ComponentProps<"button">;

export function Button({ variant = "secondary", tone = "accent", size = "default", loading, type = "button", className, children, onClick, ...rest }: ButtonProps) {
  const labelId = useId();
  // looks disabled, so acts disabled: loading or a caller's aria-disabled blocks clicks
  const blocked = loading || rest["aria-disabled"] === true || rest["aria-disabled"] === "true";
  const guard = (e: MouseEvent<HTMLButtonElement>) => {
    if (blocked) e.preventDefault(); // also blocks form submit
    else onClick?.(e);
  };
  return (
    <button
      type={type}
      {...rest}
      aria-busy={loading || undefined}
      aria-disabled={blocked || rest["aria-disabled"]}
      aria-labelledby={loading && !rest["aria-label"] ? labelId : rest["aria-labelledby"]}
      onClick={guard}
      className={cx("rax-btn", `rax-btn--${variant}`, tone !== "accent" && `rax-btn--tone-${tone}`, size === "sm" && "rax-btn--sm", loading && "rax-btn--loading", className)}
    >
      {loading ? <><span id={labelId} className="rax-btn__label">{children}</span><Spinner className="rax-btn__spinner" /></> : children}
    </button>
  );
}
