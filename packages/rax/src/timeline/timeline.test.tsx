import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Timeline } from "./timeline";

test("ordered list with title, time, description and a hidden marker per item", () => {
  const { container } = render(<Timeline items={[
    { id: "1", title: "Deployed", time: "2 min ago", description: "v1.4.2", tone: "ok" },
    { id: "2", title: "Build started", icon: <svg data-testid="i" /> },
  ]} />);
  const li = screen.getAllByRole("listitem");
  expect(li).toHaveLength(2);
  expect(li[0]).toHaveTextContent("Deployed2 min agov1.4.2");
  expect(li[0]).toHaveClass("rax-timeline__item--ok");
  expect(li[1]).toHaveClass("rax-timeline__item--neutral");
  expect(screen.getByTestId("i").closest(".rax-timeline__marker")).toHaveAttribute("aria-hidden", "true");
  expect(container.querySelectorAll(".rax-timeline__dot")).toHaveLength(0);
  expect(container.querySelectorAll("svg.rax-timeline__glyph")).toHaveLength(1);
  expect(container.querySelectorAll(".rax-timeline__time")).toHaveLength(1);
});

test("info items get the info glyph", () => {
  const { container } = render(<Timeline items={[{ id: "1", title: "Scaled up", tone: "info" }]} />);
  expect(container.querySelector("svg.rax-timeline__glyph")).toHaveClass("lucide-info");
});

test("className and ref", () => {
  const ref = { current: null as HTMLOListElement | null };
  render(<Timeline ref={ref} className="extra" items={[]} />);
  expect(ref.current).toHaveClass("rax-timeline", "extra");
});
