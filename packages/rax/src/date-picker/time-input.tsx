import type { ComponentProps } from "react";
import { Input } from "../input";
import { isTime } from "./plain-date";

/** A native time field with Input's look; value `HH:mm` (24h) or null. Native input props (ref, id, aria-*, name, required) go to the input. */
export type TimeInputProps = { value: string | null; onValueChange: (v: string | null) => void } & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type">;

export function TimeInput({ value, onValueChange, ...rest }: TimeInputProps) {
  return <Input {...rest} type="time" value={isTime(value) ? value : ""} onChange={(e) => onValueChange(isTime(e.target.value) ? e.target.value : null)} />;
}
