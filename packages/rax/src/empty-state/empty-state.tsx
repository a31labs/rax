import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type EmptyStateProps = { title: string; description?: ReactNode; action?: ReactNode } & Omit<ComponentProps<"div">, "title" | "children">;

export function EmptyState({ title, description, action, className, ...rest }: EmptyStateProps) {
  return (
    <div {...rest} className={cx("rax-empty", className)}>
      <p className="rax-empty__title">{title}</p>
      {description && <p className="rax-empty__desc">{description}</p>}
      {action && <div className="rax-empty__action">{action}</div>}
    </div>
  );
}
