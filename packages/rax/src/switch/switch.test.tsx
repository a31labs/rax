import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Switch } from "./switch";

test("Switch toggles and is labelled", () => {
  render(<Switch label="Auto deploy" />);
  const sw = screen.getByRole("switch", { name: "Auto deploy" });
  expect(sw).toHaveAttribute("aria-checked", "false");
  fireEvent.click(sw);
  expect(sw).toHaveAttribute("aria-checked", "true");
});

test("clicking the label text toggles the Switch", async () => {
  const onCheckedChange = vi.fn();
  render(<Switch label="Auto deploy" onCheckedChange={onCheckedChange} />);
  await userEvent.click(screen.getByText("Auto deploy"));
  expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
});
