import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";

export type StepsProps = {
  items: { label: ReactNode; description?: ReactNode; status: "done" | "current" | "todo" }[];
  orientation?: "horizontal" | "vertical";
} & ComponentProps<"ol">;

const said = { done: "completed", current: "current", todo: "" };

export function Steps({ items, orientation = "horizontal", className, ...rest }: StepsProps) {
  return (
    <ol {...rest} className={cx("rax-steps", `rax-steps--${orientation}`, className)}>
      {items.map((s, i) => (
        <li key={i} className={cx("rax-steps__item", `rax-steps__item--${s.status}`)} aria-current={s.status === "current" ? "step" : undefined}>
          <span className="rax-steps__marker" aria-hidden>{s.status === "done" ? <Check /> : i + 1}</span>
          <div className="rax-steps__text">
            <span className="rax-steps__label">{ownText(s.label)}{said[s.status] && <span className="rax-steps__sr">{` (${said[s.status]})`}</span>}</span>
            {s.description && <div className="rax-steps__desc">{s.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
