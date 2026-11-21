import { cloneElement, type ReactElement, useId } from "react";
import { cx } from "../lib/cx";

export type FieldProps = { label: string; hint?: string; error?: string; className?: string; children: ReactElement<Record<string, unknown>> };

export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  const noteId = `${id}-note`;
  return (
    <div className={cx("rax-field", error && "rax-field--error", className)}>
      <label className="rax-label" htmlFor={id}>{label}</label>
      {cloneElement(children, { id, "aria-describedby": note ? noteId : undefined, "aria-invalid": error ? true : undefined })}
      {note && <p id={noteId} className="rax-hint">{note}</p>}
    </div>
  );
}
