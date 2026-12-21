import type { ComponentProps, ReactNode } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels, useLocale } from "../labels";
import { intl } from "../lib/intl";

export type SelectionBarProps = {
  count: number; onClear: () => void; children?: ReactNode; label?: string; sticky?: boolean; labels?: LabelsOf<"selectionBar">;
} & Omit<ComponentProps<"div">, "children">;

export function SelectionBar({ count, onClear, children, label, sticky, labels, className, ...rest }: SelectionBarProps) {
  const l = useLabels("selectionBar", labels);
  const n = intl(Intl.NumberFormat, useLocale()).format(count);
  if (!count) return null;
  return (
    <div {...rest} className={cx("rax-selection-bar", sticky && "rax-selection-bar--sticky", className)}>
      <span className="rax-selection-bar__count" aria-live="polite">{label ? `${n} ${label}` : l.selected(n)}</span>
      {children && <div className="rax-selection-bar__actions">{children}</div>}
      <Button variant="ghost" size="sm" onClick={onClear} className="rax-selection-bar__clear">{l.clear}</Button>
    </div>
  );
}
