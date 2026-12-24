import { SlidersHorizontal } from "lucide-react";
import { type ComponentProps, type ReactNode, type Ref, useEffect, useId, useRef, useState } from "react";
import { IconButton } from "../icon-button";
import { Indicator } from "../indicator";
import { cx } from "../lib/cx";
import { SearchInput } from "../search-input";
import { type LabelsOf, useLabels } from "../labels";

export type FilterBarProps = {
  query: string; onQueryChange: (q: string) => void; placeholder?: string;
  /** Accessible name of the search input, default `placeholder`. */ searchLabel?: string;
  loading?: boolean; labels?: LabelsOf<"filterBar">; inputRef?: Ref<HTMLInputElement>;
  /** How many filters among the children are set, shown on the phones' Filters button. Leave out FilterChips: they stay visible. */
  active?: number;
  children?: ReactNode; // selects, SegmentedControl; on phones behind the Filters button
} & Omit<ComponentProps<"div">, "children">;

export function FilterBar({ query, onQueryChange, placeholder: placeholderProp, searchLabel: searchLabelProp, loading, labels, inputRef, active = 0, children, className, ...rest }: FilterBarProps) {
  const l = useLabels("filterBar", labels);
  const placeholder = placeholderProp ?? l.search;
  const searchLabel = searchLabelProp ?? placeholder;
  const [open, setOpen] = useState(false);
  const filtersId = useId();
  const [text, setText] = useState(query);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(onQueryChange);
  useEffect(() => { latest.current = onQueryChange; });
  const [seen, setSeen] = useState(query);
  if (seen !== query) { setSeen(query); setText(query); } // external change
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div {...rest} className={cx("rax-filter-bar", className)}>
      <SearchInput ref={inputRef} aria-label={searchLabel} placeholder={placeholder} loading={loading} value={text} className="rax-filter-bar__search"
        onValueChange={(q) => {
          setText(q);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => latest.current(q), 200);
        }} />
      {/* Always rendered: CSS shows the button, and hides the filters, only on phones */}
      {children != null && (<>
        <Indicator className="rax-filter-bar__toggle" label={active} disabled={!active}>
          <IconButton label={active ? l.active(String(active)) : l.filters} icon={<SlidersHorizontal aria-hidden />} aria-expanded={open} aria-controls={filtersId} onClick={() => setOpen(!open)} />
        </Indicator>
        <div id={filtersId} className={cx("rax-filter-bar__filters", open && "rax-filter-bar__filters--open")}>{children}</div>
      </>)}
    </div>
  );
}
