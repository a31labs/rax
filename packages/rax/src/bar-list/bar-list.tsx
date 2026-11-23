import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";

export type BarListItem = { label: ReactNode; value: number; href?: string; attrs?: Record<`data-${string}`, string> };
export type BarListProps = {
  items: BarListItem[];
  format?: (n: number) => string;
  showShare?: boolean;
  limit?: number;
  label?: string;
} & Omit<ComponentProps<"div">, "children">;

export function BarList({ items, format = (n) => n.toLocaleString(), showShare, limit, label, className, ...rest }: BarListProps) {
  const renderLink = useLinkRender();
  const [all, setAll] = useState(false);
  const listId = useId();
  const max = Math.max(0, ...items.map((i) => i.value));
  const total = items.reduce((s, i) => s + i.value, 0);
  const cut = limit != null && items.length > limit;
  const shown = cut && !all ? items.slice(0, limit) : items;
  return (
    <div {...rest} className={cx("rax-barlist", className)}>
      <ul id={listId} className="rax-barlist__list" aria-label={label}>
        {shown.map((item, i) => {
          const body = (
            <>
              <span className="rax-barlist__bar" style={{ transform: `scaleX(${max > 0 ? item.value / max : 0})` }} aria-hidden />
              <span className="rax-barlist__label">{item.label}</span>{" "}
              <span className="rax-barlist__value">
                {format(item.value)}{showShare && " "}
                {showShare && <span className="rax-barlist__share">{total > 0 ? Math.round((item.value / total) * 100) : 0}%</span>}
              </span>
            </>
          );
          return (
            <li key={i} {...item.attrs} className="rax-barlist__row">
              {item.href ? renderLink({ className: "rax-barlist__link", href: item.href, children: body }) : <div className="rax-barlist__link">{body}</div>}
            </li>
          );
        })}
      </ul>
      {cut && (
        <Button size="sm" variant="ghost" className="rax-barlist__more" aria-expanded={all} aria-controls={listId} onClick={() => setAll(!all)}>
          {all ? "Show less" : `Show all ${items.length}`}
        </Button>
      )}
    </div>
  );
}
