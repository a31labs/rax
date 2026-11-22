import { Popover as P } from "@base-ui/react/popover";
import type { ReactElement, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type PopoverProps = {
  trigger: ReactElement; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void;
  container?: HTMLElement | null; side?: "top" | "bottom" | "left" | "right"; className?: string; ref?: Ref<HTMLDivElement>;
  /** Accessible name of the popup (a dialog); use when it has no visible title. */
  "aria-label"?: string;
};

export function Popover({ trigger, children, container, side = "bottom", className, ref, "aria-label": label, ...root }: PopoverProps) {
  return (
    <P.Root {...root}>
      <P.Trigger render={trigger} />
      <P.Portal container={container}>
        <P.Positioner side={side} sideOffset={6} className="rax-float-pos">
          <P.Popup ref={ref} aria-label={label} className={cx("rax-float rax-popover", className)}>{children}</P.Popup>
        </P.Positioner>
      </P.Portal>
    </P.Root>
  );
}
