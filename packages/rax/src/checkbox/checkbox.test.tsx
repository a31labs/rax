import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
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
