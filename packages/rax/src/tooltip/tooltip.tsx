import { Tooltip as T } from "@base-ui/react/tooltip";
import type { ReactElement, Ref } from "react";
import { cx } from "../lib/cx";

export type TooltipProps = { content: string; children: ReactElement; defaultOpen?: boolean; container?: HTMLElement | null; className?: string; ref?: Ref<HTMLDivElement> };

export function Tooltip({ content, children, defaultOpen, container, className, ref }: TooltipProps) {
  return (
    <T.Provider>
      <T.Root defaultOpen={defaultOpen}>
        <T.Trigger render={children} />
        <T.Portal container={container}>
          <T.Positioner sideOffset={6} className="rax-float-pos">
            <T.Popup ref={ref} className={cx("rax-float rax-tooltip", className)}>{content}</T.Popup>
          </T.Positioner>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
