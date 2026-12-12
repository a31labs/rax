import { cloneElement, type ComponentProps, type ReactElement, type ReactNode, type Ref, useId } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";
import { StatusIcon } from "../lib/status-icon";

export type FieldProps = { label: string; hint?: string; error?: string; className?: string; ref?: Ref<HTMLDivElement>; children: ReactElement<Record<string, unknown>> };

export function Field({ label, hint, error, className, ref, children }: FieldProps) {
  const gen = useId();
  const id = (children.props.id as string | undefined) ?? gen;
  const note = error || hint;
  const noteId = `${id}-note`;
  const described = [children.props["aria-describedby"], note ? noteId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div ref={ref} className={cx("rax-field", error && "rax-field--error", className)}>
      <label className="rax-label" htmlFor={id}>{label}</label>
      {cloneElement(children, { id, "aria-describedby": described, ...(error ? { "aria-invalid": true } : {}) })}
      {note && <p id={noteId} className="rax-hint">{error && <StatusIcon tone="danger" />}<span>{note}</span></p>}
    </div>
  );
}

export type FieldGroupProps = { label: string; hint?: string; error?: string; children: ReactNode } & Omit<ComponentProps<"fieldset">, "children">;

/** Field for a set of controls without one input (checkbox list, TileGroup, rows of inputs): a fieldset named by its legend. */
export function FieldGroup({ label, hint, error, className, children, "aria-describedby": describedBy, ...rest }: FieldGroupProps) {
  const noteId = useId();
  const note = error || hint;
  const described = [describedBy, note ? noteId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset {...rest} aria-describedby={described} aria-invalid={error ? true : rest["aria-invalid"]} className={cx("rax-field", "rax-field-group", error && "rax-field--error", className)}>
      <legend className="rax-label">{label}</legend>
      {children}
      {note && <p id={noteId} className="rax-hint">{error && <StatusIcon tone="danger" />}<span>{note}</span></p>}
    </fieldset>
  );
}

export type FieldErrorProps = ComponentProps<"p">;

/** The error line on its own (danger glyph + text), for errors under rows of controls. Renders nothing without children. */
export function FieldError({ className, children, ...rest }: FieldErrorProps) {
  if (children == null || children === false || children === "") return null;
  return <p {...rest} className={cx("rax-hint", "rax-field-error", className)}><StatusIcon tone="danger" />{ownText(children)}</p>;
}
