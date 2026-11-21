import { Fragment, type ComponentProps } from "react";
import { cx } from "../lib/cx";

export type BreadcrumbsProps = { items: { label: string; href?: string; attrs?: Record<`data-${string}`, string> }[] } & Omit<ComponentProps<"nav">, "children">;

export function Breadcrumbs({ items, className, ...rest }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" {...rest} className={cx("rax-crumbs", className)}>
      <ol>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={i}>
              {i > 0 && <li aria-hidden className="rax-crumbs__sep">/</li>}
              <li>{last || !it.href
                ? <span aria-current={last ? "page" : undefined} className={last ? "rax-crumbs__current" : undefined}>{it.label}</span>
                : <a href={it.href} {...it.attrs}>{it.label}</a>}</li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
