import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { RelativeTime } from "./relative-time";

afterEach(() => vi.useRealTimers());
const now = new Date("2026-01-10T12:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms);

test.each([
  [5 * 60_000, "5 minutes ago"],
  [-2 * 86_400_000, "in 2 days"],
  [86_400_000, "yesterday"],
  [3 * 3_600_000, "3 hours ago"],
  [400 * 86_400_000, "last year"],
])("%i ms ago reads %s", (ms, text) => {
  render(<RelativeTime date={ago(ms)} now={now} locale="en" />);
  expect(screen.getByText(text)).toBeInTheDocument();
});

test("time element carries ISO dateTime and the absolute date as title", () => {
  render(<RelativeTime date={now.toISOString()} now={now} locale="en" />);
  const t = screen.getByText("now");
  expect(t.tagName).toBe("TIME");
  expect(t).toHaveAttribute("datetime", "2026-01-10T12:00:00.000Z");
  expect(t.getAttribute("title")).toMatch(/Jan 10, 2026/);
});

test("switches to relative after mount and ticks every 30s under an hour", () => {
  vi.useFakeTimers({ now });
  render(<RelativeTime date={ago(10_000)} locale="en" />);
  expect(screen.getByRole("time")).not.toHaveTextContent("ago"); // absolute first, hydration-safe
  act(() => { vi.advanceTimersByTime(0); });
  expect(screen.getByText("10 seconds ago")).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(30_000); });
  expect(screen.getByText("40 seconds ago")).toBeInTheDocument();
});

test("59.6 minutes reads as an hour, not as 60 minutes", () => {
  render(<RelativeTime date={ago(59.6 * 60_000)} now={now} locale="en" />);
  expect(screen.getByText("1 hour ago")).toBeInTheDocument();
});

test("the server renders a UTC stamp, the same in every time zone", () => {
  expect(renderToString(<RelativeTime date={ago(10_000)} />)).toContain("2026-01-10 11:59 UTC");
});
