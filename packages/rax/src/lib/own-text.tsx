import type { ReactNode } from "react";

/**
 * Gives text that has siblings an element of its own. Page translation (Chrome, Edge) replaces text nodes with
 * `<font>` elements; React then writes updates to a detached node (stale text) or throws when it removes that node
 * or inserts a sibling before it. Text that is the only child of its element is safe: React sets it through textContent.
 */
export const ownText = (t: ReactNode) => (typeof t === "string" || typeof t === "number" ? <span>{t}</span> : t);
