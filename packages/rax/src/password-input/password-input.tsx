import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { IconButton } from "../icon-button";
import { Input } from "../input";
import { cx } from "../lib/cx";
import { type LabelsOf, useLabels } from "../labels";

/** `className` goes to the wrapper; `ref`, `id`, `aria-*` and other native input props go to the input, so it works inside Field. */
export type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & { labels?: LabelsOf<"passwordInput"> };

export function PasswordInput({ labels, className, ...rest }: PasswordInputProps) {
  const l = useLabels("passwordInput", labels);
  const [shown, setShown] = useState(false);
  return (
    <div className={cx("rax-password", className)}>
      <Input autoComplete="current-password" {...rest} type={shown ? "text" : "password"} className="rax-password__input" />
      <IconButton variant="ghost" size="sm" className="rax-password__toggle" disabled={rest.disabled}
        label={shown ? l.hide : l.show}
        icon={shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />} onClick={() => setShown((s) => !s)} />
    </div>
  );
}
