/* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- test wrapper only observes bubbling clicks */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { CodeBlock } from "./code-block";

afterEach(() => vi.useRealTimers());
const clip = (writeText: unknown) => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

test("renders title, code, language attribute and wrap modifier", () => {
  const { container } = render(<CodeBlock title="config.json" language="json" wrap code={'{"a":1}'} />);
  expect(screen.getByText("config.json")).toBeInTheDocument();
  expect(container.querySelector("pre code")).toHaveTextContent('{"a":1}');
  expect(container.firstChild).toHaveAttribute("data-language", "json");
  expect(container.firstChild).toHaveClass("rax-code--wrap");
});

test("Copy shows Copied for 2s and does not bubble", async () => {
  vi.useFakeTimers();
  const write = vi.fn().mockResolvedValue(undefined);
  clip(write);
  const row = vi.fn();
  render(<div onClick={row}><CodeBlock code="npm i" /></div>);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
  expect(write).toHaveBeenCalledWith("npm i");
  expect(row).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(2000); });
  expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
});

test("blocked clipboard selects the code text", async () => {
  clip(vi.fn().mockRejectedValue(new Error("blocked")));
  render(<CodeBlock code="secret" />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
  expect(window.getSelection()!.toString()).toBe("secret");
});

test("spreads native props and takes ref", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<CodeBlock ref={ref} className="extra" data-x="1" code="x" />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-code", "extra");
});
