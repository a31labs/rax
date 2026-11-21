import type { ComponentProps, ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbsProps } from "../breadcrumbs";
import { cx } from "../lib/cx";

export type PageHeaderProps = { title: string; breadcrumbs?: BreadcrumbsProps["items"]; actions?: ReactNode } & Omit<ComponentProps<"header">, "title" | "children">;

export function PageHeader({ title, breadcrumbs, actions, className, ...rest }: PageHeaderProps) {
  return (
    <header {...rest} className={cx("rax-page-head", className)}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="rax-page-head__row">
        <h1 className="rax-page-head__title">{title}</h1>
        {actions && <div className="rax-page-head__actions">{actions}</div>}
      </div>
    </header>
  );
}
