import { Accordion as A } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type AccordionProps = {
  items: { value: string; title: ReactNode; content: ReactNode; attrs?: Record<`data-${string}`, string> }[];
  value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; multiple?: boolean; className?: string;
} & Omit<ComponentProps<typeof A.Root>, "value" | "defaultValue" | "onValueChange" | "multiple" | "className" | "children">;

export function Accordion({ items, onValueChange, className, ...rest }: AccordionProps) {
  return (
    <A.Root {...rest} onValueChange={onValueChange && ((v) => onValueChange(v as string[]))} className={cx("rax-accordion", className)}>
      {items.map((i) => (
        <A.Item key={i.value} value={i.value} {...i.attrs} className="rax-accordion__item">
          <A.Header className="rax-accordion__header">
            <A.Trigger className="rax-accordion__trigger">
              <span>{i.title}</span><ChevronDown aria-hidden className="rax-accordion__chevron" />
            </A.Trigger>
          </A.Header>
          {/* ponytail: no open/close animation; Base UI animates height, which DESIGN.md forbids */}
          <A.Panel className="rax-accordion__panel">{i.content}</A.Panel>
        </A.Item>
      ))}
    </A.Root>
  );
}
