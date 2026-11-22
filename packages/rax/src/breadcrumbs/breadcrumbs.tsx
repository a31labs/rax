import { Fragment, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";

type ItemAttrs = Record<`data-${string}`, string>;
export type BreadcrumbLinkProps = { href: string; className: string; children: ReactNode } & Partial<ItemAttrs>;
export type BreadcrumbsProps = {
  items: { label: string; href?: string; attrs?: ItemAttrs }[];
  renderLink?: (p: BreadcrumbLinkProps) => ReactNode;
} & Omit<ComponentProps<"nav">, "children">;

export function Breadcrumbs({ items, renderLink: renderLinkProp, className, ...rest }: BreadcrumbsProps) {
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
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
                : renderLink({ href: it.href, className: "rax-crumbs__link", ...it.attrs, children: it.label })}</li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
