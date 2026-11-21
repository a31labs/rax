import { Radio as R } from "@base-ui/react/radio";
import { RadioGroup as RG } from "@base-ui/react/radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type RadioProps = { label?: ReactNode } & Omit<ComponentProps<typeof R.Root>, "children" | "className"> & { className?: string };

export function Radio({ label, className, ...rest }: RadioProps) {
  return (
    <label className={cx("rax-check", className)}>
      <R.Root {...rest} className="rax-check__box rax-check__box--radio">
        <R.Indicator className="rax-check__dot" />
      </R.Root>
      {label}
    </label>
  );
}

export type RadioGroupProps = Omit<ComponentProps<typeof RG>, "className"> & { className?: string };

export function RadioGroup({ className, ...rest }: RadioGroupProps) {
  return <RG {...rest} className={cx("rax-radio-group", className)} />;
}
