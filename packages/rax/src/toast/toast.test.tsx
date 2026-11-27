import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ToastProvider, useToast } from "./toast";

afterEach(() => vi.useRealTimers());

function Demo({ duration, tone }: { duration?: number; tone?: "ok" | "danger" }) {
  const t = useToast();
  return <button onClick={() => t.show({ title: "Saved", description: "All good", duration, tone })}>go</button>;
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

test("duration dismisses after the time, pausing while hovered or focused", () => {
  vi.useFakeTimers();
  render(<ToastProvider><Demo duration={4000} tone="ok" /></ToastProvider>);
  fireEvent.click(screen.getByText("go"));
  act(() => { vi.advanceTimersByTime(3000); });
  const toast = screen.getByRole("status").firstElementChild!;
  fireEvent.pointerEnter(toast, { pointerType: "mouse" });
  act(() => { vi.advanceTimersByTime(10_000); });
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  fireEvent.pointerLeave(toast, { pointerType: "mouse" });
  fireEvent.focus(screen.getByRole("button", { name: "Dismiss" }));
  act(() => { vi.advanceTimersByTime(10_000); });
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  fireEvent.blur(screen.getByRole("button", { name: "Dismiss" }));
  act(() => { vi.advanceTimersByTime(900); });
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  act(() => { vi.advanceTimersByTime(100); });
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

test("a tap does not pause the timer (touch has no leave until the next tap elsewhere)", () => {
  vi.useFakeTimers();
  render(<ToastProvider><Demo duration={4000} tone="ok" /></ToastProvider>);
  fireEvent.click(screen.getByText("go"));
  fireEvent.pointerEnter(screen.getByRole("status").firstElementChild!, { pointerType: "touch" });
  act(() => { vi.advanceTimersByTime(4000); });
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

test("danger toasts ignore duration and stay", () => {
  vi.useFakeTimers();
  render(<ToastProvider><Demo duration={1000} tone="danger" /></ToastProvider>);
  fireEvent.click(screen.getByText("go"));
  act(() => { vi.advanceTimersByTime(60_000); });
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
});
