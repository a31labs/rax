import userEvent from "@testing-library/user-event";
import { act, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { moveItem, SortableList } from "./sortable-list";

test("moveItem moves one element and leaves the input alone", () => {
  const a = ["a", "b", "c", "d"];
  expect(moveItem(a, 0, 2)).toEqual(["b", "c", "a", "d"]);
  expect(moveItem(a, 3, 0)).toEqual(["d", "a", "b", "c"]);
  expect(a).toEqual(["a", "b", "c", "d"]);
});

function Demo() {
  const [items, setItems] = useState(["Alpha", "Beta", "Gamma", "Delta", "Echo"]);
  return <SortableList label="Steps" items={items} getId={(s) => s} itemLabel={(s) => s} renderItem={(s) => s} onReorder={setItems} />;
}
const order = () => screen.getAllByRole("listitem").map((li) => li.textContent);

test("keyboard: arrows, Home and End move the row, focus stays on its grip, moves are announced", async () => {
  render(<Demo />);
  expect(screen.getByRole("list", { name: "Steps" })).toBeInTheDocument();
  const grip = screen.getByRole("button", { name: "Reorder Beta" });
  grip.focus();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(order()).toEqual(["Alpha", "Gamma", "Delta", "Beta", "Echo"]);
  expect(screen.getByText("Moved Beta to position 4 of 5")).toHaveAttribute("aria-live", "polite");
  expect(screen.getByRole("button", { name: "Reorder Beta" })).toHaveFocus();
  await userEvent.keyboard("{Home}");
  expect(order()[0]).toBe("Beta");
  await userEvent.keyboard("{ArrowUp}"); // already first: no-op
  expect(order()[0]).toBe("Beta");
  await userEvent.keyboard("{End}");
  expect(order()[4]).toBe("Beta");
  expect(screen.getByText("Moved Beta to position 5 of 5")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reorder Beta" })).toHaveFocus();
});

test("rows are draggable only while the grip is held", async () => {
  render(<Demo />);
  const li = screen.getAllByRole("listitem")[0]!;
  expect(li).toHaveAttribute("draggable", "false");
  await userEvent.pointer({ keys: "[MouseLeft>]", target: screen.getByRole("button", { name: "Reorder Alpha" }) });
  expect(li).toHaveAttribute("draggable", "true");
});

test("touch: dragging the grip onto another row moves it there", () => {
  render(<Demo />);
  const rows = screen.getAllByRole("listitem");
  const grip = screen.getByRole("button", { name: "Reorder Alpha" });
  const at = (el: Element) => { document.elementFromPoint = () => el; };
  const touch = (type: string) => grip.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true }), { pointerType: "touch", pointerId: 1 }));
  act(() => touch("pointerdown"));
  at(rows[2]!);
  act(() => touch("pointermove"));
  expect(rows[2]).toHaveClass("rax-sortable__item--drop-after");
  act(() => touch("pointerup"));
  expect(order()).toEqual(["Beta", "Gamma", "Alpha", "Delta", "Echo"]);
});
