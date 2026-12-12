import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";
import { StatusIcon } from "../lib/status-icon";

export type AlertProps = {
  tone?: "info" | "ok" | "warn" | "danger"; title?: string; children: ReactNode;
  /** A trailing control such as a Retry button; wraps under the text on narrow widths. */
  action?: ReactNode;
} & Omit<ComponentProps<"div">, "title" | "children">;

export function Alert({ tone = "info", title, action, className, children, ...rest }: AlertProps) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} {...rest} className={cx("rax-alert", `rax-alert--${tone}`, className)}>
      <StatusIcon tone={tone} className="rax-alert__glyph" />
      <div className="rax-alert__content">
        {title && <strong className="rax-alert__title">{title}</strong>}
        {action == null ? ownText(children) : (
          <div className="rax-alert__row">
            <div className="rax-alert__text">{children}</div>
            <div className="rax-alert__action">{action}</div>
          </div>
        )}
      </div>
    </div>
  );
}
