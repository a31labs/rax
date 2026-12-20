import type { ComponentProps } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels, useLocale } from "../labels";

export type PaginationProps = { page: number; pageCount: number; onPageChange: (p: number) => void; labels?: LabelsOf<"pagination"> } & Omit<ComponentProps<"nav">, "children">;

/** `page` is 0-based (like DataTable's `manual.page`); the label shows `page + 1`. */
export function Pagination({ page, pageCount, onPageChange, labels, className, ...rest }: PaginationProps) {
  const l = useLabels("pagination", labels);
  const num = new Intl.NumberFormat(useLocale());
  return (
    <nav aria-label={l.label} {...rest} className={cx("rax-pagination", className)}>
      {/* aria-disabled, not disabled: a button that disables itself under the keyboard would drop focus to the page */}
      <Button size="sm" aria-disabled={page <= 0 || undefined} onClick={() => onPageChange(page - 1)}>{l.previous}</Button>
      <span className="rax-pagination__status">{l.pageOf(num.format(page + 1), num.format(Math.max(pageCount, 1)))}</span>
      <Button size="sm" aria-disabled={page >= pageCount - 1 || undefined} onClick={() => onPageChange(page + 1)}>{l.next}</Button>
    </nav>
  );
}
