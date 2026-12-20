import { NumberField as NF } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { cx } from "../lib/cx";
import { useLocale } from "../labels";

/** `className` and `id` go to the wrapper (Base UI hands `id` to the input); `ref`, `aria-*` and other native input props go to the input, so it works inside Field. */
export type NumberInputProps = {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (v: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  /** Minus and plus buttons inside the right edge. Default true. */
  controls?: boolean;
} & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step">;

export function NumberInput({
  value, defaultValue, onValueChange, min, max, step, format, locale: localeProp, controls = true,
  id, className, disabled, readOnly, required, name, form, ...rest
}: NumberInputProps) {
  const ctx = useLocale();
  const locale = localeProp ?? ctx;
  const btn = "rax-btn rax-btn--ghost rax-btn--sm rax-btn--icon";
  return (
    <NF.Root id={id} value={value} defaultValue={defaultValue} onValueChange={(v) => onValueChange?.(v)}
      min={min} max={max} step={step} format={format} locale={locale}
      disabled={disabled} readOnly={readOnly} required={required} name={name} form={form}
      className={cx("rax-number", controls && "rax-number--controls", className)}>
      <NF.Input {...rest} className="rax-input rax-number__input" />
      {controls && (
        <span className="rax-number__steps">
          <NF.Decrement className={btn}><Minus aria-hidden /></NF.Decrement>
          <NF.Increment className={btn}><Plus aria-hidden /></NF.Increment>
        </span>
      )}
    </NF.Root>
  );
}
