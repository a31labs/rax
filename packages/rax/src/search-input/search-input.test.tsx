import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Dialog } from "../dialog";
import { Field } from "../field";
import { SearchInput } from "./search-input";

function Controlled({ initial = "" }: { initial?: string }) {
  const [v, setV] = useState(initial);
  return <SearchInput aria-label="Search" value={v} onValueChange={setV} />;
}

test("clear button appears only with a value and clears it, refocusing the input", () => {
  render(<Controlled />);
  const input = screen.getByRole("searchbox", { name: "Search" });
  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  fireEvent.change(input, { target: { value: "web" } });
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
});

test("Escape clears a value without closing a surrounding dialog; empty Escape bubbles", () => {
  const onOpenChange = vi.fn();
  render(<Dialog open onOpenChange={onOpenChange} title="Find"><Controlled initial="web" /></Dialog>);
  const input = screen.getByRole("searchbox", { name: "Search" });
  fireEvent.keyDown(input, { key: "Escape" });
  expect(input).toHaveValue("");
  expect(onOpenChange).not.toHaveBeenCalled();
  fireEvent.keyDown(input, { key: "Escape" });
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("works inside Field; className on wrapper, ref on input; loading shows a spinner", () => {
  vi.useFakeTimers();
  const ref = { current: null as HTMLInputElement | null };
  const { container } = render(<Field label="Find" hint="By name"><SearchInput ref={ref} className="extra" loading value="" onValueChange={() => {}} /></Field>);
  const input = screen.getByLabelText("Find");
  expect(ref.current).toBe(input);
  expect(input).toHaveAccessibleDescription("By name");
  expect(container.querySelector(".rax-search")).toHaveClass("extra");
  act(() => { vi.advanceTimersByTime(100); });
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  vi.useRealTimers();
});
