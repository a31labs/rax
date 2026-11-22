import { readFileSync } from "node:fs";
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

test("a leading icon in a neutral or accent badge renders before the text without a status glyph", () => {
  const { container } = render(<Badge tone="accent"><svg aria-hidden data-icon="" />Pro</Badge>);
  const badge = container.querySelector(".rax-badge")!;
  expect(badge.firstElementChild).toHaveAttribute("data-icon");
  expect(badge.querySelectorAll("svg")).toHaveLength(1);
  expect(badge).toHaveTextContent("Pro");
});

test("caller icons are sized 14px and status glyphs keep their own rule", () => {
  const here = import.meta.url; // a literal new URL(..., import.meta.url) is rewritten by Vite into an asset URL
  const css = readFileSync(new URL("./badge.css", here), "utf8");
  expect(css).toMatch(/\.rax-badge > svg:not\(\.rax-badge__glyph\) \{[^}]*width: 14px; height: 14px;/);
});
