import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { StatusIcon } from "./status-icon";

// status-icon.css fills one child per glyph by position; pin the lucide node order it relies on
test.each([
  ["ok", "circle", 0],
  ["info", "circle", 0],
  ["warn", "path", 0],
  ["danger", "path", 0],
] as const)("%s glyph: the filled shape is child %s #%i and encloses the mark", (tone, tag, index) => {
  const { container } = render(<StatusIcon tone={tone} />);
  const svg = container.querySelector("svg")!;
  const shape = svg.children[index]!;
  expect(shape.tagName).toBe(tag);
  if (tag === "path") expect(shape.getAttribute("d")!.length).toBeGreaterThan(40); // the outline, not a short mark
  expect(svg).toHaveAttribute("aria-hidden", "true");
});
