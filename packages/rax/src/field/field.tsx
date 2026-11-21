import { cloneElement, type ReactElement, useId } from "react";
import { cx } from "../lib/cx";

export type FieldProps = { label: string; hint?: string; error?: string; className?: string; children: ReactElement<Record<string, unknown>> };

export function Field({ label, hint, error, className, children }: FieldProps) {
  const gen = useId();
  const id = (children.props.id as string | undefined) ?? gen;
  const note = error ?? hint;
  const noteId = `${id}-note`;
  const described = [children.props["aria-describedby"], note ? noteId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("rax-field", error && "rax-field--error", className)}>
      <label className="rax-label" htmlFor={id}>{label}</label>
      {cloneElement(children, { id, "aria-describedby": described, ...(error ? { "aria-invalid": true } : {}) })}
      {note && <p id={noteId} className="rax-hint">{note}</p>}
    </div>
  );
}
