import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeaderControls } from "./HeaderControls";
import { hexToAccent } from "./color";
import { DEFAULT_SETTINGS, PRESETS } from "./settings";
afterEach(cleanup);

test("mode toggle flips light and dark", async () => {
  const onChange = vi.fn();
  render(<HeaderControls settings={DEFAULT_SETTINGS} onChange={onChange} />);
  const toggle = screen.getByRole("button", { name: "Dark mode" });
  expect(toggle.getAttribute("aria-pressed")).toBe("false");
  await userEvent.click(toggle);
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, mode: "dark" });
});

test("popover sets accent, hue and density", async () => {
  const onChange = vi.fn();
  render(<HeaderControls settings={DEFAULT_SETTINGS} onChange={onChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Accent and density" }));
  expect((await screen.findByRole("button", { name: "blue" })).getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: "yellow" }));
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, accent: PRESETS.yellow });
  await userEvent.click(screen.getByRole("button", { name: "Compact" }));
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, density: "compact" });
  const field = screen.getByRole("textbox", { name: "Accent colour" });
  await userEvent.clear(field);
  await userEvent.type(field, "#e4002b");
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, accent: hexToAccent("#e4002b") });
});

test("second accent starts off and can be picked", async () => {
  const onChange = vi.fn();
  render(<HeaderControls settings={DEFAULT_SETTINGS} onChange={onChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Accent and density" }));
  expect((await screen.findByRole("button", { name: "No second accent" })).getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: "Second accent teal" }));
  expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, accent2: PRESETS.teal });
});
