import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Indicator } from "./indicator";

const mark = (c: HTMLElement) => c.querySelector(".rax-indicator__mark");

test("without label it is a dot, hidden from assistive tech, with srLabel as text", () => {
  const { container } = render(<Indicator srLabel="Online"><span>AL</span></Indicator>);
  expect(mark(container)).toHaveClass("rax-indicator__mark--dot", "rax-indicator__mark--accent", "rax-indicator__mark--top-end");
  expect(mark(container)).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByText("Online")).toHaveClass("rax-indicator__sr");
});
test("counts above max show max+", () => {
  const { container, rerender } = render(<Indicator label={150}>x</Indicator>);
  expect(mark(container)).toHaveTextContent("99+");
  rerender(<Indicator label={150} max={9}>x</Indicator>);
  expect(mark(container)).toHaveTextContent("9+");
  rerender(<Indicator label={7}>x</Indicator>);
  expect(mark(container)).toHaveTextContent(/^7$/);
});
test("tone, position, pulse", () => {
  const { container } = render(<Indicator tone="danger" position="bottom-start" pulse>x</Indicator>);
  expect(mark(container)).toHaveClass("rax-indicator__mark--danger", "rax-indicator__mark--bottom-start", "rax-indicator__mark--pulse");
});
test("disabled hides the mark and its text", () => {
  const { container } = render(<Indicator disabled srLabel="3 unread" label={3}>x</Indicator>);
  expect(mark(container)).toBeNull();
  expect(screen.queryByText("3 unread")).toBeNull();
});
