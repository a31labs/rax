import { isToastPress } from "../lib/toast-press";
import { AlertDialog as A } from "@base-ui/react/alert-dialog";
import { type Ref, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { Alert } from "../alert";
import { Button } from "../button";
import { type LabelsOf, useLabels } from "../labels";

export type ConfirmDialogProps = {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: string; confirmLabel: string; onConfirm: () => void | Promise<void>;
  labels?: LabelsOf<"confirmDialog">;
  container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement>;
};

export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, onConfirm, labels, container, className, ref }: ConfirmDialogProps) {
  const l = useLabels("confirmDialog", labels);
  const cancel = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = async () => {
    if (pending) return;
    setPending(true); setError(null);
    try { await onConfirm(); onOpenChange(false); }
    catch (e) { setError(e instanceof Error ? e.message : l.error); }
    finally { setPending(false); }
  };
  return (
    <A.Root open={open} onOpenChange={(o, d) => { if (!isToastPress(d) && !pending) { setError(null); onOpenChange(o); } }}>
      <A.Portal container={container}>
        <A.Backdrop className="rax-scrim" />
        <A.Popup ref={ref} className={cx("rax-dialog", className)} initialFocus={cancel}>
          <A.Title className="rax-dialog__title">{title}</A.Title>
          <A.Description className="rax-dialog__desc">{description}</A.Description>
          {error && <Alert tone="danger">{error}</Alert>}
          <div className="rax-dialog__foot">
            <A.Close ref={cancel} render={<Button variant="ghost" />}>{l.cancel}</A.Close>
            <Button variant="danger" loading={pending} onClick={confirm}>{confirmLabel}</Button>
          </div>
        </A.Popup>
      </A.Portal>
    </A.Root>
  );
}
