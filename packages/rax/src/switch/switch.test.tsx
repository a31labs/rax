import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Switch } from "./switch";

test("Switch toggles and is labelled", () => {
  render(<Switch label="Auto deploy" />);
  const sw = screen.getByRole("switch", { name: "Auto deploy" });
  expect(sw).toHaveAttribute("aria-checked", "false");
  fireEvent.click(sw);
  expect(sw).toHaveAttribute("aria-checked", "true");
});
