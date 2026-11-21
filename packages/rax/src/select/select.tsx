import { Select as S } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

/** Native button props (ref, onBlur, aria-*, data-*) go to the trigger; `name`, `required` and `form` post the value through a hidden input. */
export type SelectProps<T extends string> = {
  value: T;
  onValueChange: (v: T) => void;
  items: { value: T; label: string }[];
  placeholder?: string;
  readOnly?: boolean;
  defaultOpen?: boolean;
  name?: string;
  required?: boolean;
  form?: string;
  container?: HTMLElement | null;
} & Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "name" | "form">;

export function Select<T extends string>({ value, onValueChange, items, placeholder, disabled, readOnly, defaultOpen, name, required, form, container, className, ...rest }: SelectProps<T>) {
  return (
    <S.Root value={value} onValueChange={(v) => v !== null && onValueChange(v as T)} items={items} disabled={disabled} readOnly={readOnly} open={readOnly ? false : undefined} defaultOpen={defaultOpen} name={name} required={required} form={form}>
      <S.Trigger {...rest} className={cx("rax-select", className)}>
        <S.Value placeholder={placeholder} />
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
