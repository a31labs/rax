import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type KeyValueListProps = { items: { key: string; value: ReactNode; mono?: boolean }[] } & Omit<ComponentProps<"dl">, "children">;

export function KeyValueList({ items, className, ...rest }: KeyValueListProps) {
  return (
    <dl {...rest} className={cx("rax-kv", className)}>
      {items.map((it) => (
        <div key={it.key} className="rax-kv__row">
          <dt>{it.key}</dt>
          <dd className={it.mono ? "rax-kv__mono" : undefined}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
