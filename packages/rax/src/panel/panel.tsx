import { type ComponentProps, type ReactNode, useId } from "react";
import { cx } from "../lib/cx";

export type PanelProps = { title?: string; description?: string; actions?: ReactNode; footer?: ReactNode; flush?: boolean } & ComponentProps<"section">;

export function Panel({ title, description, actions, footer, flush, children, className, ...rest }: PanelProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={title ? titleId : undefined} {...rest} className={cx("rax-panel", className)}>
      {(title || description || actions) && (
        <header className="rax-panel__head">
          <div className="rax-panel__heading">
            {title && <h2 id={titleId} className="rax-panel__title">{title}</h2>}
            {description && <p className="rax-panel__desc">{description}</p>}
          </div>
          {actions && <div className="rax-panel__actions">{actions}</div>}
        </header>
      )}
      <div className={cx("rax-panel__body", flush && "rax-panel__body--flush")}>{children}</div>
      {footer && <footer className="rax-panel__foot">{footer}</footer>}
    </section>
  );
}
