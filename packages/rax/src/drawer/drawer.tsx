import { Drawer as D } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import { type ReactNode, type Ref, useState } from "react";
import { ConfirmDialog } from "../confirm-dialog";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";
import { isToastPress } from "../lib/toast-press";
import { type LabelsOf, useLabels } from "../labels";

export type DrawerProps = {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children?: ReactNode; footer?: ReactNode;
  dirty?: boolean; labels?: LabelsOf<"drawer">;
  side?: "left" | "right" | "bottom"; size?: "default" | "lg"; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};

export function Drawer({ open, onOpenChange, title, description, children, footer, side = "right", size = "default", dirty, labels, container, className, ref }: DrawerProps) {
  const [ask, setAsk] = useState(false);
  const l = useLabels("drawer", labels);
  return (<>
    <D.Root open={open} onOpenChange={(o, d) => { if (isToastPress(d)) return; if (!o && dirty) setAsk(true); else onOpenChange(o); }} swipeDirection={side === "bottom" ? "down" : side}>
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
            {/* Content: a mouse in the body clicks and selects instead of starting a swipe, which swallowed clicks on radio tiles */}
            <D.Content className="rax-drawer__body">{children}</D.Content>
            {footer && <div className="rax-drawer__foot">{footer}</div>}
          </D.Popup>
        </D.Viewport>
      </D.Portal>
    </D.Root>
    {dirty && <ConfirmDialog open={ask && open} onOpenChange={setAsk} title={l.title} description={l.description} confirmLabel={l.discard} container={container} onConfirm={() => onOpenChange(false)} />}
  </>);
}
