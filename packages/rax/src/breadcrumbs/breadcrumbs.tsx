import { Fragment } from "react";
import { cx } from "../lib/cx";

export type BreadcrumbsProps = { items: { label: string; href?: string }[]; className?: string };

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cx("rax-crumbs", className)}>
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={i}>
              {i > 0 && <li aria-hidden className="rax-crumbs__sep">/</li>}
              <li>{last || !it.href
                ? <span aria-current={last ? "page" : undefined} className={last ? "rax-crumbs__current" : undefined}>{it.label}</span>
                : <a href={it.href}>{it.label}</a>}</li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
