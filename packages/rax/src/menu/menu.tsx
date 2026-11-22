import { Menu as M } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import type { ReactElement, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type MenuProps = {
  trigger: ReactElement;
  /** `icon` and `description` make a richer row (e.g. an app or area switcher); `current` marks where the user is. */
  items: { label: string; onSelect: () => void; danger?: boolean; icon?: ReactNode; description?: string; current?: boolean }[];
  defaultOpen?: boolean; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};

export function Menu({ trigger, items, container, defaultOpen, className, ref }: MenuProps) {
  return (
    <M.Root defaultOpen={defaultOpen}>
      <M.Trigger render={trigger} />
      <M.Portal container={container}>
        <M.Positioner sideOffset={6} align="start" className="rax-float-pos">
          <M.Popup ref={ref} className={cx("rax-float rax-menu", className)}>
            {items.map((it, i) => (
              <M.Item key={`${i}-${it.label}`} onClick={it.onSelect} aria-current={it.current || undefined}
                className={cx("rax-menu__item", it.danger && "rax-menu__item--danger", (it.icon != null || it.description) && "rax-menu__item--rich")}>
                {it.icon != null && <span className="rax-menu__icon" aria-hidden>{it.icon}</span>}
                {it.description ? <span className="rax-menu__text"><span className="rax-menu__label">{it.label}</span><span className="rax-menu__desc">{it.description}</span></span> : it.label}
                {it.current && <Check aria-hidden className="rax-menu__check" />}
              </M.Item>
            ))}
          </M.Popup>
        </M.Positioner>
      </M.Portal>
    </M.Root>
  );
}
