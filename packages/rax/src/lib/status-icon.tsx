import { Circle, CircleCheck, Info, OctagonMinus, TriangleAlert } from "lucide-react";
import { cx } from "./cx";

export type StatusTone = "ok" | "warn" | "danger" | "info" | "idle";
const ICONS = { ok: CircleCheck, warn: TriangleAlert, danger: OctagonMinus, info: Info, idle: Circle };

/**
 * The status glyph: the shape carries the status next to the colour. Decorative; the word beside it names the status.
 * styles.css fills the outer shape and knocks the mark out of it (see status-icon.css); idle stays an empty ring.
 */
export function StatusIcon({ tone, className }: { tone: StatusTone; className?: string }) {
  const Icon = ICONS[tone];
  return <Icon aria-hidden className={cx("rax-status-icon", `rax-status-icon--${tone}`, className)} strokeWidth={2} />;
}
