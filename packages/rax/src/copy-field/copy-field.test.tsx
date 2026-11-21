import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { CopyField } from "./copy-field";

afterEach(() => vi.useRealTimers());
const clip = (writeText: unknown) => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

test("CopyField falls back when clipboard is blocked", async () => {
  clip(vi.fn().mockRejectedValue(new Error("blocked")));
  render(<CopyField label="API key" value="rax_live_123" />);
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  expect(await screen.findByText("Press Ctrl+C or ⌘C to copy")).toBeInTheDocument();
  const input = screen.getByLabelText("API key") as HTMLInputElement;
  expect(input.selectionStart).toBe(0);
  expect(input.selectionEnd).toBe(input.value.length);
});

test("CopyField shows Copied for 2 seconds", async () => {
  vi.useFakeTimers();
  clip(vi.fn().mockResolvedValue(undefined));
  render(<CopyField label="API key" value="x" />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
  expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(2000); });
  expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
});

test("CopyField root spreads native props and takes ref", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<CopyField ref={ref} className="extra" data-x="1" label="API key" value="k" />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-copy", "extra");
});
