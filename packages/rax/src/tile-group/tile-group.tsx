import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import { type ComponentProps, type CSSProperties, type ReactNode, useId } from "react";
import { cx } from "../lib/cx";

export type TileGroupProps<T extends string> = {
  value: T | null; onValueChange: (v: T) => void;
  items: { value: T; label: ReactNode; description?: ReactNode; icon?: ReactNode; disabled?: boolean }[];
  label: string; columns?: number; className?: string;
} & Omit<ComponentProps<typeof RadioGroup>, "value" | "onValueChange" | "className" | "children" | "aria-label">;

export function TileGroup<T extends string>({ value, onValueChange, items, label, columns, className, style, ...rest }: TileGroupProps<T>) {
  const id = useId();
  // ponytail: columns is a maximum; tiles still never shrink below 180px, so narrow screens reflow
  const cols = columns ? ({ "--rax-tile-cols": columns } as CSSProperties) : undefined;
  return (
    <RadioGroup
      {...rest}
      aria-label={label}
      value={value}
      onValueChange={(v) => onValueChange(v as T)}
      style={{ ...cols, ...style }}
      className={cx("rax-tile-group", !!columns && "rax-tile-group--cols", className)}
    >
      {items.map((i, n) => (
        <Radio.Root key={i.value} value={i.value} disabled={i.disabled} aria-labelledby={`${id}-${n}l`} aria-describedby={i.description ? `${id}-${n}d` : undefined} className="rax-tile">
          {i.icon && <span className="rax-tile__icon" aria-hidden>{i.icon}</span>}
          <span id={`${id}-${n}l`} className="rax-tile__label">{i.label}</span>
          {i.description && <span id={`${id}-${n}d`} className="rax-tile__desc">{i.description}</span>}
          <Radio.Indicator className="rax-tile__check" keepMounted={false}><Check aria-hidden /></Radio.Indicator>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
