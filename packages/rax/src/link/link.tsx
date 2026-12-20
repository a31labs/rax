import { createContext, useContext, type ComponentProps, type ReactElement, type ReactNode } from "react";

/** What a link renderer receives: anchor props with a required `href`. */
export type LinkRenderProps = ComponentProps<"a"> & { href: string };
export type LinkRender = (p: LinkRenderProps) => ReactElement;

// eslint-disable-next-line jsx-a11y/anchor-has-content -- content arrives via spread children props
const plainLink: LinkRender = (p) => <a {...p} />;
const LinkCtx = createContext<LinkRender>(plainLink);

/**
 * Sets the link every rax component renders for its `href`s (ButtonLink, Menu, Card, Stat, the shells,
 * Breadcrumbs, BarList), e.g. the router's Link. Without a provider they render a plain `<a>`.
 */
export function LinkProvider({ render, children }: { render: LinkRender; children: ReactNode }) {
  return <LinkCtx value={render}>{children}</LinkCtx>;
}

/** The link renderer of the nearest LinkProvider (a plain `<a>` without one). */
export function useLinkRender(): LinkRender {
  return useContext(LinkCtx);
}
