import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";
import { StatusIcon } from "../lib/status-icon";

export type AlertProps = { tone?: "info" | "ok" | "warn" | "danger"; title?: string; children: ReactNode } & Omit<ComponentProps<"div">, "title" | "children">;

export function Alert({ tone = "info", title, className, children, ...rest }: AlertProps) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} {...rest} className={cx("rax-alert", `rax-alert--${tone}`, className)}>
      <StatusIcon tone={tone} className="rax-alert__glyph" />
      <div>
        {title && <strong className="rax-alert__title">{title}</strong>}
        {ownText(children)}
      </div>
    </div>
  );
}
