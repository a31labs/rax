import { Upload } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";
import { useFieldsetDisabled } from "../lib/use-fieldset-disabled";
import { Spinner } from "../spinner";
import { type LabelsOf, useLabels } from "../labels";

export type FileDropProps = {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  /** Bytes. Larger files are rejected with an inline error. */
  maxSize?: number;
  disabled?: boolean;
  /** Busy (e.g. uploading): spinner after 100ms, `aria-busy`, new files are ignored. */
  loading?: boolean;
  label?: string;
  hint?: string;
  labels?: LabelsOf<"fileDrop">;
  children?: ReactNode; // custom preview, below the target
} & Omit<ComponentProps<"div">, "children" | "onDrop">;

const size = (b: number) => (b >= 1e6 ? `${+(b / 1e6).toFixed(1)} MB` : b >= 1e3 ? `${+(b / 1e3).toFixed(1)} KB` : `${b} bytes`);
// Dropped files bypass the picker's accept filter, so check it here too.
const accepts = (f: File, accept?: string) => !accept || accept.split(",").some((a) => {
  const t = a.trim().toLowerCase();
  return t.startsWith(".") ? f.name.toLowerCase().endsWith(t) : t.endsWith("/*") ? f.type.startsWith(t.slice(0, -1)) : f.type === t;
});

export function FileDrop({ onFiles, accept, multiple, maxSize, disabled: disabledProp, loading, label, hint, labels, children, className, ref, ...rest }: FileDropProps) {
  const l = useLabels("fileDrop", labels);
  const [root, fsDisabled] = useFieldsetDisabled(ref);
  const disabled = disabledProp || fsDisabled;
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();
  const labelId = useId(), hintId = useId(), errId = useId();

  const take = (list: FileList | null) => {
    if (loading) return;
    const files = [...(list ?? [])].slice(0, multiple ? undefined : 1);
    const errors: string[] = [], ok: File[] = [];
    for (const f of files) {
      if (!accepts(f, accept)) errors.push(l.notAccepted(f.name));
      else if (maxSize !== undefined && f.size > maxSize) errors.push(l.tooLarge(f.name, size(maxSize)));
      else ok.push(f);
    }
    setError(errors.join(" ") || undefined);
    if (ok.length) onFiles(ok);
  };

  return (
    <div {...rest} ref={root} aria-busy={loading || undefined} className={cx("rax-file-drop", over && "rax-file-drop--over", disabled && "rax-file-drop--disabled", className)}
      // always cancel the default, or a file dropped on a disabled or busy zone makes the browser open it and leave the page
      onDragOver={(e) => { e.preventDefault(); if (disabled || loading) { e.dataTransfer.dropEffect = "none"; return; } setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) take(e.dataTransfer.files); }}>
      <button type="button" className="rax-file-drop__target" disabled={disabled} onClick={() => { if (!loading) input.current?.click(); }} aria-labelledby={labelId}
        aria-describedby={[hint && hintId, error && errId].filter(Boolean).join(" ") || undefined}>
        {loading ? <span className="rax-file-drop__icon"><Spinner /></span> : <Upload aria-hidden className="rax-file-drop__icon" />}
        <span id={labelId} className="rax-file-drop__label">{label ?? (multiple ? l.chooseMultiple : l.chooseOne)}</span>
        {hint && <span id={hintId} className="rax-file-drop__hint">{hint}</span>}
      </button>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} disabled={disabled} tabIndex={-1}
        onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      {error && <p id={errId} role="alert" className="rax-file-drop__error"><StatusIcon tone="danger" /><span>{error}</span></p>}
      {children}
    </div>
  );
}
