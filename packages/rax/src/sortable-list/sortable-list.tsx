import { GripVertical } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { IconButton } from "../icon-button";
import { cx } from "../lib/cx";

export type SortableListProps<T> = {
  items: T[]; getId: (item: T) => string; renderItem: (item: T) => ReactNode; onReorder: (next: T[]) => void;
  label: string; itemLabel: (item: T) => string;
} & Omit<ComponentProps<"ul">, "children" | "aria-label">;

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = items.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

const KEYS: Record<string, (i: number, last: number) => number> = {
  ArrowUp: (i) => Math.max(0, i - 1), ArrowDown: (i, last) => Math.min(last, i + 1), Home: () => 0, End: (_, last) => last,
};

export function SortableList<T>({ items, getId, renderItem, onReorder, label, itemLabel, className, ...rest }: SortableListProps<T>) {
  const hintId = useId();
  const [armed, setArmed] = useState<string | null>(null); // grip held: only then is the row draggable
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const grips = useRef(new Map<string, HTMLButtonElement>());
  const refocus = useRef<string | null>(null);

  // moving a DOM node can drop its focus: put it back on the moved row's grip
  useEffect(() => {
    if (refocus.current) grips.current.get(refocus.current)?.focus();
    refocus.current = null;
  }, [items]);

  const move = (from: number, to: number) => {
    if (from === to) return;
    const item = items[from]!;
    setMsg(`Moved ${itemLabel(item)} to position ${to + 1} of ${items.length}`);
    onReorder(moveItem(items, from, to));
  };
  const end = () => { setArmed(null); setDrag(null); setOver(null); };

  return (
    <>
      <ul {...rest} aria-label={label} className={cx("rax-sortable", className)}>
        {items.map((item, i) => {
          const id = getId(item);
          const name = itemLabel(item);
          return (
            <li
              key={id}
              draggable={armed === id}
              onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", name); setDrag(i); }}
              onDragOver={(e) => { if (drag === null) return; e.preventDefault(); setOver(i); }}
              onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, i); end(); }}
              onDragEnd={end}
              className={cx(
                "rax-sortable__item",
                drag === i && "rax-sortable__item--dragging",
                drag !== null && over === i && over !== drag && (over < drag ? "rax-sortable__item--drop-before" : "rax-sortable__item--drop-after"),
              )}
            >
              <IconButton
                ref={(el) => { if (el) grips.current.set(id, el); else grips.current.delete(id); }}
                variant="ghost" size="sm" icon={<GripVertical aria-hidden />} label={`Reorder ${name}`}
                aria-describedby={hintId} className="rax-sortable__grip"
                // mouse drags use native DnD; touch and pen never fire it, so they drag via pointer capture on the grip (touch-action: none)
                onPointerDown={(e) => {
                  setArmed(id);
                  if (e.pointerType === "mouse") return;
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDrag(i);
                }}
                onPointerMove={(e) => {
                  if (e.pointerType === "mouse" || drag === null) return;
                  const row = document.elementFromPoint(e.clientX, e.clientY)?.closest(".rax-sortable__item");
                  const list = e.currentTarget.closest(".rax-sortable");
                  if (row && row.parentElement === list) setOver([...list!.children].indexOf(row));
                }}
                onPointerUp={(e) => {
                  if (e.pointerType !== "mouse" && drag !== null) { if (over !== null) move(drag, over); end(); }
                  else if (drag === null) setArmed(null);
                }}
                onPointerCancel={(e) => { if (e.pointerType !== "mouse") end(); }}
                onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
                  const to = KEYS[e.key]?.(i, items.length - 1);
                  if (to === undefined) return;
                  e.preventDefault();
                  refocus.current = id;
                  move(i, to);
                }}
              />
              <div className="rax-sortable__content">{renderItem(item)}</div>
            </li>
          );
        })}
      </ul>
      <span id={hintId} hidden>Press Arrow Up or Arrow Down to move, Home or End to move to the top or bottom.</span>
      <span className="rax-sortable__live" aria-live="polite">{msg}</span>
    </>
  );
}
