import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Radio, RadioGroup } from "../radio";
import { Checkbox } from "./checkbox";

test("Checkbox is labelled, toggles and supports indeterminate", () => {
  const { rerender } = render(<Checkbox label="Select all" />);
  const cb = screen.getByRole("checkbox", { name: "Select all" });
  fireEvent.click(cb);
  expect(cb).toHaveAttribute("aria-checked", "true");
  rerender(<Checkbox label="Select all" indeterminate checked />);
  expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed");
});

test("RadioGroup selects one radio", () => {
  render(<RadioGroup defaultValue="a"><Radio value="a" label="A" /><Radio value="b" label="B" /></RadioGroup>);
  fireEvent.click(screen.getByRole("radio", { name: "B" }));
  expect(screen.getByRole("radio", { name: "B" })).toHaveAttribute("aria-checked", "true");
  expect(screen.getByRole("radio", { name: "A" })).toHaveAttribute("aria-checked", "false");
});

test("clicking the label text toggles Checkbox and selects Radio", async () => {
  const onCheckedChange = vi.fn();
  const onValueChange = vi.fn();
  render(<><Checkbox label="Remember me" onCheckedChange={onCheckedChange} /><RadioGroup onValueChange={onValueChange}><Radio value="a" label="Plan A" /></RadioGroup></>);
  await userEvent.click(screen.getByText("Remember me"));
  expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  await userEvent.click(screen.getByText("Plan A"));
  expect(onValueChange).toHaveBeenCalledWith("a", expect.anything());
});
