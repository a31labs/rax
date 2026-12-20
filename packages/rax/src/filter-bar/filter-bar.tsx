import { type ComponentProps, type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { SearchInput } from "../search-input";
import { type LabelsOf, useLabels } from "../labels";

export type FilterBarProps = {
  query: string; onQueryChange: (q: string) => void; placeholder?: string;
  /** Accessible name of the search input, default `placeholder`. */ searchLabel?: string;
  loading?: boolean; labels?: LabelsOf<"filterBar">; inputRef?: Ref<HTMLInputElement>;
  children?: ReactNode; // selects, SegmentedControl
} & Omit<ComponentProps<"div">, "children">;

export function FilterBar({ query, onQueryChange, placeholder: placeholderProp, searchLabel: searchLabelProp, loading, labels, inputRef, children, className, ...rest }: FilterBarProps) {
  const l = useLabels("filterBar", labels);
  const placeholder = placeholderProp ?? l.search;
  const searchLabel = searchLabelProp ?? placeholder;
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
      {children}
    </div>
  );
}
