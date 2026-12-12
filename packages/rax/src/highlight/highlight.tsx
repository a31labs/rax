import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type HighlightProps = {
  /** Term or terms to mark, matched case-insensitively. Empty marks nothing. */
  query: string | string[];
  children: string;
} & Omit<ComponentProps<"span">, "children">;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function Highlight({ query, children, className, ...rest }: HighlightProps) {
  // longest first, so "api gateway" wins over "api" where both match
  const terms = (Array.isArray(query) ? query : [query]).map((t) => t.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  // a capturing split puts the matches at the odd indices
  const parts = terms.length ? children.split(new RegExp(`(${terms.map(escape).join("|")})`, "gi")) : [children];
  return (
    <span {...rest} className={cx("rax-highlight", className)}>
      {parts.map((p, i) => (i % 2 ? <mark key={i} className="rax-highlight__mark">{p}</mark> : <span key={i}>{p}</span>))}
    </span>
  );
}
