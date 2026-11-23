import { OTPField } from "@base-ui/react/otp-field";
import { type ComponentProps, useId } from "react";
import { cx } from "../lib/cx";

/** `id` goes to the first cell, so Field's label points at it; `aria-invalid` marks every cell; other props go to the Base UI root (role group). */
export type OtpInputProps = {
  /** Number of cells. Default 6. */
  length?: number;
  value: string;
  onValueChange: (v: string) => void;
  /** Called when the last cell is filled, or a full code is pasted. */
  onComplete?: (v: string) => void;
  className?: string;
  "aria-invalid"?: boolean | "true" | "false";
  /** Demo hook for docs: "hover" or "focus". */
  "data-state"?: "hover" | "focus";
} & Omit<ComponentProps<typeof OTPField.Root>, "length" | "value" | "defaultValue" | "onValueChange" | "onValueComplete" | "className" | "render" | "children">;

export function OtpInput({ length = 6, value, onValueChange, onComplete, className, "aria-invalid": invalid, "data-state": state, ...rest }: OtpInputProps) {
  const groupId = useId();
  // ponytail: Base UI drops aria-label on the first cell, so a standalone aria-label reaches it through the group
  const labelled = rest["aria-label"] != null;
  return (
    <OTPField.Root {...rest} render={labelled ? (p) => <div {...p} id={groupId} /> : undefined} length={length} value={value} onValueChange={(v) => onValueChange(v)}
      onValueComplete={onComplete && ((v) => onComplete(v))} className={cx("rax-otp", className)}>
      {Array.from({ length }, (_, i) => (
        <OTPField.Input key={i} aria-invalid={invalid} data-state={state && (state === "hover" || i === 0) ? state : undefined}
          aria-label={i ? `Character ${i + 1} of ${length}` : undefined} aria-labelledby={!i && labelled ? groupId : undefined} className="rax-input rax-input--mono rax-otp__cell" />
      ))}
    </OTPField.Root>
  );
}
