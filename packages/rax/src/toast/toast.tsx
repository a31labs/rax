import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";
import { type LabelsOf, useLabels } from "../labels";

export type ToastInput = {
  title: string; description?: string; tone?: "info" | "ok" | "warn" | "danger"; action?: { label: string; onClick: () => void };
  /** Auto-dismiss after this many ms; paused while hovered or focused. Ignored for danger toasts. Default: stays until dismissed. */
  duration?: number;
};
type Ctx = { show: (t: ToastInput) => string; dismiss: (id: string) => void };

const ToastContext = createContext<Ctx | null>(null);

export function useToast(): Ctx {
  const c = use(ToastContext);
  if (!c) throw new Error("useToast must be used inside ToastProvider");
  return c;
}

export function Toast({ title, description, tone = "info", action, onDismiss, labels, className }: Omit<ToastInput, "duration"> & { onDismiss?: () => void; labels?: LabelsOf<"toast">; className?: string }) {
  const l = useLabels("toast", labels);
  return (
    <div className={cx("rax-toast", `rax-toast--${tone}`, className)}>
      <StatusIcon tone={tone} className="rax-toast__glyph" />
      <div className="rax-toast__text">
        <strong>{title}</strong>
        {description && <div className="rax-toast__desc">{description}</div>}
        {action && <Button size="sm" variant="secondary" onClick={action.onClick}>{action.label}</Button>}
      </div>
      <IconButton size="sm" variant="ghost" label={l.dismiss} icon={<X aria-hidden />} onClick={onDismiss} />
    </div>
  );
}

// the timer runs only while the toast is neither hovered nor focused, and resumes with the time that was left
function Timed({ duration, onDismiss, children }: { duration: number; onDismiss: () => void; children: ReactNode }) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const left = useRef(duration);
  const latest = useRef(onDismiss);
  useEffect(() => { latest.current = onDismiss; });
  useEffect(() => {
    if (hover || focus) return;
    const start = Date.now();
    const t = setTimeout(() => latest.current(), left.current);
    return () => { clearTimeout(t); left.current -= Date.now() - start; };
  }, [hover, focus]);
  return (
    // mouse only: a tap fires an emulated mouseenter but no mouseleave until the next tap elsewhere, which would pause the timer for good
    <div onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setHover(false); }}
      onFocus={() => setFocus(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}>
      {children}
    </div>
  );
}

// ponytail: toasts are sticky unless `duration` opts in; no queue limit, add one if stacks get tall.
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
          {toasts.map(({ id, duration, ...t }) => duration != null && t.tone !== "danger"
            ? <Timed key={id} duration={duration} onDismiss={() => dismiss(id)}><Toast {...t} onDismiss={() => dismiss(id)} /></Timed>
            : <Toast key={id} {...t} onDismiss={() => dismiss(id)} />)}
        </div>, document.body)}
    </ToastContext>
  );
}
