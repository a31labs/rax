import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Steps } from "./steps";

const items = [{ label: "Account", status: "done" }, { label: "Billing", description: "Card", status: "current" }, { label: "Review", status: "todo" }] as const;

test("ordered list; current step has aria-current and status is spoken, not colour alone", () => {
  render(<Steps items={[...items]} />);
  const li = screen.getAllByRole("listitem");
  expect(li).toHaveLength(3);
  expect(li[0]).toHaveTextContent("Account (completed)");
  expect(li[1]).toHaveAttribute("aria-current", "step");
  expect(li[1]).toHaveTextContent("Billing (current)");
  expect(li[2]).not.toHaveAttribute("aria-current");
  expect(li[2]).not.toHaveTextContent("(");
});

test("done marker shows a check, others a number; orientation, className and ref", () => {
  const ref = { current: null as HTMLOListElement | null };
  const { container } = render(<Steps ref={ref} className="extra" orientation="vertical" items={[...items]} />);
  const markers = container.querySelectorAll(".rax-steps__marker");
  expect(markers[0]!.querySelector("svg")).not.toBeNull();
  expect(markers[2]).toHaveTextContent("3");
  expect(ref.current).toHaveClass("rax-steps", "rax-steps--vertical", "extra");
});

test("description holds block content", () => {
  render(<Steps items={[{ label: "DNS", status: "current", description: <ul><li>CNAME www</li></ul> }]} />);
  const desc = screen.getByText("CNAME www").closest(".rax-steps__desc")!;
  expect(desc.tagName).toBe("DIV");
  expect(desc.parentElement!.tagName).toBe("DIV");
});
