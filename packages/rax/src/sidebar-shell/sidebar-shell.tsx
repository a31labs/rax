import { ChevronDown, ChevronRight, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { type ComponentProps, type MouseEvent, type ReactNode, useState } from "react";
import { Drawer } from "../drawer";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";
import { type LabelsOf, useLabels } from "../labels";

type ItemAttrs = Record<`data-${string}`, string>;
export type SidebarLinkProps = { href: string; className: string; "aria-current"?: "page"; children: ReactNode } & Partial<ItemAttrs>;
export type SidebarItem = {
  label: string; href: string; icon?: ReactNode; current?: boolean; badge?: ReactNode; attrs?: ItemAttrs;
  /** One level of sub-pages, behind a chevron. */
  children?: Omit<SidebarItem, "children" | "icon">[];
};
export type SidebarGroup = { label?: string; items: SidebarItem[]; /** The label becomes a toggle that hides the group. */ collapsible?: boolean };
export type SidebarShellProps = {
  /** Logo and product name, top left of the sidebar. Optional with `topbar`, which usually carries it. */
  brand?: ReactNode;
  /** A bar across the top of the page above the sidebar: context pickers, a page path, actions. */
  topbar?: ReactNode;
  /** Above the groups, e.g. a link back to the parent level. */
  navStart?: ReactNode;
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
  labels?: LabelsOf<"sidebarShell">;
  /** Adds a button that narrows the sidebar to its icons. */
  collapsible?: boolean;
  /** Controlled collapsed state; leave unset to let the shell keep it. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Shown instead of `brand` while collapsed, e.g. the logo alone. */
  brandMark?: ReactNode;
  /** Shown instead of `footer` while collapsed, e.g. the avatar alone. */
  collapsedFooter?: ReactNode;
} & Omit<ComponentProps<"div">, "children">;


function Nav({ nav, renderLink, narrow = false }: Pick<SidebarShellProps, "nav"> & { renderLink: NonNullable<SidebarShellProps["renderLink"]>; narrow?: boolean }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const link = (i: Omit<SidebarItem, "children">, sub = false) =>
    renderLink({
      href: i.href, className: cx("rax-side__link", sub && "rax-side__link--sub"), ...(i.current && { "aria-current": "page" as const }), ...(narrow && { title: i.label }), ...i.attrs,
      children: <>{i.icon != null && <span className="rax-side__icon" aria-hidden>{i.icon}</span>}<span className="rax-side__label">{i.label}</span>{i.badge != null && <span className="rax-side__badge">{i.badge}</span>}</>,
    });
  return (
    <>
      {nav.map((g, gi) => (
        <div key={g.label ?? gi} className="rax-side__group" role={g.label ? "group" : undefined} aria-label={g.label}>
          {g.label && (g.collapsible && !narrow ? (
            <button type="button" className="rax-side__group-label rax-side__group-toggle" aria-expanded={!shut[g.label]} onClick={() => setShut((s) => ({ ...s, [g.label!]: !s[g.label!] }))}>
              {g.label}<ChevronDown aria-hidden className={cx("rax-side__group-chevron", shut[g.label] && "rax-side__group-chevron--shut")} />
            </button>
          ) : <div className="rax-side__group-label" aria-hidden>{g.label}</div>)}
          {!(g.collapsible && !narrow && g.label && shut[g.label]) && <ul className="rax-side__list">
            {g.items.map((i) => {
              const kids = i.children ?? [];
              const inside = !!i.current || kids.some((k) => k.current);
              const key = `${i.href}|${i.label}`; // items may share an href
              const isOpen = kids.length > 0 && (open[key] ?? inside);
              return (
                <li key={`${i.href}|${i.label}`}>
                  <div className="rax-side__row">
                    {link(i)}
                    {kids.length > 0 && !narrow && (
                      <IconButton variant="ghost" size="sm" className="rax-side__toggle" label={`${isOpen ? "Hide" : "Show"} ${i.label} pages`} aria-expanded={isOpen}
                        icon={<ChevronRight aria-hidden className={cx("rax-side__chevron", isOpen && "rax-side__chevron--open")} />}
                        onClick={() => setOpen((o) => ({ ...o, [key]: !isOpen }))} />
                    )}
                  </div>
                  {isOpen && !narrow && <ul className="rax-side__list rax-side__list--sub">{kids.map((k) => <li key={`${k.href}|${k.label}`}>{link(k, true)}</li>)}</ul>}
                </li>
              );
            })}
          </ul>}
        </div>
      ))}
    </>
  );
}

export function SidebarShell({
  brand, topbar, navStart, subtitle, switcher, nav, footer, actions, children, renderLink: renderLinkProp,
  collapsible, collapsed: controlled, defaultCollapsed = false, onCollapsedChange, brandMark, collapsedFooter, labels, className, ...rest
}: SidebarShellProps) {
  const l = useLabels("sidebarShell", labels);
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  const [drawer, setDrawer] = useState(false);
  const [own, setOwn] = useState(defaultCollapsed);
  const narrow = !!collapsible && (controlled ?? own);
  const setNarrow = (v: boolean) => { if (controlled === undefined) setOwn(v); onCollapsedChange?.(v); };
  const head = brand == null && switcher == null ? null : (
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
    <div {...rest} className={cx("rax-side-shell", narrow && "rax-side-shell--narrow", topbar != null && "rax-side-shell--bar", className)}>
      <aside className={cx("rax-side", narrow && "rax-side--narrow")}>
        {narrow ? (brandMark ?? brand) != null && <div className="rax-side__head">{brandMark ?? brand}</div> : head}
        <nav aria-label={l.main} className="rax-side__nav">{navStart != null && !narrow && <div className="rax-side__start">{navStart}</div>}<Nav nav={nav} renderLink={renderLink} narrow={narrow} /></nav>
        {collapsible && (
          <div className="rax-side__collapse">
            <button type="button" className="rax-side__link rax-side__collapse-btn" aria-expanded={!narrow} title={narrow ? l.expand : undefined} onClick={() => setNarrow(!narrow)}>
              <span className="rax-side__icon" aria-hidden>{narrow ? <PanelLeftOpen /> : <PanelLeftClose />}</span>
              <span className="rax-side__label">{narrow ? l.expand : l.collapse}</span>
            </button>
          </div>
        )}
        {(narrow ? collapsedFooter : footer) != null && <div className="rax-side__foot">{narrow ? collapsedFooter : footer}</div>}
      </aside>
      {topbar != null ? (
        <header className="rax-side-top">
          <IconButton variant="ghost" label={l.open} className="rax-side-top__menu" icon={<MenuIcon aria-hidden />} onClick={() => setDrawer(true)} />
          {topbar}
        </header>
      ) : (
        <header className="rax-side-bar">
          <IconButton variant="ghost" label={l.open} icon={<MenuIcon aria-hidden />} onClick={() => setDrawer(true)} />
          <div className="rax-side__name">{brand}</div>
          {actions != null && <div className="rax-side-bar__actions">{actions}</div>}
        </header>
      )}
      <Drawer open={drawer} onOpenChange={setDrawer} side="left" title="Navigation" className="rax-side-drawer">
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- delegated click closes drawer; links inside are keyboard-operable */}
        <div className="rax-side rax-side--drawer" onClick={closeOnLink}>
          {head}
          <nav aria-label={l.main} className="rax-side__nav">{navStart != null && <div className="rax-side__start">{navStart}</div>}<Nav nav={nav} renderLink={renderLink} /></nav>
          {footer != null && <div className="rax-side__foot">{footer}</div>}
        </div>
      </Drawer>
      <main className="rax-side-shell__main">{children}</main>
    </div>
  );
}
