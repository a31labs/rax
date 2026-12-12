import { useSyncExternalStore } from "react";

const noop = () => () => {};
/**
 * False on the server and during hydration, true after. Default locale and zone differ between server and browser,
 * so text formatted with them waits for this.
 */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
