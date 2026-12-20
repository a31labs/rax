import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";
import { type LabelsOf, useLabels } from "../labels";

type ItemAttrs = Record<`data-${string}`, string>;
export type RailLinkProps = { href: string; className: string; "aria-current"?: "page"; title?: string; children: ReactNode } & Partial<ItemAttrs>;
/** `divider`: a line above the item, separating it from the ones before. */
export type RailItem = { label: string; href: string; icon: ReactNode; current?: boolean; divider?: boolean; attrs?: ItemAttrs };
export type RailSubnavItem = { label: string; href: string; icon?: ReactNode; badge?: ReactNode; current?: boolean; attrs?: ItemAttrs };
export type RailSubnavGroup = { label?: string; items: RailSubnavItem[] };
export type RailShellProps = {
  /** Logo, top left. */
  brand: ReactNode;
  /** Beside the brand: where the user is, e.g. company and site pickers. */
  context?: ReactNode;
  /** Right side of the top bar: help, the user menu. */
  actions?: ReactNode;
  /** The sections, as icons with a label under each. */
  rail: RailItem[];
  /** Pinned to the bottom of the rail, e.g. Settings. */
  railEnd?: RailItem[];
  /** A second column with the current section's pages: `items`, then labelled `groups`; `footer` pinned to its bottom. */
  subnav?: { title?: string; items?: RailSubnavItem[]; groups?: RailSubnavGroup[]; footer?: ReactNode; collapsedFooter?: ReactNode };
  /** A collapse button before the subnav footer narrows the subnav and the rail to their icons (from 1024px); labels stay in the accessible name and show on hover. */
  subnavCollapsible?: boolean;
  /** Controlled collapsed state; leave unset to let the shell keep it. */
  subnavCollapsed?: boolean;
  defaultSubnavCollapsed?: boolean;
  onSubnavCollapsedChange?: (collapsed: boolean) => void;
  children: ReactNode;
  renderLink?: (p: RailLinkProps) => ReactNode;
  labels?: LabelsOf<"railShell">;
} & Omit<ComponentProps<"div">, "children">;


export function RailShell({
  brand, context, actions, rail, railEnd, subnav, children, renderLink: renderLinkProp,
  subnavCollapsible, subnavCollapsed: controlled, defaultSubnavCollapsed = false, onSubnavCollapsedChange, labels, className, ...rest
}: RailShellProps) {
  const l = useLabels("railShell", labels);
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  const [own, setOwn] = useState(defaultSubnavCollapsed);
  // collapsed, the rail stays narrow on pages without a subnav too, so it never jumps between pages
  const railNarrow = !!subnavCollapsible && (controlled ?? own);
  const narrow = !!subnav && railNarrow;
  const setNarrow = (v: boolean) => { if (controlled === undefined) setOwn(v); onSubnavCollapsedChange?.(v); };
  const foot = narrow ? subnav?.collapsedFooter : subnav?.footer;
  const railLink = (i: RailItem) => (
    <li key={`${i.href}|${i.label}`} className={cx(i.divider && "rax-rail__item--divider")}>
      {renderLink({
        href: i.href, className: "rax-rail__link", ...(i.current && { "aria-current": "page" as const }), ...(railNarrow && { title: i.label }), ...i.attrs,
        children: <><span className="rax-rail__icon" aria-hidden>{i.icon}</span><span className="rax-rail__label">{i.label}</span></>,
      })}
    </li>
  );
  return (
    <div {...rest} className={cx("rax-rail-shell", subnav && "rax-rail-shell--subnav", railNarrow && "rax-rail-shell--narrow", narrow && "rax-rail-shell--subnav-narrow", className)}>
      <header className="rax-rail-bar">
        <div className="rax-rail-bar__brand">{brand}</div>
        {context != null && <div className="rax-rail-bar__context">{context}</div>}
        {actions != null && <div className="rax-rail-bar__actions">{actions}</div>}
      </header>
      <nav aria-label={l.main} className={cx("rax-rail", railNarrow && "rax-rail--narrow")}>
        <ul className="rax-rail__list">{rail.map(railLink)}</ul>
        {railEnd && railEnd.length > 0 && <ul className="rax-rail__list rax-rail__list--end">{railEnd.map(railLink)}</ul>}
      </nav>
      {subnav && (
        <nav aria-label={subnav.title ?? "Section"} className={cx("rax-subnav", narrow && "rax-subnav--narrow")}>
          {subnav.title && <div className="rax-subnav__title" aria-hidden>{subnav.title}</div>}
          {[{ items: subnav.items ?? [] }, ...(subnav.groups ?? [])].filter((g) => g.items.length).map((g, n) => (
            <div key={`${n}|${g.label ?? ""}`} className="rax-subnav__group">
              {g.label && <div className="rax-subnav__group-label">{g.label}</div>}
              <ul className="rax-subnav__list">
                {g.items.map((i) => (
                  <li key={`${i.href}|${i.label}`}>
                    {renderLink({
                      href: i.href, className: "rax-subnav__link", ...(i.current && { "aria-current": "page" as const }), ...(narrow && { title: i.label }), ...i.attrs,
                      children: (
                        <>
                          {/* collapsed, an item without an icon shows its initial */}
                          {(i.icon || narrow) && <span className="rax-subnav__icon" aria-hidden>{i.icon ?? <span className="rax-subnav__initial">{i.label.charAt(0)}</span>}</span>}
                          <span className="rax-subnav__label">{i.label}</span>
                          {/* the space keeps the badge a separate word of the accessible name; flex drops it visually */}
                          {i.badge != null && <>{" "}<span className="rax-subnav__badge">{i.badge}</span></>}
                        </>
                      ),
                    })}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {(subnavCollapsible || foot != null) && (
            <div className="rax-subnav__end">
              {subnavCollapsible && (
                <button type="button" className="rax-subnav__collapse" aria-expanded={!narrow} aria-label={narrow ? l.expand : l.collapse} title={narrow ? l.expand : l.collapse} onClick={() => setNarrow(!narrow)}>
                  {narrow ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
                </button>
              )}
              {foot != null && <div className="rax-subnav__foot">{foot}</div>}
            </div>
          )}
        </nav>
      )}
      <main className="rax-rail-shell__main">{children}</main>
    </div>
  );
}
