import { Upload } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Progress } from "../progress";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";
import { useFieldsetDisabled } from "../lib/use-fieldset-disabled";
import { Spinner } from "../spinner";

export type FileRejection = { file: File; reason: "type" | "size" | "count" };
export type FileUpload = { id: string; name: string; progress?: number; error?: string };
const LABELS = { remove: "Remove", tooMany: "Too many files." };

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
  children?: ReactNode; // custom preview, below the target
  /** Form field name: the hidden input mirrors the accepted files so a native submit includes them. */
  name?: string;
  /** Accepted files. Giving `value`, `defaultValue`, `onValueChange` or `name` renders a file list with remove buttons. */
  value?: File[];
  defaultValue?: File[];
  onValueChange?: (files: File[]) => void;
  /** Total files kept in the list; extra files are rejected with reason "count". */
  maxFiles?: number;
  onReject?: (rejections: FileRejection[]) => void;
  invalid?: boolean;
  /** Upload progress rows (your own upload code drives them). */
  uploads?: FileUpload[];
  labels?: Partial<typeof LABELS>;
} & Omit<ComponentProps<"div">, "children" | "onDrop" | "defaultValue">;

const size = (b: number) => (b >= 1e6 ? `${+(b / 1e6).toFixed(1)} MB` : b >= 1e3 ? `${+(b / 1e3).toFixed(1)} KB` : `${b} bytes`);
// Dropped files bypass the picker's accept filter, so check it here too.
const accepts = (f: File, accept?: string) => !accept || accept.split(",").some((a) => {
  const t = a.trim().toLowerCase();
  return t.startsWith(".") ? f.name.toLowerCase().endsWith(t) : t.endsWith("/*") ? f.type.startsWith(t.slice(0, -1)) : f.type === t;
});

export function FileDrop({ onFiles, accept, multiple, maxSize, disabled: disabledProp, loading, label, hint, children, className, ref, name, value, defaultValue, onValueChange, maxFiles, onReject, invalid, uploads, labels: own, ...rest }: FileDropProps) {
  const [root, fsDisabled] = useFieldsetDisabled(ref);
  const disabled = disabledProp || fsDisabled;
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();
  const L = { ...LABELS, ...own };
  const [inner, setInner] = useState<File[]>(defaultValue ?? []);
  const files = value ?? inner;
  const showList = value !== undefined || defaultValue !== undefined || !!onValueChange || !!name;
  const set = (next: File[]) => { if (value === undefined) setInner(next); onValueChange?.(next); };
  // mirror into the native input so form submit carries the files (no DataTransfer in old runtimes/jsdom: skip)
  useEffect(() => {
    if (!name || !input.current || typeof DataTransfer === "undefined") return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    input.current.files = dt.files;
  }, [name, files]);
  const labelId = useId(), hintId = useId(), errId = useId();

  const take = (list: FileList | null) => {
    if (loading) return;
    const picked = [...(list ?? [])].slice(0, multiple ? undefined : 1);
    const errors: string[] = [], ok: File[] = [], rej: FileRejection[] = [];
    const room = !showList || !multiple ? Infinity : (maxFiles ?? Infinity) - files.length;
    for (const f of picked) {
      if (!accepts(f, accept)) { errors.push(`${f.name} is not an accepted file type.`); rej.push({ file: f, reason: "type" }); }
      else if (maxSize !== undefined && f.size > maxSize) { errors.push(`${f.name} is larger than ${size(maxSize)}.`); rej.push({ file: f, reason: "size" }); }
      else if (ok.length >= room) { rej.push({ file: f, reason: "count" }); if (!errors.includes(L.tooMany)) errors.push(L.tooMany); }
      else ok.push(f);
    }
    setError(errors.join(" ") || undefined);
    if (rej.length) onReject?.(rej);
    if (ok.length) { onFiles(ok); if (showList) set(multiple ? [...files, ...ok] : ok); }
  };

  return (
    <div {...rest} ref={root} aria-busy={loading || undefined} data-invalid={invalid || undefined} className={cx("rax-file-drop", over && "rax-file-drop--over", disabled && "rax-file-drop--disabled", className)}
      // always cancel the default, or a file dropped on a disabled or busy zone makes the browser open it and leave the page
      onDragOver={(e) => { e.preventDefault(); if (disabled || loading) { e.dataTransfer.dropEffect = "none"; return; } setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) take(e.dataTransfer.files); }}>
      <button type="button" className="rax-file-drop__target" disabled={disabled} onClick={() => { if (!loading) input.current?.click(); }} aria-labelledby={labelId}
        aria-invalid={invalid || !!error || undefined} aria-describedby={[hint && hintId, error && errId].filter(Boolean).join(" ") || undefined}>
        {loading ? <span className="rax-file-drop__icon"><Spinner /></span> : <Upload aria-hidden className="rax-file-drop__icon" />}
        <span id={labelId} className="rax-file-drop__label">{label ?? (multiple ? "Choose files or drop them here" : "Choose a file or drop it here")}</span>
        {hint && <span id={hintId} className="rax-file-drop__hint">{hint}</span>}
      </button>
      <input ref={input} type="file" hidden name={name} accept={accept} multiple={multiple} disabled={disabled} tabIndex={-1}
        onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      {error && <p id={errId} role="alert" className="rax-file-drop__error"><StatusIcon tone="danger" /><span>{error}</span></p>}
      {showList && files.length > 0 && (
        <ul className="rax-file-drop__list">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="rax-file-drop__item">
              <span className="rax-file-drop__name">{f.name}</span> <span className="rax-file-drop__hint">{size(f.size)}</span>
              <button type="button" disabled={disabled} aria-label={`${L.remove} ${f.name}`} onClick={() => set(files.filter((_, j) => j !== i))}>×</button>
            </li>
          ))}
        </ul>
      )}
      {uploads && uploads.length > 0 && (
        <ul className="rax-file-drop__list">
          {uploads.map((u) => (
            <li key={u.id} className="rax-file-drop__item">
              <Progress value={u.error ? 100 : u.progress ?? null} label={u.name} tone={u.error ? "danger" : "accent"} valueLabel={u.error} />
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
