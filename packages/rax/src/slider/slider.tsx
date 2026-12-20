import { Slider as S } from "@base-ui/react/slider";
import type { Ref } from "react";
import { useLocale } from "../labels";
import { cx } from "../lib/cx";

type Range = [number, number];

/** A number gives one thumb, `[min, max]` gives a range with two. */
export type SliderProps<V extends number | Range = number | Range> = {
  value?: V;
  defaultValue?: V;
  onValueChange?: (v: V) => void;
  /** Called once when a drag or key press ends. */
  onValueCommitted?: (v: V) => void;
  /** Accessible name of the thumbs; a range adds "Minimum" and "Maximum". */
  label: string;
  /** Shows the formatted value at the right. */
  showValue?: boolean;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  disabled?: boolean;
  name?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /** Demo hook for docs: "hover" or "focus". */
  "data-state"?: "hover" | "focus";
};

export function Slider<V extends number | Range>({ label, showValue, locale: localeProp, className, value, defaultValue, onValueChange, onValueCommitted, ...rest }: SliderProps<V>) {
  const ctx = useLocale();
  const locale = localeProp ?? ctx;
  const range = Array.isArray(value ?? defaultValue);
  return (
    <S.Root {...rest} locale={locale} value={value} defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v as V)} onValueCommitted={(v) => onValueCommitted?.(v as V)}
      className={cx("rax-slider", className)}>
      <S.Control className="rax-slider__control">
        <S.Track className="rax-slider__track">
          <S.Indicator className="rax-slider__indicator" />
          {(range ? [0, 1] : [0]).map((i) => (
            <S.Thumb key={i} index={i} className="rax-slider__thumb" aria-label={range ? `${label} ${i ? "Maximum" : "Minimum"}` : label} />
          ))}
        </S.Track>
      </S.Control>
      {showValue && <S.Value className="rax-slider__value">{(f) => f.join(" – ")}</S.Value>}
    </S.Root>
  );
}
