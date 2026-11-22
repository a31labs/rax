import { readFileSync } from "node:fs";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { TileGroup } from "./tile-group";

const cssFile = "./tile-group.css";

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

test("TileGroup follows a disabled ancestor fieldset", async () => {
  const onValueChange = vi.fn();
  render(<fieldset disabled><TileGroup label="Plan" value="free" onValueChange={onValueChange} items={items} /></fieldset>);
  await userEvent.click(screen.getByRole("radio", { name: "Pro" }));
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByRole("radio", { name: "Pro" })).toHaveAttribute("data-disabled");
});

test("TileGroup size sm uses the compact tiles", () => {
  render(<TileGroup label="Shape" size="sm" value="free" onValueChange={() => {}} items={items} />);
  expect(screen.getByRole("radiogroup", { name: "Shape" })).toHaveClass("rax-tile-group--sm");
  const css = readFileSync(new URL(cssFile, import.meta.url), "utf8");
  expect(css).toMatch(/\.rax-tile-group--sm\s*\{[^}]*--rax-tile-min:\s*96px/);
});
