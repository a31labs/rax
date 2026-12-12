import { Select as S } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

/** Native button props (ref, onBlur, aria-*, data-*) go to the trigger; `name`, `required` and `form` post the value through a hidden input. */
export type SelectProps<T extends string> = {
  value: T;
  onValueChange: (v: T) => void;
  items: { value: T; label: string; disabled?: boolean }[];
  placeholder?: string;
  readOnly?: boolean;
  defaultOpen?: boolean;
  /** Default true: while open, the page outside is inert and does not scroll. Pass false for a popup shown open in place, e.g. in a review gallery. */
  modal?: boolean;
  name?: string;
  required?: boolean;
  form?: string;
  container?: HTMLElement | null;
  /** A last row below a separator that runs `onSelect` instead of choosing a value, e.g. "Add new group". The value stays as it is. */
  action?: { label: string; icon?: ReactNode; onSelect: () => void };
} & Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "name" | "form">;

const ACTION = "\0action";

export function Select<T extends string>({ value, onValueChange, items, placeholder, disabled, readOnly, defaultOpen, modal, name, required, form, container, action, className, ...rest }: SelectProps<T>) {
  // Base UI treats "" as no value and shows the placeholder; an explicit "" item (e.g. "Any") is shown as chosen instead
  const empty = value === "" ? items.find((i) => i.value === "") : undefined;
  return (
    <S.Root value={value} onValueChange={(v) => (v === ACTION ? action?.onSelect() : v !== null && onValueChange(v as T))} items={items} disabled={disabled} readOnly={readOnly} open={readOnly ? false : undefined} defaultOpen={defaultOpen} modal={modal} name={name} required={required} form={form}>
      <S.Trigger {...rest} className={cx("rax-select", empty && "rax-select--empty-item", className)}>
        <S.Value placeholder={placeholder} className="rax-select__value">{empty?.label}</S.Value>
        <S.Icon className="rax-select__icon"><ChevronDown aria-hidden /></S.Icon>
      </S.Trigger>
      <S.Portal container={container}>
        <S.Positioner sideOffset={4} className="rax-float-pos">
          <S.Popup className="rax-select__popup">
            <S.List>
              {items.map((it) => (
                <S.Item key={it.value} value={it.value} disabled={it.disabled} className="rax-select__item">
                  <S.ItemText>{it.label}</S.ItemText>
                  <S.ItemIndicator className="rax-select__check"><Check aria-hidden /></S.ItemIndicator>
                </S.Item>
              ))}
              {action && (
                <>
                  <S.Separator className="rax-select__separator" />
                  <S.Item value={ACTION} className="rax-select__item rax-select__action">
                    {action.icon && <span className="rax-select__action-icon" aria-hidden>{action.icon}</span>}
                    <S.ItemText>{action.label}</S.ItemText>
                  </S.Item>
                </>
              )}
            </S.List>
          </S.Popup>
        </S.Positioner>
      </S.Portal>
    </S.Root>
  );
}

/** Like Select, but `value` is a list and the popup stays open while items are toggled. The trigger lists the chosen labels, cut with an ellipsis. */
export type MultiSelectProps<T extends string> = Omit<SelectProps<T>, "value" | "onValueChange" | "action"> & {
  value: T[];
  onValueChange: (v: T[]) => void;
};

export function MultiSelect<T extends string>({ value, onValueChange, items, placeholder, disabled, readOnly, defaultOpen, modal, name, required, form, container, className, ...rest }: MultiSelectProps<T>) {
  const label = (v: T[]) => items.filter((it) => v.includes(it.value)).map((it) => it.label).join(", ");
  return (
    <S.Root multiple value={value} onValueChange={(v) => onValueChange(v as T[])} items={items} disabled={disabled} readOnly={readOnly} open={readOnly ? false : undefined} defaultOpen={defaultOpen} modal={modal} name={name} required={required} form={form}>
      <S.Trigger {...rest} className={cx("rax-select", className)}>
        <S.Value placeholder={placeholder} className="rax-select__value">{(v: T[]) => (v.length ? label(v) : placeholder)}</S.Value>
        <S.Icon className="rax-select__icon"><ChevronDown aria-hidden /></S.Icon>
      </S.Trigger>
      <S.Portal container={container}>
        <S.Positioner sideOffset={4} className="rax-float-pos">
          <S.Popup className="rax-select__popup">
            <S.List>
              {items.map((it) => (
                <S.Item key={it.value} value={it.value} className="rax-select__item">
                  <S.ItemText>{it.label}</S.ItemText>
                  <S.ItemIndicator className="rax-select__check"><Check aria-hidden /></S.ItemIndicator>
                </S.Item>
              ))}
            </S.List>
          </S.Popup>
        </S.Positioner>
      </S.Portal>
    </S.Root>
  );
}
