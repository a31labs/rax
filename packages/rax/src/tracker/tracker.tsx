import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type TrackerTone = "ok" | "warn" | "danger" | "info" | "idle";
export type TrackerItem = { key: string; tone: TrackerTone; label: string };

export type TrackerProps = {
  items: TrackerItem[];
  /** The whole row's summary for screen readers, e.g. "API: last 50 checks, 2 down". Required: the colours carry no text. */
  label: string;
  /** Pads on the left with empty segments up to this many, so rows of different lengths line up. */
  slots?: number;
  /** Segment height in px (default 24). */
  height?: number;
  /** Makes each segment a button (named by its `label`) that reports the item. */
  onSelect?: (item: TrackerItem) => void;
} & Omit<ComponentProps<"div">, "children">;

/**
 * A row of equal segments, one per check, run or day, oldest left: uptime and heartbeat bars,
 * CI runs, SLA days. Each segment carries its `label` as a tooltip (and as the button name with
 * `onSelect`); the row has a text summary, so colour is never the only carrier.
 */
export function Tracker({ items, label, slots, height = 24, onSelect, className, style, ...rest }: TrackerProps) {
  const shown = slots ? items.slice(-slots) : items;
  const pad = slots ? Math.max(0, slots - shown.length) : 0;
  return (
    <div
      role={onSelect ? "group" : "img"}
      aria-label={label}
      {...rest}
      className={cx("rax-tracker", className)}
      style={{ ...style, "--rax-tracker-h": `${height}px`, "--rax-tracker-n": pad + shown.length } as ComponentProps<"div">["style"]}
    >
      {Array.from({ length: pad }, (_, i) => (
        <span key={`pad-${i}`} className="rax-tracker__seg rax-tracker__seg--empty" />
      ))}
      {shown.map((it) =>
        onSelect ? (
          <button key={it.key} type="button" className={cx("rax-tracker__seg", `rax-tracker__seg--${it.tone}`)} title={it.label} aria-label={it.label} onClick={() => onSelect(it)} />
        ) : (
          <span key={it.key} className={cx("rax-tracker__seg", `rax-tracker__seg--${it.tone}`)} title={it.label} />
        ),
      )}
    </div>
  );
}
