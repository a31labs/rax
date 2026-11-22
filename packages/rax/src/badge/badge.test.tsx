import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Badge } from "./badge";

test.each(["ok", "warn", "danger", "idle"] as const)("%s badge shows a glyph and its word", tone => {
  const { container } = render(<Badge tone={tone}>Healthy</Badge>);
  expect(container.querySelector(".rax-badge__glyph")).not.toBeNull();
  expect(screen.getByText("Healthy")).toBeVisible();
});
test.each(["neutral", "accent", "accent-2"] as const)("%s badge has no glyph", tone => {
  const { container } = render(<Badge tone={tone}>New</Badge>);
  expect(container.querySelector(".rax-badge__glyph")).toBeNull();
});
