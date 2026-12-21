import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { Button } from "../button";
import { EmptyState } from "../empty-state";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";
import { type LabelsOf, useLabels, useLocale } from "../labels";
import { intl } from "../lib/intl";

export type BarListItem = {
  label: ReactNode; value: number; href?: string; description?: ReactNode; action?: ReactNode;
  attrs?: Record<`data-${string}`, string>;
};
export type BarListLinkProps = { href: string; className: string; children: ReactNode };
export type BarListProps = {
  items: BarListItem[];
  format?: (n: number) => string;
  showShare?: boolean;
  total?: number;
  limit?: number;
  label?: string;
  empty?: { title: string; description?: string };
  /** BCP 47 tag for number formatting; default from LabelsProvider, else en-US. */
  locale?: string;
  labels?: LabelsOf<"barList">;
  renderLink?: (p: BarListLinkProps) => ReactNode;
} & Omit<ComponentProps<"div">, "children">;

export function BarList({ items, format: formatProp, showShare, total, limit, label, empty, locale: localeProp, labels, renderLink: renderLinkProp, className, ...rest }: BarListProps) {
  const l = useLabels("barList", labels);
  const ctx = useLocale();
  const locale = localeProp ?? ctx;
  const format = formatProp ?? ((n: number) => intl(Intl.NumberFormat, locale).format(n));
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  const [all, setAll] = useState(false);
  const listId = useId();
  if (!items.length && empty) return <div {...rest} className={cx("rax-barlist", className)}><EmptyState className="rax-barlist__empty" {...empty} /></div>;
  const max = Math.max(0, ...items.map((i) => i.value));
  const sum = total ?? items.reduce((s, i) => s + i.value, 0);
  const cut = limit != null && items.length > limit;
  const shown = cut && !all ? items.slice(0, limit) : items;
  return (
    <div {...rest} className={cx("rax-barlist", className)}>
      <ul id={listId} className="rax-barlist__list" aria-label={label}>
        {shown.map((item, i) => {
          const body = (
            <>
              <span className="rax-barlist__bar" style={{ transform: `scaleX(${max > 0 ? item.value / max : 0})` }} aria-hidden />
              <span className="rax-barlist__text">
                <span className="rax-barlist__label">{item.label}</span>
                {item.description != null && <>{" "}<span className="rax-barlist__desc">{item.description}</span></>}
              </span>{" "}
              <span className="rax-barlist__value">
                <span>{format(item.value)}</span>{showShare && " "}
                {showShare && <span className="rax-barlist__share">{sum > 0 ? Math.round((item.value / sum) * 100) : 0}%</span>}
              </span>
            </>
          );
          return (
            <li key={i} {...item.attrs} className="rax-barlist__row">
              {item.href ? renderLink({ className: "rax-barlist__link", href: item.href, children: body }) : <div className="rax-barlist__link">{body}</div>}
              {item.action != null && <div className="rax-barlist__action">{item.action}</div>}
            </li>
          );
        })}
      </ul>
      {cut && (
        <Button size="sm" variant="ghost" className="rax-barlist__more" aria-expanded={all} aria-controls={listId} onClick={() => setAll(!all)}>
          {all ? l.showLess : l.showAll(intl(Intl.NumberFormat, locale).format(items.length))}
        </Button>
      )}
    </div>
  );
}
