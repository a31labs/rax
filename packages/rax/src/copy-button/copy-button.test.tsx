/* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- test wrapper only observes bubbling clicks */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { CopyButton } from "./copy-button";

afterEach(() => vi.useRealTimers());
const clip = (writeText: unknown) => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

test("icon-only CopyButton is named Copy, copies the value and confirms for 2 seconds", async () => {
  vi.useFakeTimers();
  const writeText = vi.fn().mockResolvedValue(undefined);
  clip(writeText);
  render(<CopyButton value="https://1hop.link/a" />);
  const button = screen.getByRole("button", { name: "Copy" });
  expect(button).toHaveClass("rax-btn--ghost", "rax-btn--icon", "rax-btn--sm");
  await act(async () => { fireEvent.click(button); });
  expect(writeText).toHaveBeenCalledWith("https://1hop.link/a");
  expect(button).toHaveAccessibleName("Copied");
  act(() => { vi.advanceTimersByTime(2000); });
  expect(button).toHaveAccessibleName("Copy");
});

test("with a label the visible text is the name and turns into Copied", async () => {
  clip(vi.fn().mockResolvedValue(undefined));
  render(<CopyButton value="x" label="Copy link" size="default" />);
  const button = screen.getByRole("button", { name: "Copy link" });
  expect(button).not.toHaveClass("rax-btn--icon", "rax-btn--sm");
  await act(async () => { fireEvent.click(button); });
  expect(button).toHaveTextContent("Copied");
  expect(button).toHaveAccessibleName("Copied");
});

test("aria-label names an icon-only button", () => {
  render(<CopyButton value="x" aria-label="Copy short URL" />);
  expect(screen.getByRole("button", { name: "Copy short URL" })).toHaveAttribute("title", "Copy short URL");
});

test("the click does not reach a clickable row", async () => {
  clip(vi.fn().mockResolvedValue(undefined));
  const onRow = vi.fn();
  const onClick = vi.fn();
  render(<div onClick={onRow}><CopyButton value="x" onClick={onClick} /></div>);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
  expect(onClick).toHaveBeenCalled();
  expect(onRow).not.toHaveBeenCalled();
});

test("blocked clipboard falls back to a selected textarea, then keeps focus on the button", async () => {
  clip(vi.fn().mockRejectedValue(new Error("blocked")));
  const exec = vi.fn(() => true);
  Object.defineProperty(document, "execCommand", { configurable: true, value: exec });
  render(<CopyButton value="secret" />);
  const button = screen.getByRole("button", { name: "Copy" });
  await act(async () => { fireEvent.click(button); });
  expect(exec).toHaveBeenCalledWith("copy");
  expect(button).toHaveAccessibleName("Copied");
  expect(button).toHaveFocus();
  expect(document.querySelector("textarea")).toBeNull();
});

test("when every copy path fails it says so", async () => {
  clip(vi.fn().mockRejectedValue(new Error("blocked")));
  Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });
  render(<CopyButton value="x" />);
  const button = screen.getByRole("button", { name: "Copy" });
  await act(async () => { fireEvent.click(button); });
  expect(button).toHaveAccessibleName("Copy failed");
});

test("spreads native props and takes ref", () => {
  const ref = { current: null as HTMLButtonElement | null };
  render(<CopyButton ref={ref} value="x" className="extra" data-x="1" />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-copy-btn", "extra");
});
