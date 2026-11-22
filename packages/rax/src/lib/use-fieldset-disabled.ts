import { type Ref, useCallback, useState, useSyncExternalStore } from "react";

// Controls inside the first legend of a disabled fieldset stay enabled (HTML rule), e.g. the toggle that enables the section.
const inDisabledFieldset = (el: Element | null) => {
  const fs = el?.closest("fieldset:disabled");
  return !!fs && !fs.querySelector(":scope > legend")?.contains(el);
};

const assign = <T>(ref: Ref<T> | undefined, n: T | null) => {
  if (typeof ref === "function") ref(n);
  else if (ref) ref.current = n;
};

/** Base UI controls render spans that a native `<fieldset disabled>` does not reach. Returns a ref for the control's
 * outer element (merged with `ref`) and whether an ancestor fieldset disables it, kept live with a MutationObserver. */
export function useFieldsetDisabled<T extends Element>(ref?: Ref<T>) {
  const [el, setEl] = useState<T | null>(null);
  const setRef = useCallback((n: T | null) => {
    setEl(n);
    assign(ref, n);
  }, [ref]);
  const subscribe = useCallback((cb: () => void) => {
    const mo = new MutationObserver(cb);
    for (let fs = el?.closest("fieldset"); fs; fs = fs.parentElement?.closest("fieldset")) mo.observe(fs, { attributes: true, attributeFilter: ["disabled"] });
    return () => mo.disconnect();
  }, [el]);
  const disabled = useSyncExternalStore(subscribe, () => inDisabledFieldset(el), () => false);
  return [setRef, disabled] as const;
}
