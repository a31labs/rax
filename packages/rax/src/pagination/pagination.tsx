import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Button } from "../button";
import { cx } from "../lib/cx";

export type PaginationLabels = { previous: string; next: string; page: (page: number, pageCount?: number) => string; showing: (from: string, to: string, total: string) => string };
const LABELS: PaginationLabels = {
  previous: "Previous", next: "Next",
  page: (p, count) => (count == null ? `Page ${p}` : `Page ${p} of ${count}`),
  showing: (from, to, total) => `Showing ${from}–${to} of ${total}`,
};

export type PaginationLinkProps = { className: string; children: ReactNode; "aria-label"?: string };

export type PaginationProps = {
  page: number; onPageChange: (p: number) => void;
  /** Omit with `hasMore` for an unknown total: only Previous and Next, no page count. */
  pageCount?: number;
  /** Unknown-total mode: whether a page after this one exists. */
  hasMore?: boolean;
  /** With `pageSize`, adds "Showing 51–100 of 340". */
  totalItems?: number; pageSize?: number;
  /** Renders Previous and Next as real links (e.g. a router's Link); `page` is the 0-based target. A control that cannot move stays a disabled button. */
  renderLink?: (page: number, props: PaginationLinkProps) => ReactElement;
  locale?: string;
  labels?: Partial<PaginationLabels>;
} & Omit<ComponentProps<"nav">, "children">;

/** `page` is 0-based (like DataTable's `manual.page`); the label shows `page + 1`. */
export function Pagination({ page, pageCount, onPageChange, hasMore, totalItems, pageSize, renderLink, locale, labels, className, ...rest }: PaginationProps) {
  const t = { ...LABELS, ...labels };
  const unknown = pageCount == null;
  const first = page <= 0, last = unknown ? !hasMore : page >= pageCount - 1;
  const nf = new Intl.NumberFormat(locale);
  const control = (target: number, text: string, off: boolean) => {
    if (renderLink && !off) return renderLink(target, { className: "rax-btn rax-btn--secondary rax-btn--sm", children: text });
    // aria-disabled, not disabled: a button that disables itself under the keyboard would drop focus to the page
    return <Button size="sm" aria-disabled={off || undefined} onClick={() => onPageChange(target)}>{text}</Button>;
  };
  const from = page * (pageSize ?? 0) + 1;
  return (
    <nav aria-label="Pagination" {...rest} className={cx("rax-pagination", className)}>
      {totalItems != null && pageSize != null && totalItems > 0 && (
        <span className="rax-pagination__status">{t.showing(nf.format(from), nf.format(Math.min(from + pageSize - 1, totalItems)), nf.format(totalItems))}</span>
      )}
      {control(page - 1, t.previous, first)}
      <span className="rax-pagination__status">{t.page(page + 1, unknown ? undefined : Math.max(pageCount, 1))}</span>
      {control(page + 1, t.next, last)}
    </nav>
  );
}
