import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type ChipGroupProps<T extends string> = {
  value: T[]; onValueChange: (v: T[]) => void;
  items: { value: T; label: ReactNode; count?: number }[];
  label: string; ordered?: boolean; className?: string;
} & Omit<ComponentProps<typeof ToggleGroup>, "value" | "onValueChange" | "className" | "children" | "aria-label" | "multiple">;

export function ChipGroup<T extends string>({ value, onValueChange, items, label, ordered, className, ...rest }: ChipGroupProps<T>) {
  return (
    <ToggleGroup
      {...rest}
      multiple
      aria-label={label}
      value={value}
      // keep click order: survivors first, the newly pressed chip last
      onValueChange={(v) => onValueChange([...value.filter((x) => v.includes(x)), ...(v as T[]).filter((x) => !value.includes(x))])}
      className={cx("rax-chips", className)}
    >
      {items.map((i) => {
        const pos = value.indexOf(i.value);
        return (
          <Toggle key={i.value} value={i.value} className="rax-chip">
            {pos >= 0 && (ordered ? <span className="rax-chip__order">{pos + 1}</span> : <Check aria-hidden className="rax-chip__check" />)}
            {i.label}
            {i.count !== undefined && <span className="rax-chip__count">{i.count}</span>}
          </Toggle>
        );
      })}
    </ToggleGroup>
  );
}
