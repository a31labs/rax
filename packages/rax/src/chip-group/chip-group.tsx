import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Check, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";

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
            {ownText(i.label)}
            {i.count !== undefined && <span className="rax-chip__count">{i.count}</span>}
          </Toggle>
        );
      })}
    </ToggleGroup>
  );
}

export type FilterChipsProps<T extends string> = {
  items: { value: T; label: string; attrs?: Record<`data-${string}`, string> }[];
  onRemove: (value: T) => void;
  label?: string;
} & Omit<ComponentProps<"div">, "children">;

export function FilterChips<T extends string>({ items, onRemove, label = "Active filters", className, ...rest }: FilterChipsProps<T>) {
  const removed = useRef<{ group: HTMLElement; index: number }>(null);
  // after a removal, focus the remove button that took its place (or the new last one) instead of dropping to <body>
  useEffect(() => {
    if (!removed.current) return;
    const buttons = removed.current.group.querySelectorAll<HTMLButtonElement>(".rax-chip__remove");
    buttons[Math.min(removed.current.index, buttons.length - 1)]?.focus();
    removed.current = null;
  }, [items]);
  if (!items.length) return null;
  return (
    <div {...rest} role="group" aria-label={label} className={cx("rax-chips rax-chips--filters", className)}>
      {items.map((i, index) => (
        <span key={i.value} {...i.attrs} className="rax-chip rax-chip--filter">
          {i.label}
          <button type="button" className="rax-chip__remove" aria-label={`Remove ${i.label}`}
            onClick={(e) => { removed.current = { group: e.currentTarget.closest<HTMLElement>(".rax-chips")!, index }; onRemove(i.value); }}>
            <X aria-hidden />
          </button>
        </span>
      ))}
    </div>
  );
}
