import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type KbdProps = ComponentProps<"kbd">;

export function Kbd({ className, ...rest }: KbdProps) {
  return <kbd translate="no" {...rest} className={cx("rax-kbd", className)} />;
}
