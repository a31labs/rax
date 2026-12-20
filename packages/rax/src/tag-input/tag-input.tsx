import { X } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";

/** `className` goes to the outlined box; `ref`, `id`, `aria-*` and other native input props go to the text input, so it works inside Field. */
export type TagInputProps = {
  value: string[];
  onValueChange: (v: string[]) => void;
  max?: number;
  validate?: (tag: string) => string | undefined;
  suggestions?: string[];
  mono?: boolean;
} & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "list" | "max">;

export function TagInput({ value, onValueChange, max, validate, suggestions, mono, className, onKeyDown, onBlur, name, required, ...rest }: TagInputProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const errId = useId(), listId = useId();
  const off = rest.disabled || rest.readOnly;

  /** Adds each candidate; returns the text left in the field (the first rejected one, or ""). */
  const commit = (parts: string[]) => {
    const next = [...value];
    for (const raw of parts) {
      const tag = raw.trim();
      if (!tag || next.some((t) => t.toLowerCase() === tag.toLowerCase())) continue;
      const err = max !== undefined && next.length >= max ? `Up to ${max} ${max === 1 ? "tag" : "tags"}` : validate?.(tag);
      if (err) { setError(err); if (next.length !== value.length) onValueChange(next); return raw; }
      next.push(tag);
    }
    setError(undefined);
    if (next.length !== value.length) onValueChange(next);
    return "";
  };

  const described = [rest["aria-describedby"], error && errId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("rax-tags", mono && "rax-tags--mono", off && "rax-tags--off", className)}>
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- mouse-only shortcut focusing the input, which is keyboard reachable */}
      <div className="rax-tags__box" onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); e.currentTarget.querySelector("input")?.focus(); } }}>
        {value.map((t) => (
          <span key={t} className="rax-tags__chip" translate="no">
            {t}
            {!off && (
              // the button is gone after the click, so focus moves to the text field instead of falling back to the page
              <button type="button" className="rax-tags__remove" aria-label={`Remove ${t}`} onClick={(e) => { e.currentTarget.closest(".rax-tags__box")?.querySelector("input")?.focus(); onValueChange(value.filter((x) => x !== t)); }}>
                <X aria-hidden />
              </button>
            )}
          </span>
        ))}
        {/* the text field holds only the pending text: it is required while there are no tags, and the tags post below */}
        <input {...rest} required={required && !value.length} value={text} list={suggestions ? listId : undefined} className="rax-tags__input"
          aria-invalid={error ? true : rest["aria-invalid"]} aria-describedby={described}
          onChange={(e) => {
            const parts = e.target.value.split(",");
            setError(undefined);
            setText(parts.length > 1 ? commit(parts.slice(0, -1)) || parts.at(-1)! : e.target.value);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.key === "Enter" && text.trim()) { e.preventDefault(); setText(commit([text])); }
            else if (e.key === "Backspace" && !text && value.length && !off) onValueChange(value.slice(0, -1));
          }}
          onBlur={(e) => { onBlur?.(e); if (text) setText(commit([text])); }} />
      </div>
      {suggestions && <datalist id={listId}>{suggestions.filter((s) => !value.includes(s)).map((s) => <option key={s} value={s} />)}</datalist>}
      {name && value.map((t) => <input key={t} type="hidden" name={name} value={t} form={rest.form} />)}
      {error && <p id={errId} className="rax-tags__error"><StatusIcon tone="danger" /><span>{error}</span></p>}
    </div>
  );
}
