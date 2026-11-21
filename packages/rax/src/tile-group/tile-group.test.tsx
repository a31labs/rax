import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { TileGroup } from "./tile-group";

const items = [
  { value: "free", label: "Free", description: "For side projects" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team", disabled: true },
];

test("TileGroup: named radio group, checked tile shows a check, click selects", async () => {
  const onValueChange = vi.fn();
  const { container } = render(<TileGroup label="Plan" value="free" onValueChange={onValueChange} items={items} />);
  expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeInTheDocument();
  const free = screen.getByRole("radio", { name: "Free" });
  expect(free).toHaveAttribute("aria-checked", "true");
  expect(free).toHaveAccessibleDescription("For side projects");
  expect(container.querySelectorAll(".rax-tile__check")).toHaveLength(1);
  await userEvent.click(screen.getByRole("radio", { name: "Pro" }));
  expect(onValueChange).toHaveBeenCalledWith("pro");
});

test("TileGroup: arrow keys move selection and skip disabled", async () => {
  const onValueChange = vi.fn();
  render(<TileGroup label="Plan" value="pro" onValueChange={onValueChange} items={items} />);
  screen.getByRole("radio", { name: "Pro" }).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenLastCalledWith("free");
});
