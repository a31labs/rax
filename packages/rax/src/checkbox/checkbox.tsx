import { Checkbox as C } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFieldsetDisabled } from "../lib/use-fieldset-disabled";

export type CheckboxProps = { label?: ReactNode } & Omit<ComponentProps<typeof C.Root>, "children" | "className"> & { className?: string };

export function Checkbox({ label, className, disabled, ...rest }: CheckboxProps) {
  const [wrap, fsDisabled] = useFieldsetDisabled<HTMLLabelElement>();
  return (
    <label ref={wrap} className={cx("rax-check", className)}>
      <C.Root {...rest} disabled={disabled || fsDisabled} className="rax-check__box">
        <C.Indicator className="rax-check__mark" keepMounted={false}>
          {rest.indeterminate ? <Minus aria-hidden /> : <Check aria-hidden />}
        </C.Indicator>
      </C.Root>
      {label}
    </label>
  );
}
