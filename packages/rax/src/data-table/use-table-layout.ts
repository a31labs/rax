import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

/** `hidden: null` means "use each column's defaultHidden"; `order: null` means the order of `columns`. */
export type TableLayout = { widths: Record<string, number>; hidden: string[] | null; order: string[] | null };
export const EMPTY_LAYOUT: TableLayout = { widths: {}, hidden: null, order: null };

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  addEventListener("storage", fn); // other tabs
  return () => { listeners.delete(fn); removeEventListener("storage", fn); };
};
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };

// stored data is untrusted (old versions, hand edits): keep only well-formed parts
export function parseLayout(raw: string | null): TableLayout | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<TableLayout> | null;
    if (!v || typeof v !== "object") return null;
    const widths = Object.fromEntries(Object.entries(v.widths ?? {}).filter(([, w]) => typeof w === "number" && Number.isFinite(w) && w > 0));
    const ids = (a: unknown) => (Array.isArray(a) ? a.filter((h): h is string => typeof h === "string") : null);
    return { widths, hidden: ids(v.hidden), order: ids(v.order) };
  } catch { return null; }
}

/**
 * Column widths, visibility and order, persisted in localStorage under `rax-table:<storageKey>` when a key is given.
 * The server snapshot is empty, so hydration matches; the stored layout applies right after mount.
 * If storage is blocked the layout still works for the session (in-memory fallback).
 */
export function useTableLayout(storageKey?: string): [TableLayout, (next: TableLayout) => void] {
  const key = storageKey ? `rax-table:${storageKey}` : null;
  const [local, setLocal] = useState(EMPTY_LAYOUT);
  const raw = useSyncExternalStore(subscribe, () => (key ? read(key) : null), () => null);
  const stored = useMemo(() => parseLayout(raw), [raw]);
  const set = useCallback((next: TableLayout) => {
    setLocal(next);
    if (!key) return;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* blocked: the in-memory copy carries on */ }
    listeners.forEach((l) => l());
  }, [key]);
  return [stored ?? local, set];
}
