import type { ComponentProps, ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbsProps } from "../breadcrumbs";
import { cx } from "../lib/cx";

export type PageHeaderProps = { title: string; /** A decorative icon before the title, in the accent colour. */ icon?: ReactNode; breadcrumbs?: BreadcrumbsProps["items"]; actions?: ReactNode; /** Heading level of the title, default 1. Use 2 when the header sits below the page's own h1. */ level?: 1 | 2 | 3 } & Omit<ComponentProps<"header">, "title" | "children">;

export function PageHeader({ title, icon, breadcrumbs, actions, level = 1, className, ...rest }: PageHeaderProps) {
  const H = `h${level}` as const;
  return (
    <header {...rest} className={cx("rax-page-head", className)}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="rax-page-head__row">
        <H className="rax-page-head__title">{icon != null && <span className="rax-page-head__icon" aria-hidden>{icon}</span>}{title}</H>
        {actions && <div className="rax-page-head__actions">{actions}</div>}
      </div>
    </header>
  );
}
