import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type TextareaProps = ComponentProps<"textarea">;

export function Textarea({ className, ...rest }: TextareaProps) {
  return <textarea {...rest} className={cx("rax-textarea", className)} />;
}
