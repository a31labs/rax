import { type ComponentProps, type MouseEvent, useId } from "react";
import { cx } from "../lib/cx";
import { Spinner } from "../spinner";

export type ButtonProps = {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "default" | "sm";
  loading?: boolean;
} & ComponentProps<"button">;

export function Button({ variant = "secondary", size = "default", loading, type = "button", className, children, onClick, ...rest }: ButtonProps) {
  const labelId = useId();
  const stopWhileLoading = (e: MouseEvent<HTMLButtonElement>) => {
    if (loading) e.preventDefault(); // also blocks form submit
    else onClick?.(e);
  };
  return (
    <button
      type={type}
      {...rest}
      aria-busy={loading || undefined}
      aria-disabled={loading || rest["aria-disabled"]}
      aria-labelledby={loading && !rest["aria-label"] ? labelId : rest["aria-labelledby"]}
      onClick={stopWhileLoading}
      className={cx("rax-btn", `rax-btn--${variant}`, size === "sm" && "rax-btn--sm", loading && "rax-btn--loading", className)}
    >
      {loading ? <><span id={labelId} className="rax-btn__label">{children}</span><Spinner className="rax-btn__spinner" /></> : children}
    </button>
  );
}
