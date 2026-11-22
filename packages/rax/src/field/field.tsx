import { cloneElement, type ReactElement, type Ref, useId } from "react";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";

export type FieldProps = { label: string; hint?: string; error?: string; className?: string; ref?: Ref<HTMLDivElement>; children: ReactElement<Record<string, unknown>> };

export function Field({ label, hint, error, className, ref, children }: FieldProps) {
  const gen = useId();
  const id = (children.props.id as string | undefined) ?? gen;
  const note = error ?? hint;
  const noteId = `${id}-note`;
  const described = [children.props["aria-describedby"], note ? noteId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div ref={ref} className={cx("rax-field", error && "rax-field--error", className)}>
      <label className="rax-label" htmlFor={id}>{label}</label>
      {cloneElement(children, { id, "aria-describedby": described, ...(error ? { "aria-invalid": true } : {}) })}
      {note && <p id={noteId} className="rax-hint">{error && <StatusIcon tone="danger" />}{note}</p>}
    </div>
  );
}
