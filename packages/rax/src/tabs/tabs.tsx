import { Tabs as T } from "@base-ui/react/tabs";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type ItemAttrs = Record<`data-${string}`, string>;
export type TabsProps = {
  value: string; onValueChange: (v: string) => void;
  items: { value: string; label: string; attrs?: ItemAttrs }[]; children?: ReactNode; className?: string;
} & Omit<ComponentProps<typeof T.Root>, "value" | "onValueChange" | "className" | "children">;

export function Tabs({ value, onValueChange, items, children, className, ...rest }: TabsProps) {
  return (
    <T.Root {...rest} value={value} onValueChange={(v) => onValueChange(v as string)} className={cx("rax-tabs", className)}>
      <T.List activateOnFocus className="rax-tabs__list">
        {items.map((i) => <T.Tab key={i.value} value={i.value} {...i.attrs} className="rax-tab"><span data-label={i.label}>{i.label}</span></T.Tab>)}
      </T.List>
      {children}
    </T.Root>
  );
}

export function TabPanel({ value, className, ...rest }: { value: string } & Omit<React.ComponentProps<typeof T.Panel>, "value" | "className"> & { className?: string }) {
  return <T.Panel {...rest} value={value} className={cx("rax-tabs__panel", className)} />;
}
