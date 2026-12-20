import { Fragment, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";
import { type LabelsOf, useLabels } from "../labels";

type ItemAttrs = Record<`data-${string}`, string>;
export type BreadcrumbLinkProps = { href: string; className: string; children: ReactNode } & Partial<ItemAttrs>;
export type BreadcrumbsProps = {
  items: { label: string; href?: string; attrs?: ItemAttrs }[];
  renderLink?: (p: BreadcrumbLinkProps) => ReactNode;
  labels?: LabelsOf<"breadcrumbs">;
} & Omit<ComponentProps<"nav">, "children">;

export function Breadcrumbs({ items, renderLink: renderLinkProp, labels, className, ...rest }: BreadcrumbsProps) {
  const l = useLabels("breadcrumbs", labels);
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  return (
    <nav aria-label={l.label} {...rest} className={cx("rax-crumbs", className)}>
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
