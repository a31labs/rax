import { Menu as M } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import type { ComponentProps, ReactElement, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";
import { useLinkRender } from "../link";

export type MenuLinkProps = ComponentProps<"a"> & { href: string };
export type MenuItem = {
  label: string;
  /** An action, or with `href` a real link (new tab, middle click) instead. */
  onSelect?: () => void; href?: string;
  /** `icon` and `description` make a richer row (e.g. an app or area switcher); `current` marks where the user is. */
  danger?: boolean; icon?: ReactNode; description?: string; current?: boolean;
};
export type MenuProps = {
  trigger: ReactElement;
  items: MenuItem[];
  /** Plugs in the router's link for items with `href` (e.g. react-router's Link); the default is a plain `<a>`. */
  renderLink?: (p: MenuLinkProps) => ReactElement;
  /** Popup alignment against the trigger, default start; use end for a trigger at the right edge. */ align?: "start" | "center" | "end";
  defaultOpen?: boolean;
  /** Default true: while open, the page outside is inert and does not scroll. Pass false for a menu shown open in place. */
  modal?: boolean; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};


export function Menu({ trigger, items, renderLink: renderLinkProp, align = "start", container, defaultOpen, modal, className, ref }: MenuProps) {
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  return (
    <M.Root defaultOpen={defaultOpen} modal={modal}>
      <M.Trigger render={trigger} />
      <M.Portal container={container}>
        <M.Positioner sideOffset={6} align={align} className="rax-float-pos">
          <M.Popup ref={ref} className={cx("rax-float rax-menu", className)}>
            {items.map((it, i) => {
              const props = {
                "aria-current": it.current || undefined,
                className: cx("rax-menu__item", it.danger && "rax-menu__item--danger", (it.icon != null || it.description) && "rax-menu__item--rich"),
                children: <>
                  {it.icon != null && <span className="rax-menu__icon" aria-hidden>{it.icon}</span>}
                  {it.description ? <span className="rax-menu__text"><span className="rax-menu__label">{it.label}</span><span className="rax-menu__desc">{it.description}</span></span> : it.label}
                  {it.current && <Check aria-hidden className="rax-menu__check" />}
                </>,
              };
              const href = it.href;
              return href !== undefined
                ? <M.LinkItem key={`${i}-${it.label}`} closeOnClick label={it.label} render={(p) => renderLink({ ...p, href })} {...props} />
                : <M.Item key={`${i}-${it.label}`} onClick={it.onSelect} {...props} />;
            })}
          </M.Popup>
        </M.Positioner>
      </M.Portal>
    </M.Root>
  );
}
