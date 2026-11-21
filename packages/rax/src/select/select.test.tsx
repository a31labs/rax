import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Select } from "./select";

test("Select calls onValueChange with the item value", async () => {
  const onValueChange = vi.fn();
  render(<Select value="small" onValueChange={onValueChange} items={[{ value: "small", label: "Small" }, { value: "large", label: "Large" }]} />);
  const trigger = screen.getByRole("combobox");
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const large = await screen.findByRole("option", { name: "Large" });
  fireEvent.keyDown(large, { key: "ArrowDown" });
  fireEvent.keyDown(large, { key: "Enter" });
  expect(onValueChange).toHaveBeenCalledWith("large");
});

test("readOnly Select does not open", () => {
  render(<Select value="small" onValueChange={() => {}} readOnly items={[{ value: "small", label: "Small" }]} />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
  expect(screen.queryByRole("option")).toBeNull();
});
