import { type ComponentProps, useState } from "react";
import { Input } from "../input";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";

/** `className` goes to the wrapper; `ref`, `id`, `aria-*` and other native input props go to the hex text input, so it works inside Field. */
export type ColorInputProps = {
  /** `#rrggbb`, or `""` with `allowEmpty`. */
  value: string;
  onValueChange: (v: string) => void;
  allowEmpty?: boolean;
  labels?: LabelsOf<"colorInput">;
} & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type">;

/** `#rgb` or `#rrggbb` (any case) to lowercase `#rrggbb`; undefined when invalid. */
const norm = (s: string) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim());
  if (!m) return undefined;
  const h = m[1]!.toLowerCase();
  return "#" + (h.length === 3 ? [...h].map((c) => c + c).join("") : h);
};

export function ColorInput({ value, onValueChange, allowEmpty, labels, className, onBlur, ...rest }: ColorInputProps) {
  const l = useLabels("colorInput", labels);
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  if (seen !== value) { setSeen(value); if (norm(text) !== value) setText(value); } // external change
  const off = rest.disabled || rest.readOnly;
  return (
    <div className={cx("rax-color", className)}>
      <input type="color" className="rax-color__swatch" aria-label={l.pick} value={norm(value) ?? "#000000"} disabled={off}
        data-empty={value ? undefined : ""} onChange={(e) => { setText(e.target.value); onValueChange(e.target.value); }} />
      <Input {...rest} mono spellCheck={false} autoComplete="off" value={text} placeholder={rest.placeholder ?? "#rrggbb"}
        onChange={(e) => {
          const t = e.target.value, n = norm(t);
          setText(t);
          if (n) onValueChange(n);
          else if (allowEmpty && !t.trim()) onValueChange("");
        }}
        onBlur={(e) => { onBlur?.(e); setText(value); }} />
    </div>
  );
}
