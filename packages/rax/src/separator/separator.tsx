import { Separator as S } from "@base-ui/react/separator";
import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type SeparatorProps = Omit<ComponentProps<typeof S>, "className"> & { className?: string };

export function Separator({ className, ...rest }: SeparatorProps) {
  return <S {...rest} className={cx("rax-separator", className)} />;
}
