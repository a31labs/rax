import { cloneElement, createContext, type ComponentProps, type ReactElement, type ReactNode, type Ref, use, useId } from "react";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";
import { ownText } from "../lib/own-text";
import { StatusIcon } from "../lib/status-icon";

/** Errors by field name, provided by Form; a `<Field name>` picks its own. */
export const FormErrorsContext = createContext<Record<string, ReactNode>>({});


export type FieldProps = {
  label: string; hint?: string; error?: string; className?: string; ref?: Ref<HTMLDivElement>; children: ReactElement<Record<string, unknown>>;
  /** Help text that stays visible next to an error; the control is described by it. */
  description?: string;
  /** Matches an error from Form by name, and is passed to the control. */
  name?: string;
  /** Marks the control required and shows an asterisk. */
  required?: boolean;
  /** Shows "Optional" after the label. */
  optional?: boolean;
  /** Visually hides the label; the control stays labelled. */
  hideLabel?: boolean;
  orientation?: "vertical" | "horizontal";
  labels?: LabelsOf<"field">;
};

export function Field({ label, hint, error: errorProp, className, ref, children, description, name, required, optional, hideLabel, orientation, labels }: FieldProps) {
  const t = useLabels("field", labels);
  const formErrors = use(FormErrorsContext);
  const raw = errorProp ?? (name ? formErrors[name] : undefined);
  const error = typeof raw === "string" ? raw : undefined;
  const gen = useId();
  const id = (children.props.id as string | undefined) ?? gen;
  const note = error || hint;
  const noteId = `${id}-note`;
  const descId = `${id}-desc`;
  const described = [children.props["aria-describedby"], description ? descId : undefined, note ? noteId : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div ref={ref} className={cx("rax-field", error && "rax-field--error", orientation === "horizontal" && "rax-field--horizontal", className)}>
      <label className={cx("rax-label", hideLabel && "rax-sr-only")} htmlFor={id}>
        {label}
        {required && <span aria-hidden="true" className="rax-field-required"> *</span>}
        {optional && !required && <span className="rax-field-optional"> ({t.optional})</span>}
      </label>
      {description && <p id={descId} className="rax-hint rax-field-description">{description}</p>}
      {cloneElement(children, { id, "aria-describedby": described, ...(name && children.props.name === undefined ? { name } : {}), ...(required ? { required: true } : {}), ...(error ? { "aria-invalid": true } : {}) })}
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
