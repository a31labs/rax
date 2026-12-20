import { isToastPress } from "../lib/toast-press";
import { Dialog as D } from "@base-ui/react/dialog";
import { type ReactNode, type Ref, useState } from "react";
import { ConfirmDialog } from "../confirm-dialog";
import { cx } from "../lib/cx";

export const LABELS = { title: "Discard changes?", description: "Your unsaved changes will be lost.", discard: "Discard" };

export type DialogProps = {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children?: ReactNode; footer?: ReactNode;
  /** Width: default 440px, lg 640px, xl 960px, never wider than the viewport minus 32px. */ size?: "default" | "lg" | "xl";
  /** Unsaved changes: Escape, backdrop click and the close button ask for confirmation first. Setting `open` to false from the parent still closes. */
  dirty?: boolean; labels?: Partial<typeof LABELS>;
  modal?: boolean; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};

export function Dialog({ open, onOpenChange, title, description, children, footer, size = "default", modal = true, dirty, labels, container, className, ref }: DialogProps) {
  const [ask, setAsk] = useState(false);
  const L = { ...LABELS, ...labels };
  return (<>
    <D.Root open={open} onOpenChange={(o, d) => { if (isToastPress(d)) return; if (!o && dirty) setAsk(true); else onOpenChange(o); }} modal={modal}>
      <D.Portal container={container}>
        <D.Backdrop className="rax-scrim" />
        <D.Popup ref={ref} className={cx("rax-dialog", size !== "default" && `rax-dialog--${size}`, className)}>
          <D.Title className="rax-dialog__title">{title}</D.Title>
          {description && <D.Description className="rax-dialog__desc">{description}</D.Description>}
          {children && <div className="rax-dialog__body">{children}</div>}
          {footer && <div className="rax-dialog__foot">{footer}</div>}
        </D.Popup>
      </D.Portal>
    </D.Root>
    {dirty && <ConfirmDialog open={ask && open} onOpenChange={setAsk} title={L.title} description={L.description} confirmLabel={L.discard} container={container} onConfirm={() => onOpenChange(false)} />}
  </>);
}
