import type { ReactNode } from "react";
import { cx } from "../lib/cx";

type ItemAttrs = Record<`data-${string}`, string>;
export type NavLinkProps = { href: string; className: string; "aria-current"?: "page"; children: ReactNode } & Partial<ItemAttrs>;
export type AppShellProps = {
  brand: ReactNode;
  nav: { label: string; href: string; current?: boolean; attrs?: ItemAttrs }[];
  actions?: ReactNode;
  children: ReactNode;
  renderLink?: (p: NavLinkProps) => ReactNode;
  className?: string;
};

const defaultLink = ({ children, ...p }: NavLinkProps) => <a {...p}>{children}</a>;

export function AppShell({ brand, nav, actions, children, renderLink = defaultLink, className }: AppShellProps) {
  return (
    <div className={cx("rax-shell", className)}>
      <header className="rax-shell__bar">
        <div className="rax-shell__brand">{brand}</div>
        <nav aria-label="Main" className="rax-nav">
          {nav.map((i) => (
            <span key={i.href} className="rax-nav__item">
              {renderLink({ href: i.href, className: "rax-nav__link", ...(i.current && { "aria-current": "page" as const }), ...i.attrs, children: <span data-label={i.label}>{i.label}</span> })}
            </span>
          ))}
        </nav>
        {actions && <div className="rax-shell__actions">{actions}</div>}
      </header>
      <main className="rax-shell__main">{children}</main>
    </div>
  );
}
