import { Popover as P } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";

export type PopoverProps = {
  trigger: ReactElement; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void;
  container?: HTMLElement | null; side?: "top" | "bottom" | "left" | "right";
};

export function Popover({ trigger, children, container, side = "bottom", ...root }: PopoverProps) {
  return (
    <P.Root {...root}>
      <P.Trigger render={trigger} />
      <P.Portal container={container}>
        <P.Positioner side={side} sideOffset={6} className="rax-float-pos">
          <P.Popup className="rax-float rax-popover">{children}</P.Popup>
        </P.Positioner>
      </P.Portal>
    </P.Root>
  );
}
