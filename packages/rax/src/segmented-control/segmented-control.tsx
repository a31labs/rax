import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type SegmentedControlProps<T extends string> = {
  value: T; onValueChange: (v: T) => void;
  items: { value: T; label: ReactNode; ariaLabel?: string; state?: "hover" | "focus" }[];
  label: string; className?: string;
};

export function SegmentedControl<T extends string>({ value, onValueChange, items, label, className, ...rest }: SegmentedControlProps<T>) {
  return (
    <ToggleGroup
      {...rest}
      aria-label={label}
      value={[value]}
      // an empty group means the pressed item was clicked again: keep it
      onValueChange={(v) => { if (v.length) onValueChange(v[v.length - 1] as T); }}
      className={cx("rax-seg", className)}
    >
      {items.map((i) => (
        <Toggle key={i.value} value={i.value} aria-label={i.ariaLabel} data-state={i.state} className="rax-seg__item">{i.label}</Toggle>
      ))}
    </ToggleGroup>
  );
}
