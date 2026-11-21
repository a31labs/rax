import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Accordion } from "./accordion";

const items = [{ value: "a", title: "Alpha", content: "Alpha body" }, { value: "b", title: "Beta", content: "Beta body", attrs: { "data-x": "1" } }];

test("trigger toggles its panel and reports aria-expanded", async () => {
  render(<Accordion items={items} />);
  const t = screen.getByRole("button", { name: "Alpha" });
  expect(t).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(t);
  expect(t).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Alpha body")).toBeVisible();
});

test("single mode closes the other item; onValueChange gets the array", async () => {
  const onValueChange = vi.fn();
  render(<Accordion items={items} defaultValue={["a"]} onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Beta" }));
  expect(onValueChange).toHaveBeenLastCalledWith(["b"]);
  expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-expanded", "false");
});

test("multiple keeps both open; Enter on a focused trigger toggles", async () => {
  render(<Accordion items={items} multiple defaultValue={["a"]} />);
  screen.getByRole("button", { name: "Beta" }).focus();
  await userEvent.keyboard("{Enter}");
  for (const n of ["Alpha", "Beta"]) expect(screen.getByRole("button", { name: n })).toHaveAttribute("aria-expanded", "true");
});

test("className, ref and item attrs", () => {
  const ref = { current: null as HTMLDivElement | null };
  const { container } = render(<Accordion ref={ref} className="extra" items={items} />);
  expect(ref.current).toHaveClass("rax-accordion", "extra");
  expect(container.querySelector("[data-x='1']")).toHaveClass("rax-accordion__item");
});
