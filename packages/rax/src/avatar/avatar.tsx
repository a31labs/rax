import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type AvatarProps = { name: string } & Omit<ComponentProps<"span">, "children">;

const initials = (name: string) => name.trim().split(/\s+/).filter(Boolean).map(w => Array.from(w)[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toUpperCase();

export function Avatar({ name, className, ...rest }: AvatarProps) {
  return <span translate="no" {...rest} role="img" aria-label={name} className={cx("rax-avatar", className)}>{initials(name)}</span>;
}
