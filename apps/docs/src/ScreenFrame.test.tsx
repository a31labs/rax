import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ScreenFrame } from "./ScreenFrame";

// jsdom has no Fullscreen API; define just what the frame uses
const stub = (value: Element | null) => Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => value });
afterEach(() => { cleanup(); stub(null); });

test("the button covers the window with the frame and asks for full screen; exit restores it", () => {
  const request = vi.fn(() => Promise.resolve());
  document.documentElement.requestFullscreen = request;
  render(<ScreenFrame bar={<span>bar</span>}><p>screen</p></ScreenFrame>);
  const frame = screen.getByText("screen").closest(".docs-frame")!;
  expect(frame.hasAttribute("data-full")).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Show full screen" }));
  expect(request).toHaveBeenCalled();
  expect(frame.hasAttribute("data-full")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Exit full screen" }));
  expect(frame.hasAttribute("data-full")).toBe(false);
});

test("leaving full screen with Escape restores the frame", () => {
  document.documentElement.requestFullscreen = vi.fn(() => Promise.resolve());
  render(<ScreenFrame><p>screen</p></ScreenFrame>);
  fireEvent.click(screen.getByRole("button", { name: "Show full screen" }));
  stub(null);
  act(() => { document.dispatchEvent(new Event("fullscreenchange")); });
  expect(screen.getByText("screen").closest(".docs-frame")!.hasAttribute("data-full")).toBe(false);
});
