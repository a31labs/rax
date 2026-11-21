import { Menu as M } from "@base-ui/react/menu";
import type { ReactElement } from "react";
import { cx } from "../lib/cx";

export type MenuProps = {
  trigger: ReactElement; items: { label: string; onSelect: () => void; danger?: boolean }[];
  defaultOpen?: boolean; container?: HTMLElement | null;
};

export function Menu({ trigger, items, container, defaultOpen }: MenuProps) {
  return (
    <M.Root defaultOpen={defaultOpen}>
      <M.Trigger render={trigger} />
      <M.Portal container={container}>
        <M.Positioner sideOffset={6} align="start" className="rax-float-pos">
          <M.Popup className="rax-float rax-menu">
            {items.map((it, i) => (
              <M.Item key={`${i}-${it.label}`} onClick={it.onSelect} className={cx("rax-menu__item", it.danger && "rax-menu__item--danger")}>{it.label}</M.Item>
            ))}
          </M.Popup>
        </M.Positioner>
      </M.Portal>
    </M.Root>
  );
}
