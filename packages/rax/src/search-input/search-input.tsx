import { Search, X } from "lucide-react";
import { type ComponentProps, useRef } from "react";
import { IconButton } from "../icon-button";
import { Input } from "../input";
import { cx } from "../lib/cx";
import { Spinner } from "../spinner";
import { type LabelsOf, useLabels } from "../labels";

/** `className` goes to the wrapper; `ref`, `id`, `aria-*` and other native input props go to the input, so it works inside Field. */
export type SearchInputProps = {
  value: string;
  onValueChange: (v: string) => void;
  loading?: boolean;
  labels?: LabelsOf<"searchInput">;
} & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type">;

export function SearchInput({ value, onValueChange, loading, labels, className, ref, onKeyDown, ...rest }: SearchInputProps) {
  const l = useLabels("searchInput", labels);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={cx("rax-search", className)}>
      <span className="rax-search__lead">
        {loading && <Spinner />}
        <Search aria-hidden className="rax-search__icon" />
      </span>
      <Input {...rest} type="search" value={value} className="rax-search__input"
        ref={(el) => { input.current = el; if (typeof ref === "function") return ref(el); if (ref) ref.current = el; }}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          // not while read-only or disabled, and not the Escape that cancels an IME composition
          if (e.key === "Escape" && value && !rest.readOnly && !rest.disabled && !e.nativeEvent.isComposing) { e.preventDefault(); e.stopPropagation(); onValueChange(""); }
        }} />
      {value && !rest.disabled && !rest.readOnly && (
        <IconButton variant="ghost" size="sm" label={l.clear} icon={<X aria-hidden />} className="rax-search__clear"
          onClick={() => { onValueChange(""); input.current?.focus(); }} />
      )}
    </div>
  );
}
