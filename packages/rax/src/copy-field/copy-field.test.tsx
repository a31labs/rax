import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Field } from "../field";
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

test("CopyField showLabel renders a visible label for the input", () => {
  render(<CopyField showLabel label="API key" value="k" />);
  expect(screen.getByText("API key").tagName).toBe("LABEL");
  expect(screen.getByLabelText("API key")).toHaveValue("k");
});

test("CopyField inside Field: id, describedby and aria-invalid reach the input", () => {
  render(<Field label="Webhook secret" hint="Shown once" error="Expired"><CopyField value="s" /></Field>);
  const input = screen.getByLabelText("Webhook secret");
  expect(input.tagName).toBe("INPUT");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("Expired");
});

test("CopyField shows display but copies value; the blocked fallback selects the real value", async () => {
  const writeText = vi.fn().mockRejectedValue(new Error("blocked"));
  clip(writeText);
  render(<CopyField label="Short link" value="https://1h.at/x" display="1h.at/x" />);
  const input = screen.getByLabelText("Short link") as HTMLInputElement;
  expect(input).toHaveValue("1h.at/x");
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  await screen.findByText("Press Ctrl+C or ⌘C to copy");
  expect(writeText).toHaveBeenCalledWith("https://1h.at/x");
  expect(input).toHaveValue("https://1h.at/x");
  expect(input.selectionEnd).toBe("https://1h.at/x".length);
});

test("CopyField copyable={false} has no Copy button", () => {
  render(<CopyField label="Token" value="Generated after saving" copyable={false} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByLabelText("Token")).toHaveValue("Generated after saving");
});
