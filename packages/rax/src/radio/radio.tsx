import { Radio as R } from "@base-ui/react/radio";
import { RadioGroup as RG } from "@base-ui/react/radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFieldsetDisabled } from "../lib/use-fieldset-disabled";

export type RadioProps = { label?: ReactNode } & Omit<ComponentProps<typeof R.Root>, "children" | "className"> & { className?: string };

export function Radio({ label, className, disabled, ...rest }: RadioProps) {
  const [wrap, fsDisabled] = useFieldsetDisabled<HTMLLabelElement>();
  return (
    <label ref={wrap} className={cx("rax-check", className)}>
      <R.Root {...rest} disabled={disabled || fsDisabled} className="rax-check__box rax-check__box--radio">
        <R.Indicator className="rax-check__dot" />
      </R.Root>
      {label}
    </label>
  );
}

export type RadioGroupProps = Omit<ComponentProps<typeof RG>, "className"> & { className?: string };

export function RadioGroup({ className, disabled, ref, ...rest }: RadioGroupProps) {
  const [root, fsDisabled] = useFieldsetDisabled(ref);
  return <RG {...rest} ref={root} disabled={disabled || fsDisabled} className={cx("rax-radio-group", className)} />;
}
