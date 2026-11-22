import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { SegmentedControl } from "./segmented-control";

const items = [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }] as const;

test("SegmentedControl: exactly one pressed, never empty", async () => {
  const onValueChange = vi.fn();
  render(<SegmentedControl label="Mode" value="light" onValueChange={onValueChange} items={[...items]} />);
  expect(screen.getByRole("group", { name: "Mode" })).toBeInTheDocument();
  const light = screen.getByRole("button", { name: "Light" });
  const dark = screen.getByRole("button", { name: "Dark" });
  expect(light).toHaveAttribute("aria-pressed", "true");
  expect(dark).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(light);
  expect(onValueChange).not.toHaveBeenCalled();
  expect(light).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(dark);
  expect(onValueChange).toHaveBeenCalledWith("dark");
});

test("SegmentedControl items take disabled and a title tooltip", async () => {
  const onValueChange = vi.fn();
  render(<SegmentedControl label="Mode" value="light" onValueChange={onValueChange} items={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark", disabled: true, title: "Needs a plan" }]} />);
  const dark = screen.getByRole("button", { name: "Dark" });
  expect(dark).toBeDisabled();
  expect(dark).toHaveAttribute("title", "Needs a plan");
  await userEvent.click(dark);
  expect(onValueChange).not.toHaveBeenCalled();
});
