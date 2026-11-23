import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Tracker } from "./tracker";

const items = [
  { key: "a", tone: "ok" as const, label: "10:00 up" },
  { key: "b", tone: "danger" as const, label: "10:01 down" },
];

test("an image with a summary; one segment per item with its label as tooltip, padded to slots", () => {
  const { container } = render(<Tracker label="API: 2 checks, 1 down" items={items} slots={5} height={16} />);
  expect(screen.getByRole("img", { name: "API: 2 checks, 1 down" })).toHaveStyle({ "--rax-tracker-h": "16px" });
  expect(container.querySelectorAll(".rax-tracker__seg--empty")).toHaveLength(3);
  expect(container.querySelector(".rax-tracker__seg--danger")).toHaveAttribute("title", "10:01 down");
});

test("slots keeps the newest items", () => {
  const { container } = render(<Tracker label="x" items={items} slots={1} />);
  expect(container.querySelectorAll(".rax-tracker__seg")).toHaveLength(1);
  expect(container.querySelector(".rax-tracker__seg--danger")).not.toBeNull();
});

test("onSelect turns segments into named buttons", async () => {
  const onSelect = vi.fn();
  render(<Tracker label="Checks" items={items} onSelect={onSelect} />);
  expect(screen.getByRole("group", { name: "Checks" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "10:01 down" }));
  expect(onSelect).toHaveBeenCalledWith(items[1]);
});
