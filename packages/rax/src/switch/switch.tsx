import { Switch as S } from "@base-ui/react/switch";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFieldsetDisabled } from "../lib/use-fieldset-disabled";

export type SwitchProps = { label?: ReactNode } & Omit<ComponentProps<typeof S.Root>, "children" | "className"> & { className?: string };

export function Switch({ label, className, disabled, ...rest }: SwitchProps) {
  const [wrap, fsDisabled] = useFieldsetDisabled<HTMLLabelElement>();
  return (
    <label ref={wrap} className={cx("rax-switch", className)}>
      <S.Root {...rest} disabled={disabled || fsDisabled} className="rax-switch__track"><S.Thumb className="rax-switch__thumb" /></S.Root>
      {label}
    </label>
  );
}
