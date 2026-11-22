import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { StatusIcon } from "../lib/status-icon";

export type TimelineProps = {
  items: { id: string; title: ReactNode; time?: ReactNode; description?: ReactNode; icon?: ReactNode; tone?: "neutral" | "accent" | "accent-2" | "ok" | "warn" | "danger" | "info" }[];
} & ComponentProps<"ol">;

export function Timeline({ items, className, ...rest }: TimelineProps) {
  return (
    <ol {...rest} className={cx("rax-timeline", className)}>
      {items.map(({ id, title, time, description, icon, tone = "neutral" }) => (
        <li key={id} className={cx("rax-timeline__item", `rax-timeline__item--${tone}`)}>
          <span className={cx("rax-timeline__marker", icon != null && "rax-timeline__marker--icon")} aria-hidden>
            {icon ?? (tone === "ok" || tone === "warn" || tone === "danger" || tone === "info" ? <StatusIcon tone={tone} className="rax-timeline__glyph" /> : <span className="rax-timeline__dot" />)}
          </span>
          <div className="rax-timeline__body">
            <div className="rax-timeline__head">
              <span className="rax-timeline__title">{title}</span>
              {time && <span className="rax-timeline__time">{time}</span>}
            </div>
            {description && <div className="rax-timeline__desc">{description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
