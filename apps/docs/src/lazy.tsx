import { type ComponentType, use } from "react";

/** A page component loaded on demand. After `preload()` resolves it renders synchronously, so prerendering and the first client render never suspend. */
export type LazyPage = ComponentType & { preload: () => Promise<void> };

export function lazyPage<M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M & string): LazyPage {
  let Loaded: ComponentType | undefined;
  let pending: Promise<void> | undefined;
  const preload = () => (pending ??= load().then((m) => { Loaded = m[name] as ComponentType; }));
  function Page() {
    if (!Loaded) use(preload()); // suspends until the chunk is in; a failed load throws to the error boundary
    return Loaded ? <Loaded /> : null;
  }
  Page.displayName = name;
  return Object.assign(Page, { preload });
}
