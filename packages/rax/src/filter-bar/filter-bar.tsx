import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { Input } from "../input";

export type FilterBarProps = {
  query: string; onQueryChange: (q: string) => void; placeholder?: string;
  children?: ReactNode; // selects, SegmentedControl
} & Omit<ComponentProps<"div">, "children">;

export function FilterBar({ query, onQueryChange, placeholder = "Search", children, className, ...rest }: FilterBarProps) {
  const [text, setText] = useState(query);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(onQueryChange);
  useEffect(() => { latest.current = onQueryChange; });
  const [seen, setSeen] = useState(query);
  if (seen !== query) { setSeen(query); setText(query); } // external change
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div {...rest} className={cx("rax-filter-bar", className)}>
      <Input type="search" aria-label={placeholder} placeholder={placeholder} value={text} className="rax-filter-bar__search"
        onChange={(e) => {
          const q = e.target.value;
          setText(q);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => latest.current(q), 200);
        }} />
      {children}
    </div>
  );
}
