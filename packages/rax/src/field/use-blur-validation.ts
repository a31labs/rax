import { useState } from "react";

/** No error until the first blur; after that the error follows the value live. */
export function useBlurValidation<T>(value: T, validate: (v: T) => string | undefined): { error?: string; onBlur: () => void } {
  const [touched, setTouched] = useState(false);
  return { error: touched ? validate(value) : undefined, onBlur: () => setTouched(true) };
}
