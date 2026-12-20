import { Combobox as C } from "@base-ui/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";

export type ComboboxItem = { value: string; label: string; keywords?: string[]; /** Items with the same group render under a labelled heading. */ group?: string; disabled?: boolean };
type Opt = ComboboxItem & { create?: string };
type Grp = { value: string; items: Opt[] };

const LABELS = { loading: "Loading…" };
export type ComboboxLabels = typeof LABELS;

/** `className` goes to the outlined group; `ref`, `id`, `onBlur`, `aria-*` and other native input props go to the input, so it works inside Field. */
export type ComboboxProps = (
  | { multiple?: false; value: string; onValueChange: (v: string) => void }
  | { multiple: true; value: string[]; onValueChange: (v: string[]) => void }
) & {
  items: ComboboxItem[];
  placeholder?: string;
  /** Async search: called with the query; client filtering is skipped, pass the results as `items`. */
  onQueryChange?: (q: string) => void;
  /** Debounce `onQueryChange` by this many ms. */
  searchDelay?: number;
  /** Shows the loading text in the popup and sets aria-busy. */
  loading?: boolean;
  /** `false` disables client filtering (server-filtered `items`). Defaults to false when `onQueryChange` is set. */
  filter?: boolean;
  renderOption?: (item: ComboboxItem) => ReactNode;
  labels?: Partial<ComboboxLabels>;
  /** Shows a final "Create “query”" option. */
  onCreate?: (q: string) => void;
  emptyText?: string;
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
  const { multiple, value, onValueChange, items, placeholder, onQueryChange, searchDelay, loading, filter, renderOption, labels, onCreate, emptyText = "No results", disabled, name, defaultOpen, container, className, ...rest } = props;
  const L = { ...LABELS, ...labels };
  const [query, setQuery] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const search = (v: string) => {
    clearTimeout(timer.current);
    if (searchDelay) timer.current = setTimeout(() => onQueryChange?.(v), searchDelay);
    else onQueryChange?.(v);
  };
  // keeps labels of picked values that are no longer in (async) `items`
  const [picked, setPicked] = useState<Record<string, Opt>>({});
  const find = (v: string) => items.find((it) => it.value === v) ?? picked[v] ?? { value: v, label: v };
  const values = multiple ? value : value ? [value] : [];
  const selected = values.map(find);

  const q = query.trim();
  const showCreate = onCreate && q && !items.some((it) => it.label.toLowerCase() === q.toLowerCase());
  const opts: Opt[] = showCreate ? [...items, { value: `\0create:${q}`, label: `Create “${q}”`, create: q }] : items;

  // grouped: group-less items (and the create option) go into a trailing label-less group
  const grouped = opts.some((it) => it.group);
  const groups: Grp[] = [];
  if (grouped) {
    for (const it of opts) {
      const name = it.group ?? "";
      let g = groups.find((x) => x.value === name);
      if (!g) groups.push((g = { value: name, items: [] }));
      g.items.push(it);
    }
  }
  const renderItem = (it: Opt) => (
    <C.Item key={it.value} value={it} disabled={it.disabled} className={cx("rax-combobox__item", it.create && "rax-combobox__item--create")}>
      {renderOption && !it.create ? renderOption(it) : it.label}
      <C.ItemIndicator className="rax-combobox__check"><Check aria-hidden /></C.ItemIndicator>
    </C.Item>
  );

  const pick = (next: Opt[]) => {
    const created = next.find((it) => it.create);
    if (created) return onCreate?.(created.create!);
    setPicked((p) => ({ ...p, ...Object.fromEntries(next.map((it) => [it.value, it])) }));
    if (multiple) (onValueChange as (v: string[]) => void)(next.map((it) => it.value));
    else (onValueChange as (v: string) => void)(next[0]?.value ?? "");
  };

  return (
    <C.Root<Opt, boolean | undefined>
      items={grouped ? groups : opts} multiple={multiple} value={multiple ? selected : (selected[0] ?? null)}
      onValueChange={(v) => pick(v == null ? [] : Array.isArray(v) ? v : [v])}
      onInputValueChange={(v) => { setQuery(v); search(v); }}
      filter={(filter ?? !onQueryChange) ? matches : null}
      isItemEqualToValue={(a, b) => a.value === b.value}
      disabled={disabled} name={name} defaultOpen={defaultOpen}>
      <C.InputGroup className={cx("rax-combobox", multiple && "rax-combobox--multiple", className)}>
        {multiple ? (
          <C.Chips className="rax-combobox__chips">
            {selected.map((it) => (
              <C.Chip key={it.value} className="rax-combobox__chip" aria-label={it.label}>
                {it.label}
                <C.ChipRemove className="rax-combobox__chip-remove" aria-label={`Remove ${it.label}`}><X aria-hidden /></C.ChipRemove>
              </C.Chip>
            ))}
            <C.Input {...rest} placeholder={selected.length ? undefined : placeholder} className="rax-combobox__input" />
          </C.Chips>
        ) : (
          <C.Input {...rest} placeholder={placeholder} className="rax-combobox__input" />
        )}
        <C.Trigger className="rax-combobox__trigger" aria-label="Show options"><ChevronDown aria-hidden /></C.Trigger>
      </C.InputGroup>
      <C.Portal container={container}>
        <C.Positioner sideOffset={4} className="rax-float-pos">
          <C.Popup className="rax-float rax-combobox__popup" aria-busy={loading || undefined}>
            {loading && <div role="status" className="rax-combobox__empty">{L.loading}</div>}
            {!loading && <C.Empty className="rax-combobox__empty">{emptyText}</C.Empty>}
            <C.List className="rax-combobox__list">
              {grouped
                ? (g: Grp) => (
                    <C.Group key={g.value} items={g.items}>
                      {g.value && <C.GroupLabel className="rax-combobox__group">{g.value}</C.GroupLabel>}
                      <C.Collection>{renderItem}</C.Collection>
                    </C.Group>
                  )
                : renderItem}
            </C.List>
          </C.Popup>
        </C.Positioner>
      </C.Portal>
    </C.Root>
  );
}
