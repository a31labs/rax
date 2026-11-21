import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ToastProvider, useToast } from "./toast";

afterEach(() => vi.useRealTimers());

function Demo() {
  const t = useToast();
  return <button onClick={() => t.show({ title: "Saved", description: "All good" })}>go</button>;
}

test("live region exists before any toast", () => {
  render(<ToastProvider><Demo /></ToastProvider>);
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

test("toasts stay until dismissed", () => {
  vi.useFakeTimers();
  render(<ToastProvider><Demo /></ToastProvider>);
  fireEvent.click(screen.getByText("go"));
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  act(() => { vi.advanceTimersByTime(60_000); });
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});
