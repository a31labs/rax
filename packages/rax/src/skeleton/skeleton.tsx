import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type SkeletonProps = { width?: string } & Omit<ComponentProps<"span">, "children">;

export function Skeleton({ width, className, style, ...rest }: SkeletonProps) {
  return <span aria-hidden {...rest} className={cx("rax-skeleton", className)} style={{ ...style, width }} />;
}
