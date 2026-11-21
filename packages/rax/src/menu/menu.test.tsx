import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Menu } from "./menu";

test("Menu onSelect fires via keyboard", async () => {
  const onSelect = vi.fn();
  render(<Menu trigger={<button>Actions</button>} items={[{ label: "Rename", onSelect: () => {} }, { label: "Delete", onSelect, danger: true }]} />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Actions" }), { key: "ArrowDown" });
  const first = await screen.findByRole("menuitem", { name: "Rename" });
  fireEvent.keyDown(first, { key: "ArrowDown" });
  fireEvent.keyDown(screen.getByRole("menuitem", { name: "Delete" }), { key: "Enter" });
  expect(onSelect).toHaveBeenCalled();
});

test("Menu takes ref and className on its popup", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Menu ref={ref} className="extra" defaultOpen trigger={<button>Actions</button>} items={[{ label: "Rename", onSelect: () => {} }]} />);
  expect(ref.current).toBe(screen.getByRole("menu"));
  expect(ref.current).toHaveClass("rax-menu", "extra");
});
