import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Badge } from "./badge";

test.each(["ok", "warn", "danger", "info", "idle"] as const)("%s badge shows a glyph and its word", tone => {
  const { container } = render(<Badge tone={tone}>Healthy</Badge>);
  expect(container.querySelector(".rax-badge__glyph")).not.toBeNull();
  expect(screen.getByText("Healthy")).toBeVisible();
});
test.each(["neutral", "accent", "accent-2"] as const)("%s badge has no glyph", tone => {
  const { container } = render(<Badge tone={tone}>New</Badge>);
  expect(container.querySelector(".rax-badge__glyph")).toBeNull();
});

test("status glyphs are lucide icons, hidden from assistive tech", () => {
  const { container } = render(<Badge tone="danger">Failing</Badge>);
  const svg = container.querySelector("svg.rax-badge__glyph")!;
  expect(svg).toHaveClass("lucide-octagon-minus");
  expect(svg).toHaveAttribute("aria-hidden", "true");
});
test("info badge uses the solid info glyph", () => {
  const { container } = render(<Badge tone="info">info</Badge>);
  expect(container.querySelector("svg.rax-badge__glyph")).toHaveClass("lucide-info", "rax-status-icon--info");
});
