import { Checkbox as C } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type CheckboxProps = { label?: ReactNode } & Omit<ComponentProps<typeof C.Root>, "children" | "className"> & { className?: string };

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={cx("rax-check", className)}>
      <C.Root {...rest} className="rax-check__box">
        <C.Indicator className="rax-check__mark" keepMounted={false}>
          {rest.indeterminate ? <Minus aria-hidden /> : <Check aria-hidden />}
        </C.Indicator>
      </C.Root>
      {label}
    </label>
  );
}
