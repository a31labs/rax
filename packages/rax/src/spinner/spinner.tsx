import { type ComponentProps, useEffect, useState } from "react";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";

export type SpinnerProps = { delay?: number; labels?: LabelsOf<"spinner"> } & ComponentProps<"span">;

/** Renders nothing until `delay` ms have passed, so fast work never flashes a spinner. */
export function Spinner({ delay = 100, labels, className, ...rest }: SpinnerProps) {
  const l = useLabels("spinner", labels);
  const [shown, setShown] = useState(delay <= 0);
  useEffect(() => {
    if (delay <= 0) return;
    const t = setTimeout(() => setShown(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  if (!shown) return null;
  return <span role="status" aria-label={l.loading} {...rest} className={cx("rax-spinner", className)} />;
}
