import { isToastPress } from "../lib/toast-press";
import { Dialog as D } from "@base-ui/react/dialog";
import type { ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type DialogProps = {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children?: ReactNode; footer?: ReactNode;
  /** Width: default 440px, lg 640px, xl 960px, never wider than the viewport minus 32px. */ size?: "default" | "lg" | "xl";
  modal?: boolean; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};

export function Dialog({ open, onOpenChange, title, description, children, footer, size = "default", modal = true, container, className, ref }: DialogProps) {
  return (
    <D.Root open={open} onOpenChange={(o, d) => { if (!isToastPress(d)) onOpenChange(o); }} modal={modal}>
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
  );
}
