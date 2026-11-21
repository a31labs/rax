import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ControlBar } from "./ControlBar";
import { DEFAULT_SETTINGS, PRESETS } from "./settings";
afterEach(cleanup);

test("buttons emit changed settings", async () => {
  const onChange = vi.fn();
  render(<ControlBar settings={DEFAULT_SETTINGS} onChange={onChange} />);
  await userEvent.click(screen.getByRole("button", { name: "dark" }));
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, mode: "dark" });
  await userEvent.click(screen.getByRole("button", { name: "yellow" }));
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, accent: PRESETS.yellow });
  await userEvent.click(screen.getByRole("button", { name: "compact" }));
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, density: "compact" });
});
test("hue slider changes only h", () => {
  const onChange = vi.fn();
  render(<ControlBar settings={DEFAULT_SETTINGS} onChange={onChange} />);
  fireEvent.change(screen.getByLabelText("Hue"), { target: { value: "120" } });
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, accent: { ...DEFAULT_SETTINGS.accent, h: 120 } });
});
