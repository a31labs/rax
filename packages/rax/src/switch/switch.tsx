import { Switch as S } from "@base-ui/react/switch";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type SwitchProps = { label?: ReactNode } & Omit<ComponentProps<typeof S.Root>, "children" | "className"> & { className?: string };

export function Switch({ label, className, ...rest }: SwitchProps) {
  return (
    <label className={cx("rax-switch", className)}>
      <S.Root {...rest} className="rax-switch__track"><S.Thumb className="rax-switch__thumb" /></S.Root>
      {label}
    </label>
  );
}
