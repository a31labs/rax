import { ChevronDown } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { cx } from "../lib/cx";

export type PanelIconTone = "accent" | "accent-2" | "ok" | "warn" | "danger" | "info" | "neutral";
export type PanelProps = {
  title?: string; description?: string; actions?: ReactNode; footer?: ReactNode; flush?: boolean;
  /** A decorative icon before the title, drawn plain in the tone colour. */
  icon?: ReactNode;
  /** Colour of the icon. Default `accent`. */
  iconTone?: PanelIconTone;
  /** A status marker after the title, e.g. `<Badge tone="accent">On</Badge>`. */
  badge?: ReactNode;
  /** The head becomes a toggle that shows or hides body, footer and actions (the content stays mounted). Needs `title`. */
  collapsible?: boolean;
  /** Collapsible only: the open state (controlled); `defaultOpen` (default false) when uncontrolled. */
  open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
  /** Disables the controls in body, actions and footer (a disabled fieldset); the collapse toggle keeps working. */
  disabled?: boolean;
} & ComponentProps<"section">;

export function Panel({ title, description, actions, footer, flush, icon, iconTone = "accent", badge, collapsible, open: openProp, defaultOpen = false,
  onOpenChange, disabled, children, className, ...rest }: PanelProps) {
  const id = useId();
  const titleId = `${id}-title`, bodyId = `${id}-body`, descId = `${id}-desc`;
  const [inner, setInner] = useState(defaultOpen);
  const toggleable = collapsible && !!title;
  const open = !toggleable || (openProp ?? inner);
  const toggle = () => {
    if (openProp === undefined) setInner(!open);
    onOpenChange?.(!open);
  };
  // a fieldset only once `disabled` is passed (true or false), so flipping it never remounts the content
  const wrap = (node: ReactNode) => (disabled == null ? node : <fieldset disabled={disabled} className="rax-panel__fieldset">{node}</fieldset>);
  const titleText = title && <span id={titleId}>{title}</span>;
  return (
    <section aria-labelledby={title ? titleId : undefined} {...rest}
      className={cx("rax-panel", toggleable && "rax-panel--collapsible", !open && "rax-panel--closed", className)}>
      {(title || description || actions) && (
        <header className="rax-panel__head">
          <div className={cx("rax-panel__heading", icon != null && "rax-panel__heading--icon")}>
            {(title || icon != null) && (
              <div className="rax-panel__title-row">
                {icon != null && <span className={cx("rax-panel__icon", `rax-panel__icon--${iconTone}`)} aria-hidden>{icon}</span>}
                {title && (
                  <h2 className="rax-panel__title">
                    {toggleable ? (
                      <button type="button" className="rax-panel__toggle" aria-expanded={open} aria-controls={bodyId}
                        aria-describedby={description ? descId : undefined} onClick={toggle}>{titleText}</button>
                    ) : titleText}
                  </h2>
                )}
                {badge}
              </div>
            )}
            {description && <p id={descId} className="rax-panel__desc">{description}</p>}
          </div>
          {actions && open && <div className="rax-panel__actions">{wrap(actions)}</div>}
          {toggleable && <ChevronDown aria-hidden className="rax-panel__chevron" />}
        </header>
      )}
      <div id={toggleable ? bodyId : undefined} hidden={!open} className={cx("rax-panel__body", flush && "rax-panel__body--flush")}>{wrap(children)}</div>
      {footer && <footer hidden={!open} className="rax-panel__foot">{wrap(footer)}</footer>}
    </section>
  );
}
