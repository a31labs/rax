import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { points, Sparkline } from "./sparkline";

test("Sparkline is an img named by label, with default size", () => {
  render(<Sparkline label="Requests, rising" data={[1, 3, 2]} />);
  const svg = screen.getByRole("img", { name: "Requests, rising" });
  expect(svg).toHaveAttribute("width", "96");
  expect(svg).toHaveAttribute("height", "24");
  expect(svg.querySelector("polyline")).toBeInTheDocument();
  expect(svg.querySelector("polygon")).toBeNull();
});

test("area adds a fill polygon", () => {
  const { container } = render(<Sparkline label="x" data={[1, 2]} area />);
  expect(container.querySelector("polygon")).toBeInTheDocument();
});

test("0, 1 and flat points never produce NaN", () => {
  expect(points([], 96, 24)).toEqual([]);
  for (const d of [[5], [3, 3, 3]]) {
    const p = points(d, 96, 24);
    expect(p.flat().every(Number.isFinite)).toBe(true);
    expect(new Set(p.map(([, y]) => y)).size).toBe(1);
  }
  const { container } = render(<Sparkline label="empty" data={[]} />);
  expect(container.querySelector("polyline")).toBeNull();
});

test("higher values sit higher", () => {
  const [[, a], [, b]] = points([0, 10], 96, 24) as [[number, number], [number, number]];
  expect(b).toBeLessThan(a);
});
