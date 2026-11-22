import { ChevronRight, Menu as MenuIcon } from "lucide-react";
import { type ComponentProps, type MouseEvent, type ReactNode, useState } from "react";
import { Drawer } from "../drawer";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";

type ItemAttrs = Record<`data-${string}`, string>;
export type SidebarLinkProps = { href: string; className: string; "aria-current"?: "page"; children: ReactNode } & Partial<ItemAttrs>;
export type SidebarItem = {
  label: string; href: string; icon?: ReactNode; current?: boolean; badge?: ReactNode; attrs?: ItemAttrs;
  /** One level of sub-pages, behind a chevron. */
  children?: Omit<SidebarItem, "children" | "icon">[];
};
export type SidebarGroup = { label?: string; items: SidebarItem[] };
export type SidebarShellProps = {
  /** Logo and product name, top left. */
  brand: ReactNode;
  /** The current area, under the brand (e.g. "Admin"). */
  subtitle?: ReactNode;
  /** Beside the brand: e.g. a Menu that switches between areas. */
  switcher?: ReactNode;
  nav: SidebarGroup[];
  /** Pinned to the bottom of the sidebar: the signed-in user, sign out. */
  footer?: ReactNode;
  /** Right side of the mobile top bar. */
  actions?: ReactNode;
  children: ReactNode;
  renderLink?: (p: SidebarLinkProps) => ReactNode;
} & Omit<ComponentProps<"div">, "children">;

const defaultLink = ({ children, ...p }: SidebarLinkProps) => <a {...p}>{children}</a>;

function Nav({ nav, renderLink }: Pick<SidebarShellProps, "nav"> & { renderLink: NonNullable<SidebarShellProps["renderLink"]> }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const link = (i: Omit<SidebarItem, "children">, sub = false) =>
    renderLink({
      href: i.href, className: cx("rax-side__link", sub && "rax-side__link--sub"), ...(i.current && { "aria-current": "page" as const }), ...i.attrs,
      children: <>{i.icon != null && <span className="rax-side__icon" aria-hidden>{i.icon}</span>}<span className="rax-side__label">{i.label}</span>{i.badge != null && <span className="rax-side__badge">{i.badge}</span>}</>,
    });
  return (
    <>
      {nav.map((g, gi) => (
        <div key={g.label ?? gi} className="rax-side__group" role={g.label ? "group" : undefined} aria-label={g.label}>
          {g.label && <div className="rax-side__group-label" aria-hidden>{g.label}</div>}
          <ul className="rax-side__list">
            {g.items.map((i) => {
              const kids = i.children ?? [];
              const inside = !!i.current || kids.some((k) => k.current);
              const isOpen = kids.length > 0 && (open[i.href] ?? inside);
              return (
                <li key={`${i.href}|${i.label}`}>
                  <div className="rax-side__row">
                    {link(i)}
                    {kids.length > 0 && (
                      <IconButton variant="ghost" size="sm" className="rax-side__toggle" label={`${isOpen ? "Hide" : "Show"} ${i.label} pages`} aria-expanded={isOpen}
                        icon={<ChevronRight aria-hidden className={cx("rax-side__chevron", isOpen && "rax-side__chevron--open")} />}
                        onClick={() => setOpen((o) => ({ ...o, [i.href]: !isOpen }))} />
                    )}
                  </div>
                  {isOpen && <ul className="rax-side__list rax-side__list--sub">{kids.map((k) => <li key={`${k.href}|${k.label}`}>{link(k, true)}</li>)}</ul>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}

export function SidebarShell({ brand, subtitle, switcher, nav, footer, actions, children, renderLink = defaultLink, className, ...rest }: SidebarShellProps) {
  const [drawer, setDrawer] = useState(false);
  const head = (
    <div className="rax-side__head">
      <div className="rax-side__brand">
        <div className="rax-side__name">{brand}</div>
        {subtitle != null && <div className="rax-side__subtitle">{subtitle}</div>}
      </div>
      {switcher}
    </div>
  );
  // a followed link closes the mobile drawer
  const closeOnLink = (e: MouseEvent) => { if ((e.target as Element).closest("a")) setDrawer(false); };
  return (
    <div {...rest} className={cx("rax-side-shell", className)}>
      <aside className="rax-side">
        {head}
        <nav aria-label="Main" className="rax-side__nav"><Nav nav={nav} renderLink={renderLink} /></nav>
        {footer != null && <div className="rax-side__foot">{footer}</div>}
      </aside>
      <header className="rax-side-bar">
        <IconButton variant="ghost" label="Open navigation" icon={<MenuIcon aria-hidden />} onClick={() => setDrawer(true)} />
        <div className="rax-side__name">{brand}</div>
        {actions != null && <div className="rax-side-bar__actions">{actions}</div>}
      </header>
      <Drawer open={drawer} onOpenChange={setDrawer} side="left" title="Navigation" className="rax-side-drawer">
        <div className="rax-side rax-side--drawer" onClick={closeOnLink}>
          {head}
          <nav aria-label="Main" className="rax-side__nav"><Nav nav={nav} renderLink={renderLink} /></nav>
          {footer != null && <div className="rax-side__foot">{footer}</div>}
        </div>
      </Drawer>
      <main className="rax-side-shell__main">{children}</main>
    </div>
  );
}
