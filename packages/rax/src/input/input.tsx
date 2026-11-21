import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type InputProps = { mono?: boolean } & ComponentProps<"input">;

export function Input({ mono, className, ...rest }: InputProps) {
  return <input {...rest} className={cx("rax-input", mono && "rax-input--mono", className)} />;
}
