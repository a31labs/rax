import { Select as S } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cx } from "../lib/cx";

export type SelectProps<T extends string> = {
  value: T;
  onValueChange: (v: T) => void;
  items: { value: T; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  defaultOpen?: boolean;
  id?: string;
  className?: string;
  "data-state"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function Select<T extends string>({ value, onValueChange, items, placeholder, disabled, readOnly, defaultOpen, id, className, ...aria }: SelectProps<T>) {
  return (
    <S.Root value={value} onValueChange={(v) => v !== null && onValueChange(v as T)} items={items} disabled={disabled} readOnly={readOnly} open={readOnly ? false : undefined} defaultOpen={defaultOpen}>
      <S.Trigger id={id} {...aria} className={cx("rax-select", className)}>
        <S.Value placeholder={placeholder} />
        <S.Icon className="rax-select__icon"><ChevronDown aria-hidden /></S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Positioner sideOffset={4} className="rax-select__positioner">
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
