import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { createContext, type ReactNode, use, useCallback, useMemo, useRef, useState } from "react";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";

export type ToastInput = { title: string; description?: string; tone?: "info" | "ok" | "warn" | "danger"; action?: { label: string; onClick: () => void } };
type Ctx = { show: (t: ToastInput) => string; dismiss: (id: string) => void };

const ToastContext = createContext<Ctx | null>(null);

export function useToast(): Ctx {
  const c = use(ToastContext);
  if (!c) throw new Error("useToast must be used inside ToastProvider");
  return c;
}

export function Toast({ title, description, tone = "info", action, onDismiss, className }: ToastInput & { onDismiss?: () => void; className?: string }) {
  return (
    <div className={cx("rax-toast", `rax-toast--${tone}`, className)}>
      <StatusIcon tone={tone} className="rax-toast__glyph" />
      <div className="rax-toast__text">
        <strong>{title}</strong>
        {description && <div className="rax-toast__desc">{description}</div>}
        {action && <Button size="sm" variant="secondary" onClick={action.onClick}>{action.label}</Button>}
      </div>
      <IconButton size="sm" variant="ghost" label="Dismiss" icon={<X aria-hidden />} onClick={onDismiss} />
    </div>
  );
}

// ponytail: toasts never auto-dismiss by design; no queue limit, add one if stacks get tall.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<(ToastInput & { id: string })[]>([]);
  const n = useRef(0);
  const dismiss = useCallback((id: string) => setToasts((l) => l.filter((t) => t.id !== id)), []);
  const show = useCallback((t: ToastInput) => { const id = `toast-${++n.current}`; setToasts((l) => [...l, { ...t, id }]); return id; }, []);
  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  return (
    <ToastContext value={value}>
      {children}
      {/* Portaled to body, rendered from the start: a persistent polite live region that modal dialogs do not inert. */}
      {typeof document !== "undefined" && createPortal(
        <div role="status" aria-live="polite" className="rax-toast-stack">
          {toasts.map(({ id, ...t }) => <Toast key={id} {...t} onDismiss={() => dismiss(id)} />)}
        </div>, document.body)}
    </ToastContext>
  );
}
