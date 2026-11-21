import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { BarList } from "./bar-list";

const items = [{ label: "/", value: 50, href: "/home" }, { label: "/docs", value: 30 }, { label: "/blog", value: 20, attrs: { "data-id": "b" } }];

test("BarList renders a labelled list with values, shares and bars relative to the max", () => {
  const { container } = render(<BarList label="Top pages" items={items} showShare format={(n) => `${n} views`} />);
  const list = screen.getByRole("list", { name: "Top pages" });
  expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByRole("link", { name: /\/ 50 views 50%/ })).toHaveAttribute("href", "/home");
  expect(screen.getByText("30%")).toBeInTheDocument();
  const bars = [...container.querySelectorAll<HTMLElement>(".rax-barlist__bar")].map((b) => b.style.transform);
  expect(bars).toEqual(["scaleX(1)", "scaleX(0.6)", "scaleX(0.4)"]);
  expect(container.querySelector('[data-id="b"]')).toHaveClass("rax-barlist__row");
});

test("limit shows the first N and a Show all toggle with aria-expanded", () => {
  render(<BarList label="Top" items={items} limit={2} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  const btn = screen.getByRole("button", { name: "Show all 3" });
  expect(btn).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(btn);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
});

test("all-zero values do not produce NaN; no toggle when under the limit", () => {
  const { container } = render(<BarList items={[{ label: "a", value: 0 }]} showShare limit={5} />);
  expect(container.querySelector<HTMLElement>(".rax-barlist__bar")!.style.transform).toBe("scaleX(0)");
  expect(screen.getByText("0%")).toBeInTheDocument();
  expect(screen.queryByRole("button")).toBeNull();
});
