import { Combobox as C } from "@base-ui/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";

export type ComboboxItem = { value: string; label: string; keywords?: string[] };
type Opt = ComboboxItem & { create?: string };

/** `className` goes to the outlined group; `ref`, `id`, `onBlur`, `aria-*` and other native input props go to the input, so it works inside Field. */
export type ComboboxProps = (
  | { multiple?: false; value: string; onValueChange: (v: string) => void }
  | { multiple: true; value: string[]; onValueChange: (v: string[]) => void }
) & {
  items: ComboboxItem[];
  placeholder?: string;
  /** Async search: called with the query; client filtering is skipped, pass the results as `items`. */
  onQueryChange?: (q: string) => void;
  /** Shows a final "Create “query”" option. */
  onCreate?: (q: string) => void;
  emptyText?: string;
  labels?: LabelsOf<"combobox">;
  disabled?: boolean;
  name?: string;
  defaultOpen?: boolean;
  container?: HTMLElement | null;
} & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "name" | "placeholder" | "disabled" | "multiple">;

const matches = (it: Opt, q: string) => {
  const s = q.trim().toLowerCase();
  return !!it.create || !s || [it.label, it.value, ...(it.keywords ?? [])].some((k) => k.toLowerCase().includes(s));
};

export function Combobox(props: ComboboxProps) {
  const { multiple, value, onValueChange, items, placeholder, onQueryChange, onCreate, emptyText, labels, disabled, name, defaultOpen, container, className, ...rest } = props;
  const l = useLabels("combobox", labels);
  const [query, setQuery] = useState("");
  // keeps labels of picked values that are no longer in (async) `items`
  const [picked, setPicked] = useState<Record<string, Opt>>({});
  const find = (v: string) => items.find((it) => it.value === v) ?? picked[v] ?? { value: v, label: v };
  const values = multiple ? value : value ? [value] : [];
  const selected = values.map(find);

  const q = query.trim();
  const showCreate = onCreate && q && !items.some((it) => it.label.toLowerCase() === q.toLowerCase());
  const opts: Opt[] = showCreate ? [...items, { value: `\0create:${q}`, label: l.create(q), create: q }] : items;

  const pick = (next: Opt[]) => {
    const created = next.find((it) => it.create);
    if (created) return onCreate?.(created.create!);
    setPicked((p) => ({ ...p, ...Object.fromEntries(next.map((it) => [it.value, it])) }));
    if (multiple) (onValueChange as (v: string[]) => void)(next.map((it) => it.value));
    else (onValueChange as (v: string) => void)(next[0]?.value ?? "");
  };

  return (
    <C.Root<Opt, boolean | undefined>
      items={opts} multiple={multiple} value={multiple ? selected : (selected[0] ?? null)}
      onValueChange={(v) => pick(v == null ? [] : Array.isArray(v) ? v : [v])}
      onInputValueChange={(v) => { setQuery(v); onQueryChange?.(v); }}
      filter={onQueryChange ? null : matches}
      isItemEqualToValue={(a, b) => a.value === b.value}
      disabled={disabled} name={name} defaultOpen={defaultOpen}>
      <C.InputGroup className={cx("rax-combobox", multiple && "rax-combobox--multiple", className)}>
        {multiple ? (
          <C.Chips className="rax-combobox__chips">
            {selected.map((it) => (
              <C.Chip key={it.value} className="rax-combobox__chip" aria-label={it.label}>
                {it.label}
                <C.ChipRemove className="rax-combobox__chip-remove" aria-label={l.remove(it.label)}><X aria-hidden /></C.ChipRemove>
              </C.Chip>
            ))}
            <C.Input {...rest} placeholder={selected.length ? undefined : placeholder} className="rax-combobox__input" />
          </C.Chips>
        ) : (
          <C.Input {...rest} placeholder={placeholder} className="rax-combobox__input" />
        )}
        <C.Trigger className="rax-combobox__trigger" aria-label={l.showOptions}><ChevronDown aria-hidden /></C.Trigger>
      </C.InputGroup>
      <C.Portal container={container}>
        <C.Positioner sideOffset={4} className="rax-float-pos">
          <C.Popup className="rax-float rax-combobox__popup">
            <C.Empty className="rax-combobox__empty">{emptyText ?? l.empty}</C.Empty>
            <C.List className="rax-combobox__list">
              {(it: Opt) => (
                <C.Item key={it.value} value={it} className={cx("rax-combobox__item", it.create && "rax-combobox__item--create")}>
                  {it.label}
                  <C.ItemIndicator className="rax-combobox__check"><Check aria-hidden /></C.ItemIndicator>
                </C.Item>
              )}
            </C.List>
          </C.Popup>
        </C.Positioner>
      </C.Portal>
    </C.Root>
  );
}
