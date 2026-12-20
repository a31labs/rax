import { type ComponentProps, type FormEvent, type ReactNode, useState } from "react";
import { flushSync } from "react-dom";
import { FormErrorsContext } from "../field/field";

// Standard Schema v1 (zod, valibot, arktype), typed inline so no schema library is imported.
type Issue = { readonly message: string; readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] };
type Result<T> = { readonly value: T; readonly issues?: undefined } | { readonly issues: readonly Issue[] };
export interface StandardSchema<T = unknown> {
  readonly "~standard": { validate(value: unknown): Result<T> | Promise<Result<T>> };
}

export type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>;

export type FormProps<T = FormValues> = Omit<ComponentProps<"form">, "onSubmit"> & {
  schema?: StandardSchema<T>;
  /** Gets the (validated) values. May be async: the form is `submitting` and its fieldset disabled until it settles. */
  onSubmit: (values: T, event: FormEvent<HTMLFormElement>) => unknown;
  /** Server errors by field name, merged over validation errors; shown by `<Field name>`. */
  errors?: Record<string, ReactNode>;
};

const key = (issue: Issue) => (issue.path ?? []).map((s) => String(typeof s === "object" ? s.key : s)).join(".");

/** A native form that validates with an optional Standard Schema and hands errors to `<Field name>` by name. */
export function Form<T = FormValues>({ schema, onSubmit, errors, children, ...rest }: FormProps<T>) {
  const [issues, setIssues] = useState<Record<string, ReactNode>>({});
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget;
    const values: FormValues = {};
    for (const [k, v] of new FormData(form)) {
      const prev = values[k];
      values[k] = prev === undefined ? v : Array.isArray(prev) ? [...prev, v] : [prev, v];
    }
    let out = values as T;
    if (schema) {
      const r = await schema["~standard"].validate(values);
      if (r.issues) {
        const next: Record<string, ReactNode> = {};
        for (const i of r.issues) next[key(i)] ??= i.message;
        flushSync(() => setIssues(next));
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        return;
      }
      out = r.value;
    }
    setIssues({});
    setSubmitting(true);
    try { await onSubmit(out, e); } finally { setSubmitting(false); }
  }

  return (
    <form noValidate {...rest} onSubmit={submit} aria-busy={submitting || undefined}>
      <FormErrorsContext value={{ ...issues, ...errors }}>
        <fieldset disabled={submitting} className="rax-form-body">{children}</fieldset>
      </FormErrorsContext>
    </form>
  );
}
