import { Info } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type AlertProps = { tone?: "info" | "ok" | "warn" | "danger"; title?: string; children: ReactNode } & Omit<ComponentProps<"div">, "title" | "children">;

export function Alert({ tone = "info", title, className, children, ...rest }: AlertProps) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} {...rest} className={cx("rax-alert", `rax-alert--${tone}`, className)}>
      {tone === "info" ? <Info className="rax-alert__icon" aria-hidden /> : <span className="rax-alert__glyph" aria-hidden />}
      <div>
        {title && <strong className="rax-alert__title">{title}</strong>}
        {children}
      </div>
    </div>
  );
}
