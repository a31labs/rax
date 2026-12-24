import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { ownText } from "../lib/own-text";
import { useLinkRender } from "../link";

/** `separate` sets each stat apart as its own card instead of cells in one panel. */
export function StatGrid({ separate, className, ...rest }: ComponentProps<"div"> & { separate?: boolean }) {
  return <div role="group" {...rest} className={cx("rax-stats", separate && "rax-stats--separate", className)} />;
}

export type StatLinkProps = { href: string; className: string; "aria-label"?: string; children: ReactNode };

export type StatProps = {
  label: string; value: ReactNode;
  /** A short note beside the value, e.g. "in the next 30 days". */
  hint?: ReactNode;
  /** A decorative icon on a tinted tile, top right. */
  icon?: ReactNode;
  iconTone?: "accent" | "accent-2" | "ok" | "warn" | "danger" | "info" | "neutral";
  /** Colours the value when the figure needs attention (pair it with a word or icon: colour alone is no signal). */
  tone?: "danger" | "warn" | "ok";
  /** `lg`: a larger value for the few figures a page leads with. `sm`: tight, for three figures side by side on a phone. */
  size?: "default" | "sm" | "lg";
  /** The whole stat links to the rows it counts (stretched link on the value). */
  href?: string;
  renderLink?: (p: StatLinkProps) => ReactNode;
} & Omit<ComponentProps<"div">, "children">;

export function Stat({ label, value, hint, icon, iconTone = "accent", tone, size = "default", href, renderLink: renderLinkProp, className, ...rest }: StatProps) {
  const contextLink = useLinkRender();
  const renderLink = renderLinkProp ?? contextLink;
  // The link reads "Open errors: 12" rather than just "12"; a rich value keeps its own text.
  const name = typeof value === "string" || typeof value === "number" ? `${label}: ${value}` : undefined;
  const shown = href != null ? renderLink({ href, className: "rax-stat__link", "aria-label": name, children: value }) : ownText(value);
  return (
    <div {...rest} className={cx("rax-stat", icon != null && "rax-stat--icon", href != null && "rax-stat--linked", size !== "default" && `rax-stat--${size}`, tone && `rax-stat--${tone}`, className)}>
      <div className="rax-stat__label">{label}</div>
      {icon != null && <span className={cx("rax-stat__icon", `rax-stat__icon--${iconTone}`)} aria-hidden>{icon}</span>}
      <div className="rax-stat__value">{shown}{hint != null && <span className="rax-stat__hint">{hint}</span>}</div>
    </div>
  );
}
