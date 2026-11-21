import type { ComponentProps } from "react";
import { cx } from "../lib/cx";
import { Spinner } from "../spinner";

export type ButtonProps = {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "default" | "sm";
  loading?: boolean;
} & ComponentProps<"button">;

export function Button({ variant = "secondary", size = "default", loading, type = "button", className, children, onClick, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      {...rest}
      aria-busy={loading || undefined}
      aria-disabled={loading || rest["aria-disabled"]}
      onClick={loading ? undefined : onClick}
      className={cx("rax-btn", `rax-btn--${variant}`, size === "sm" && "rax-btn--sm", loading && "rax-btn--loading", className)}
    >
      {loading ? <><span className="rax-btn__label">{children}</span><Spinner className="rax-btn__spinner" /></> : children}
    </button>
  );
}
