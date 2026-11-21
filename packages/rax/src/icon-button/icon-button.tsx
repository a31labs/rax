import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button";
import { cx } from "../lib/cx";

export type IconButtonProps = { label: string; icon: ReactNode } & Omit<ButtonProps, "children">;

export function IconButton({ label, icon, className, ...rest }: IconButtonProps) {
  return <Button {...rest} aria-label={label} title={label} className={cx("rax-btn--icon", className)}>{icon}</Button>;
}
