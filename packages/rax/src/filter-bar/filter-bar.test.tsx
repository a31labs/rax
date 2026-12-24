import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { FilterBar } from "./filter-bar";

afterEach(() => vi.useRealTimers());

test("FilterBar debounces by 200ms", () => {
  vi.useFakeTimers();
  const onQueryChange = vi.fn();
  render(<FilterBar query="" onQueryChange={onQueryChange} placeholder="Filter services" />);
  const input = screen.getByRole("searchbox", { name: "Filter services" });
  fireEvent.change(input, { target: { value: "w" } });
  fireEvent.change(input, { target: { value: "wo" } });
  fireEvent.change(input, { target: { value: "wor" } });
  expect(input).toHaveValue("wor"); // input stays responsive
  act(() => { vi.advanceTimersByTime(150); });
  expect(onQueryChange).not.toHaveBeenCalled();
  act(() => { vi.advanceTimersByTime(50); });
  expect(onQueryChange).toHaveBeenCalledTimes(1);
  expect(onQueryChange).toHaveBeenCalledWith("wor");
});

test("syncs when query changes externally and clears the timer on unmount", () => {
  vi.useFakeTimers();
  const onQueryChange = vi.fn();
  const { rerender, unmount } = render(<FilterBar query="" onQueryChange={onQueryChange} />);
  rerender(<FilterBar query="reset" onQueryChange={onQueryChange} />);
  const input = screen.getByRole("searchbox");
  expect(input).toHaveValue("reset");
  fireEvent.change(input, { target: { value: "x" } });
  unmount();
  act(() => { vi.advanceTimersByTime(500); });
  expect(onQueryChange).not.toHaveBeenCalled();
});

test("searchLabel names the input, inputRef reaches it and loading shows a spinner", () => {
  vi.useFakeTimers();
  const ref = { current: null as HTMLInputElement | null };
  render(<FilterBar query="" onQueryChange={() => {}} placeholder="e.g. /promo" searchLabel="Filter links" inputRef={ref} loading />);
  const input = screen.getByRole("searchbox", { name: "Filter links" });
  expect(input).toHaveAttribute("placeholder", "e.g. /promo");
  expect(ref.current).toBe(input);
  act(() => { vi.advanceTimersByTime(100); });
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
});

test("the Filters button opens the children and names the active count", () => {
  const { rerender } = render(<FilterBar query="" onQueryChange={() => {}}><select aria-label="Region" /></FilterBar>);
  const button = screen.getByRole("button", { name: "Filters" });
  const filters = document.getElementById(button.getAttribute("aria-controls")!)!;
  expect(filters).toContainElement(screen.getByLabelText("Region"));
  expect(button).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(filters).toHaveClass("rax-filter-bar__filters--open");
  rerender(<FilterBar query="" onQueryChange={() => {}} active={2}><select aria-label="Region" /></FilterBar>);
  expect(screen.getByRole("button", { name: "Filters, 2 active" })).toBe(button);
  rerender(<FilterBar query="" onQueryChange={() => {}} />);
  expect(screen.queryByRole("button")).toBeNull();
});

test("only phones collapse the filters, and active FilterChips stay visible", () => {
  const css = readFileSync("src/filter-bar/filter-bar.css", "utf8");
  const [wide, phone] = css.split("@media (max-width: 639.98px)");
  expect(wide).toContain(".rax-filter-bar > .rax-filter-bar__toggle { display: none; }");
  expect(wide).toContain(".rax-filter-bar__filters { display: contents; }");
  expect(phone).toContain(".rax-filter-bar__filters:not(.rax-filter-bar__filters--open) > :not(.rax-chips--filters) { display: none !important; }");
});
