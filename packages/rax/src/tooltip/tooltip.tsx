import { Tooltip as T } from "@base-ui/react/tooltip";
import type { ReactElement } from "react";

export type TooltipProps = { content: string; children: ReactElement; defaultOpen?: boolean; container?: HTMLElement | null };

export function Tooltip({ content, children, defaultOpen, container }: TooltipProps) {
  return (
    <T.Provider>
      <T.Root defaultOpen={defaultOpen}>
        <T.Trigger render={children} />
        <T.Portal container={container}>
          <T.Positioner sideOffset={6} className="rax-float-pos">
            <T.Popup className="rax-float rax-tooltip">{content}</T.Popup>
          </T.Positioner>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
