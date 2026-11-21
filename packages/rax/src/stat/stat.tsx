import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export function StatGrid({ className, ...rest }: ComponentProps<"div">) {
  return <div role="group" {...rest} className={cx("rax-stats", className)} />;
}

export type StatProps = { label: string; value: ReactNode } & Omit<ComponentProps<"div">, "children">;

export function Stat({ label, value, className, ...rest }: StatProps) {
  return (
    <div {...rest} className={cx("rax-stat", className)}>
      <div className="rax-stat__label">{label}</div>
      <div className="rax-stat__value">{value}</div>
    </div>
  );
}
