import { Drawer as D } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";
import { isToastPress } from "../lib/toast-press";
import { type LabelsOf, useLabels } from "../labels";

export type DrawerProps = {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children?: ReactNode; footer?: ReactNode;
  side?: "left" | "right"; size?: "default" | "lg"; labels?: LabelsOf<"drawer">; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};

export function Drawer({ open, onOpenChange, title, description, children, footer, side = "right", size = "default", labels, container, className, ref }: DrawerProps) {
  const l = useLabels("drawer", labels);
  return (
    <D.Root open={open} onOpenChange={(o, d) => { if (!isToastPress(d)) onOpenChange(o); }} swipeDirection={side}>
      <D.Portal container={container}>
        <D.Backdrop className="rax-scrim" />
        <D.Viewport className={cx("rax-drawer-viewport", `rax-drawer-viewport--${side}`)}>
          <D.Popup ref={ref} className={cx("rax-drawer", `rax-drawer--${side}`, size === "lg" && "rax-drawer--lg", className)}>
            <div className="rax-drawer__head">
              <div className="rax-drawer__heading">
                <D.Title className="rax-drawer__title">{title}</D.Title>
                {description && <D.Description className="rax-drawer__desc">{description}</D.Description>}
              </div>
              <D.Close render={<IconButton variant="ghost" label={l.close} icon={<X aria-hidden />} />} />
            </div>
            <div className="rax-drawer__body">{children}</div>
            {footer && <div className="rax-drawer__foot">{footer}</div>}
          </D.Popup>
        </D.Viewport>
      </D.Portal>
    </D.Root>
  );
}
