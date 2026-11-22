import { type ComponentProps, type ReactNode, useId } from "react";
import { cx } from "../lib/cx";

export type PanelIconTone = "accent" | "accent-2" | "ok" | "warn" | "danger" | "neutral";
export type PanelProps = {
  title?: string; description?: string; actions?: ReactNode; footer?: ReactNode; flush?: boolean;
  /** A decorative icon before the title, drawn plain in the tone colour. */
  icon?: ReactNode;
  /** Colour of the icon. Default `accent`. */
  iconTone?: PanelIconTone;
} & ComponentProps<"section">;

export function Panel({ title, description, actions, footer, flush, icon, iconTone = "accent", children, className, ...rest }: PanelProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={title ? titleId : undefined} {...rest} className={cx("rax-panel", className)}>
      {(title || description || actions) && (
        <header className="rax-panel__head">
          <div className="rax-panel__lead">
            {icon != null && <span className={cx("rax-panel__icon", `rax-panel__icon--${iconTone}`)} aria-hidden>{icon}</span>}
            <div className="rax-panel__heading">
              {title && <h2 id={titleId} className="rax-panel__title">{title}</h2>}
              {description && <p className="rax-panel__desc">{description}</p>}
            </div>
          </div>
          {actions && <div className="rax-panel__actions">{actions}</div>}
        </header>
      )}
      <div className={cx("rax-panel__body", flush && "rax-panel__body--flush")}>{children}</div>
      {footer && <footer className="rax-panel__foot">{footer}</footer>}
    </section>
  );
}
