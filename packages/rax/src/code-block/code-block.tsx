import { type ComponentProps, type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";

export type CodeBlockProps = {
  code: string;
  title?: ReactNode;
  language?: string;
  wrap?: boolean;
  labels?: LabelsOf<"codeBlock">;
} & Omit<ComponentProps<"div">, "children" | "title">;

export function CodeBlock({ code, title, language, wrap, labels, className, ...rest }: CodeBlockProps) {
  const l = useLabels("codeBlock", labels);
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (e: MouseEvent) => {
    e.stopPropagation(); // works inside clickable rows
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      const sel = window.getSelection();
      if (codeRef.current && sel) { sel.selectAllChildren(codeRef.current); }
    }
  };
  const button = <Button size="sm" variant="ghost" className="rax-code__copy" onClick={copy}>{copied ? l.copied : l.copy}</Button>;
  return (
    <div {...rest} data-language={language} className={cx("rax-code", wrap && "rax-code--wrap", className)}>
      {title != null && <div className="rax-code__head"><span className="rax-code__title">{title}</span>{button}</div>}
      {title == null && button}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard focusable (WCAG 2.1.1) */}
      <pre className="rax-code__pre" tabIndex={0} translate="no"><code ref={codeRef}>{code}</code></pre>
    </div>
  );
}
