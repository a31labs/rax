import type { ComponentProps } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";

export type PaginationProps = { page: number; pageCount: number; onPageChange: (p: number) => void } & Omit<ComponentProps<"nav">, "children">;

/** `page` is 0-based (like DataTable's `manual.page`); the label shows `page + 1`. */
export function Pagination({ page, pageCount, onPageChange, className, ...rest }: PaginationProps) {
  return (
    <nav aria-label="Pagination" {...rest} className={cx("rax-pagination", className)}>
      {/* aria-disabled, not disabled: a button that disables itself under the keyboard would drop focus to the page */}
      <Button size="sm" aria-disabled={page <= 0 || undefined} onClick={() => onPageChange(page - 1)}>Previous</Button>
      <span className="rax-pagination__status">{`Page ${page + 1} of ${Math.max(pageCount, 1)}`}</span>
      <Button size="sm" aria-disabled={page >= pageCount - 1 || undefined} onClick={() => onPageChange(page + 1)}>Next</Button>
    </nav>
  );
}
