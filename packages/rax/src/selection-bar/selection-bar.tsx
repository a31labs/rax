import type { ComponentProps, ReactNode } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";

export type SelectionBarProps = {
  count: number; onClear: () => void; children?: ReactNode; label?: string; sticky?: boolean;
} & Omit<ComponentProps<"div">, "children">;

export function SelectionBar({ count, onClear, children, label = "selected", sticky, className, ...rest }: SelectionBarProps) {
  if (!count) return null;
  return (
    <div {...rest} className={cx("rax-selection-bar", sticky && "rax-selection-bar--sticky", className)}>
      <span className="rax-selection-bar__count" aria-live="polite">{`${count} ${label}`}</span>
      {children && <div className="rax-selection-bar__actions">{children}</div>}
      <Button variant="ghost" size="sm" onClick={onClear} className="rax-selection-bar__clear">Clear selection</Button>
    </div>
  );
}
